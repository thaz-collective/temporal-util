import type { BaseIssue, ErrorMessage, OutputDataset, BaseTransformation } from 'valibot';
import { _addIssue } from 'valibot';

/**
 * Issue raised when a value cannot be converted to a {@link Temporal.Duration}.
 */
export interface ToDurationIssue<TInput> extends BaseIssue<TInput | Temporal.Duration> {
  kind: 'transformation';
  type: 'to_duration';
  expected: null;
}

/**
 * Transformation action that converts a value to a {@link Temporal.Duration}.
 */
export interface ToDurationAction<
  TInput,
  TMessage extends ErrorMessage<ToDurationIssue<TInput>> | undefined,
> extends BaseTransformation<TInput, Temporal.Duration, ToDurationIssue<TInput>> {
  type: 'to_duration';
  reference: typeof toDuration;
  message: TMessage;
}

/**
 * Creates a transformation action that converts a value to a {@link Temporal.Duration}.
 *
 * Accepted input types and their conversions:
 * - {@link String} — parsed as an ISO 8601 duration (e.g. `"PT1H30M"`).
 * - {@link Temporal.Duration} — passed through unchanged.
 *
 * All other input types produce a validation issue.
 *
 * @returns A transformation action where value represents {@link Temporal.Duration}.
 */
export function toDuration<TInput>(): ToDurationAction<TInput, undefined>;

/**
 * Creates a transformation action that converts a value to a {@link Temporal.Duration}.
 *
 * Accepted input types and their conversions:
 * - {@link String} — parsed as an ISO 8601 duration (e.g. `"PT1H30M"`).
 * - {@link Temporal.Duration} — passed through unchanged.
 *
 * All other input types produce a validation issue.
 *
 * @param message - The error message used when conversion fails.
 *
 * @returns A transformation action where value represents {@link Temporal.Duration}.
 */
export function toDuration<TInput, const TMessage extends ErrorMessage<ToDurationIssue<TInput>> | undefined>(
  message: TMessage,
): ToDurationAction<TInput, TMessage>;

// @__NO_SIDE_EFFECTS__
export function toDuration(
  message?: ErrorMessage<ToDurationIssue<unknown>>,
): ToDurationAction<unknown, ErrorMessage<ToDurationIssue<unknown>> | undefined> {
  return {
    kind: 'transformation',
    type: 'to_duration',
    reference: toDuration,
    async: false,
    message,
    '~run'(dataset, config) {
      const { value } = dataset;

      try {
        if (typeof value === 'string') {
          dataset.value = Temporal.Duration.from(value);
        } else if (!(value instanceof Temporal.Duration)) {
          _addIssue(this, 'duration', dataset, config, {
            received: '"Invalid conversion option"',
          });
          // @ts-expect-error We expect this here. As noted in valibot documentation this code is correct but simplifies the types
          dataset.typed = false;
        }
      } catch {
        _addIssue(this, 'duration', dataset, config);
        // @ts-expect-error We expect this here. As noted in valibot documentation this code is correct but simplifies the types
        dataset.typed = false;
      }

      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      return dataset as OutputDataset<Temporal.Duration, ToDurationIssue<unknown>>;
    },
  };
}
