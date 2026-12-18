import { describe, expect, test } from 'vite-plus/test';

import type { InstantIssue, InstantSchema } from '#src/schema/instant';
import { instant } from '#src/schema/instant';

describe('instant', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<InstantSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'instant',
      reference: instant,
      expects: 'Temporal.Instant',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: InstantSchema<undefined> = { ...baseSchema, message: undefined };

      expect(instant()).toStrictEqual(schema);
      expect(instant(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(instant('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies InstantSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(instant(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies InstantSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = instant();

    test.each([
      ['epoch instant', Temporal.Instant.fromEpochMilliseconds(0)],
      ['positive epoch instant', Temporal.Instant.fromEpochMilliseconds(1_700_000_000_000)],
      ['instant from ISO string', Temporal.Instant.from('2024-06-15T12:00:00Z')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = instant('message');
    const baseIssue: Omit<InstantIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'instant',
      expected: 'Temporal.Instant',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['iso instant strings', '2024-01-01T00:00:00Z', '"2024-01-01T00:00:00Z"'],
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 1_000_000, '1000000'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.Duration', Temporal.Duration.from({ hours: 1 }), 'Duration'],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'), 'ZonedDateTime'],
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
