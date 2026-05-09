// ---------------------------------------------------------------------------
// LangSmith integration helpers for discovery evaluation.
//
// One feedback row per scenario per trial: the binary score of
// `runExpectedToolsInvokedCheck`, with the check's diagnostic comment.
// ---------------------------------------------------------------------------

import type { Example, Run } from 'langsmith/schemas';

import type { DiscoveryRunResult } from './runner';
import type { DiscoveryTestCase } from './types';

const FEEDBACK_KEY = 'discovery.expected_tools_invoked';

export function toLangsmithFeedback(result: DiscoveryRunResult): {
	key: string;
	score: number;
	comment?: string;
} {
	return {
		key: FEEDBACK_KEY,
		score: result.check.pass ? 1 : 0,
		comment: result.check.comment,
	};
}

/**
 * LangSmith evaluator: reads the runner's pre-computed pass/fail off the
 * target function's outputs. The target wraps the check result inside
 * `outputs.checkResult` (our convention).
 */
export function createDiscoveryFeedbackExtractor(): (args: {
	run: Run;
	example: Example;
	inputs: Record<string, unknown>;
	outputs: Record<string, unknown>;
	referenceOutputs?: Record<string, unknown>;
}) => { results: Array<{ key: string; score: number; comment?: string }> } {
	return ({ outputs }) => {
		if (!outputs) {
			return { results: [{ key: FEEDBACK_KEY, score: 0, comment: 'No outputs from run' }] };
		}

		const score = typeof outputs.score === 'number' ? outputs.score : 0;
		const comment = typeof outputs.comment === 'string' ? outputs.comment : undefined;

		return {
			results: [
				{
					key: FEEDBACK_KEY,
					score,
					...(comment ? { comment } : {}),
				},
			],
		};
	};
}

/**
 * Map a LangSmith dataset example to a `DiscoveryTestCase`. Mirrors the JSON
 * shape in `evaluations/data/discovery/*.json`.
 */
export function mapExampleToDiscoveryTestCase(
	inputs: Record<string, unknown>,
	exampleId?: string,
): DiscoveryTestCase {
	const userMessage =
		typeof inputs.userMessage === 'string'
			? inputs.userMessage
			: typeof inputs.prompt === 'string'
				? inputs.prompt
				: '';
	if (userMessage.length === 0) {
		throw new Error(
			`Dataset example${exampleId ? ` (${exampleId})` : ''} missing required "userMessage" field`,
		);
	}

	const expectedToolInvocations = inputs.expectedToolInvocations;
	if (!expectedToolInvocations || typeof expectedToolInvocations !== 'object') {
		throw new Error(
			`Dataset example${exampleId ? ` (${exampleId})` : ''} missing required "expectedToolInvocations" field`,
		);
	}

	const id = typeof inputs.id === 'string' ? inputs.id : (exampleId ?? `ls-${Date.now()}`);

	return {
		id,
		userMessage,
		expectedToolInvocations:
			expectedToolInvocations as DiscoveryTestCase['expectedToolInvocations'],
		instanceState:
			typeof inputs.instanceState === 'object' && inputs.instanceState !== null
				? (inputs.instanceState as DiscoveryTestCase['instanceState'])
				: undefined,
		rationale: typeof inputs.rationale === 'string' ? inputs.rationale : undefined,
	};
}
