// ============================================================================
// Deep Lazy Proxy System
// ============================================================================
// For more information about Proxies see
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy
//
// The proxy system has two distinct factories — `createObjectProxy` and
// `createArrayProxy` — instead of one unified function. Splitting them keeps
// each factory's trap handlers monomorphic so V8's inline caches can specialize
// per-shape: hot loops like `Array.prototype.map(...)` over a 10k-item array
// otherwise pay a per-iteration cost when traps branch on `isArray`. The
// public `createDeepLazyProxy(basePath, meta?, callbacks)` is a thin dispatcher
// that picks the right factory for callers that hold a generic shape descriptor.

// ---------------------------------------------------------------------------
// Proxy registry — used only for testing/introspection, not accessible from
// expression code. Avoids shadowing user data keys like __isProxy / __path.
// ---------------------------------------------------------------------------
const proxyPaths = new WeakMap<object, string[]>();

/**
 * Serialized error sentinel returned by host-side bridge callbacks.
 * When a callback throws, the bridge catches the error and returns this
 * sentinel instead of letting it cross the isolate boundary (which strips
 * custom class identity and properties).
 */
export interface ErrorSentinel {
	__isError: true;
	name: string;
	message: string;
	stack?: string;
	extra?: Record<string, unknown>;
}

interface ObjectMetadata {
	__isObject: true;
	__keys: string[];
}

interface ArrayMetadata {
	__isArray: true;
	__length: number;
}

interface FunctionMetadata {
	__isFunction: true;
	__name?: string;
}

export function isObjectMetadata(value: unknown): value is ObjectMetadata {
	return (
		typeof value === 'object' &&
		value !== null &&
		'__isObject' in value &&
		value.__isObject === true
	);
}

export function isArrayMetadata(value: unknown): value is ArrayMetadata {
	return (
		typeof value === 'object' && value !== null && '__isArray' in value && value.__isArray === true
	);
}

function isFunctionMetadata(value: unknown): value is FunctionMetadata {
	return (
		typeof value === 'object' &&
		value !== null &&
		'__isFunction' in value &&
		(value as { __isFunction: unknown }).__isFunction === true
	);
}

function isErrorSentinel(value: unknown): value is ErrorSentinel {
	return (
		typeof value === 'object' && value !== null && '__isError' in value && value.__isError === true
	);
}

/**
 * If `value` is an error sentinel from a host-side callback, throw it
 * directly. The isolate's outer try-catch will detect __isError and
 * return it as the result. Error reconstruction happens on the host only.
 */
export function throwIfErrorSentinel(value: unknown): void {
	if (isErrorSentinel(value)) {
		// eslint-disable-next-line @typescript-eslint/no-throw-literal -- sentinel is reconstructed on the host
		throw value;
	}
}

/** Returns true if `obj` is a deep lazy proxy created by the factories below. */
export function isLazyProxy(obj: unknown): boolean {
	return typeof obj === 'object' && obj !== null && proxyPaths.has(obj);
}

/** Returns the basePath the proxy was created with, or undefined if not a proxy. */
export function getProxyPath(obj: object): string[] | undefined {
	return proxyPaths.get(obj);
}

interface ProxyCallbacks {
	getValueAtPath: any;
	getArrayElement: any;
	callFunctionAtPath: any;
}

/**
 * Shared options object for every `applySync` call across the isolate boundary.
 * Hoisted to module scope so the object literal isn't allocated per trap call —
 * `Array.prototype.map` over a 10k-item array can fire 20k+ proxy traps, and
 * each one would otherwise build a fresh nested object literal.
 */
const IVM_CALL_OPTS = { arguments: { copy: true }, result: { copy: true } };

/**
 * Tagged-union shape descriptor for a deep lazy proxy.
 *
 * - `object` proxies wrap a plain object target. `keys` is optional —
 *   when omitted, ownKeys/Object.keys() trigger a lazy `getValueAtPath`
 *   round-trip to fetch them.
 * - `array` proxies wrap an array target so `Array.isArray(proxy)` is `true`
 *   and structured clone / `Array.prototype.map` iterate indices correctly.
 */
export type ProxyMeta = { kind: 'object'; keys?: string[] } | { kind: 'array'; length: number };

/**
 * Wrap a host-side function path in a callable proxy.
 * Captured separately so both factories share the same wrapping logic.
 */
function makeFunctionWrapper(path: string[], callbacks: ProxyCallbacks) {
	const { callFunctionAtPath } = callbacks;
	return function (...args: any[]) {
		const result = callFunctionAtPath.applySync(null, [path, ...args], IVM_CALL_OPTS);
		throwIfErrorSentinel(result);
		return result;
	};
}

/**
 * Materialize a child value fetched across the isolate boundary into the form
 * the caller should cache: a primitive, a function wrapper, or a child proxy.
 *
 * Inlined into the hot path of each factory by V8 because it's small and
 * monomorphic per call site (each factory sees a fixed set of value shapes).
 */
function materializeChild(path: string[], value: unknown, callbacks: ProxyCallbacks): unknown {
	if (value === undefined || value === null) return value;
	throwIfErrorSentinel(value);
	if (isFunctionMetadata(value)) return makeFunctionWrapper(path, callbacks);
	if (isArrayMetadata(value)) {
		return createArrayProxy(path, value.__length, callbacks);
	}
	if (isObjectMetadata(value)) {
		return createObjectProxy(path, value.__keys, callbacks);
	}
	return value;
}

/**
 * Build a lazy proxy for an object-shaped host value.
 *
 * @param basePath - Current path in object tree (e.g., ['$json', 'user'])
 * @param knownKeys - Optional pre-known keys (skips a `getValueAtPath` round-trip
 *                   when ownKeys/Object.keys() is called)
 * @param callbacks - ivm.Reference callbacks for cross-isolate communication
 */
export function createObjectProxy(
	basePath: string[],
	knownKeys: string[] | undefined,
	callbacks: ProxyCallbacks,
): any {
	const { getValueAtPath } = callbacks;

	// Cache for keys fetched from the bridge (root proxies without knownKeys).
	let fetchedKeys: string[] | undefined;

	function resolveKeys(): string[] {
		if (knownKeys) return knownKeys;
		if (fetchedKeys) return fetchedKeys;
		const value = getValueAtPath.applySync(null, [basePath], IVM_CALL_OPTS);
		throwIfErrorSentinel(value);
		if (isObjectMetadata(value)) {
			fetchedKeys = value.__keys;
			return fetchedKeys;
		}
		return [];
	}

	const target: Record<string, unknown> = {};

	const proxy = new Proxy(target, {
		ownKeys(): string[] {
			return resolveKeys();
		},
		getOwnPropertyDescriptor(_t, prop): PropertyDescriptor | undefined {
			if (typeof prop === 'symbol') return undefined;
			if (resolveKeys().includes(prop)) {
				return { configurable: true, enumerable: true, writable: false };
			}
			return undefined;
		},
		get(targetObj, prop): unknown {
			if (typeof prop === 'symbol') return undefined;

			// Object.prototype methods kept in-isolate to avoid native function transfer
			if (prop === 'toString') {
				return function () {
					return '[object Object]';
				};
			}
			if (prop === 'valueOf') {
				return function () {
					return targetObj;
				};
			}

			if (prop in targetObj) return targetObj[prop];

			const path = [...basePath, prop];
			const value = getValueAtPath.applySync(null, [path], IVM_CALL_OPTS);

			targetObj[prop] = materializeChild(path, value, callbacks);
			return targetObj[prop];
		},
		has(targetObj, prop): boolean {
			if (typeof prop === 'symbol') return false;
			if (prop in targetObj) return true;

			const path = [...basePath, prop];
			const value = getValueAtPath.applySync(null, [path], IVM_CALL_OPTS);
			throwIfErrorSentinel(value);
			return value !== undefined;
		},
	});

	proxyPaths.set(proxy, basePath);
	return proxy;
}

/**
 * Build a lazy proxy for an array-shaped host value.
 *
 * Target is `[]` so `Array.isArray(proxy)` is `true` and structured-clone /
 * `Array.prototype.map` iterate indices correctly. Traps avoid `isArray`
 * branching so V8 can specialize the hot path.
 *
 * @param basePath - Current path in object tree
 * @param length - Length reported via array metadata; drives ownKeys and bounds
 * @param callbacks - ivm.Reference callbacks for cross-isolate communication
 */
export function createArrayProxy(
	basePath: string[],
	length: number,
	callbacks: ProxyCallbacks,
): any {
	const { getArrayElement } = callbacks;

	// Typed loosely so that string property access (cache, Array.prototype methods)
	// type-checks alongside numeric indexing in the same trap.
	const target: any[] & Record<string, unknown> = [] as any;

	const proxy = new Proxy(target, {
		ownKeys(): Array<string | symbol> {
			const keys: Array<string | symbol> = new Array(length);
			for (let i = 0; i < length; i++) keys[i] = String(i);
			// Required by proxy invariant: target [] has non-configurable 'length'
			keys.push('length');
			return keys;
		},
		getOwnPropertyDescriptor(_t, prop): PropertyDescriptor | undefined {
			if (typeof prop === 'symbol') return undefined;
			if (prop === 'length') {
				return { configurable: false, enumerable: false, writable: true, value: length };
			}
			const idx = +prop;
			if (idx >= 0 && idx < length && Number.isInteger(idx) && String(idx) === prop) {
				// Lazy proxies are read-only views of host data — writes from
				// expression code must not propagate back across the isolate.
				return { configurable: true, enumerable: true, writable: false };
			}
			return undefined;
		},
		get(targetObj, prop): unknown {
			if (typeof prop === 'symbol') return undefined;

			// Hot path — `Array.prototype.map` calls Get(O, ToString(k)) per element.
			// The bounds + canonical-form check matches what map's ToString produces
			// and rejects user-supplied non-canonical strings ('00', '1e2', ' 1', etc.)
			// without paying a prototype walk first.
			const idx = +prop;
			if (idx >= 0 && idx < length && Number.isInteger(idx) && String(idx) === prop) {
				const cached = targetObj[idx];
				if (cached !== undefined) return cached;
				const element = getArrayElement.applySync(null, [basePath, idx], IVM_CALL_OPTS);
				// Build the child path only when we need it (proxy or function wrapper) —
				// avoids 10k throwaway array allocations during a primitive map().
				if (element === undefined || element === null) {
					targetObj[idx] = element;
					return element;
				}
				throwIfErrorSentinel(element);
				if (typeof element === 'object') {
					const elementPath = [...basePath, prop];
					if (isObjectMetadata(element)) {
						targetObj[idx] = createObjectProxy(elementPath, element.__keys, callbacks);
						return targetObj[idx];
					}
					if (isArrayMetadata(element)) {
						targetObj[idx] = createArrayProxy(elementPath, element.__length, callbacks);
						return targetObj[idx];
					}
					if (isFunctionMetadata(element)) {
						targetObj[idx] = makeFunctionWrapper(elementPath, callbacks);
						return targetObj[idx];
					}
				}
				targetObj[idx] = element;
				return element;
			}

			if (prop === 'length') return length;

			// Array.prototype methods (map, filter, …) are reachable via the
			// `[]` target without a host round-trip. The cache also catches
			// previously-stored entries for non-numeric props.
			if (prop in targetObj) return targetObj[prop];
			return undefined;
		},
		has(targetObj, prop): boolean {
			if (typeof prop === 'symbol') return false;
			if (prop === 'length') return true;
			// Bounds-only fast path — matches Array.prototype.map's canonical
			// access pattern and avoids the prototype walk per iteration.
			const idx = +prop;
			if (idx === idx && idx >= 0 && idx < length) return true;
			return prop in targetObj;
		},
	});

	proxyPaths.set(proxy, basePath);
	return proxy;
}

/**
 * Dispatcher for callers that hold a generic ProxyMeta. Existing call sites
 * can keep using this; internal recursion goes through the factories directly
 * to avoid the extra dispatch frame.
 */
export function createDeepLazyProxy(
	basePath: string[] = [],
	meta?: ProxyMeta,
	callbacks?: ProxyCallbacks,
): any {
	if (!callbacks) {
		throw new Error('createDeepLazyProxy requires callbacks parameter');
	}
	if (meta?.kind === 'array') {
		return createArrayProxy(basePath, meta.length, callbacks);
	}
	return createObjectProxy(basePath, meta?.kind === 'object' ? meta.keys : undefined, callbacks);
}
