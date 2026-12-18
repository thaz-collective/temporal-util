import { describe, expect, test } from 'vite-plus/test';

import type { DurationIssue, DurationSchema } from '#src/schema/duration';
import { duration } from '#src/schema/duration';

describe('duration', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<DurationSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'duration',
      reference: duration,
      expects: 'Temporal.Duration',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: DurationSchema<undefined> = { ...baseSchema, message: undefined };

      expect(duration()).toStrictEqual(schema);
      expect(duration(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(duration('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies DurationSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(duration(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies DurationSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = duration();

    test.each([
      ['zero duration', new Temporal.Duration()],
      ['duration with hours', Temporal.Duration.from({ hours: 1 })],
      ['duration with multiple fields', Temporal.Duration.from({ years: 1, months: 2, days: 3, hours: 4 })],
      ['negative duration', Temporal.Duration.from({ hours: -5 })],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = duration('message');
    const baseIssue: Omit<DurationIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'duration',
      expected: 'Temporal.Duration',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['iso duration strings', 'PT1H', '"PT1H"'],
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 0, '0'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'), 'ZonedDateTime'],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0), 'Instant'],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-01-01T10:00:00'), 'PlainDateTime'],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01'), 'PlainDate'],
      ['Temporal.PlainTime', Temporal.PlainTime.from('12:00:00'), 'PlainTime'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received }],
      });
    });
  });
});
