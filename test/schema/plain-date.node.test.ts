import { describe, expect, test } from 'vite-plus/test';

import type { PlainDateIssue, PlainDateSchema } from '#src/schema/plain-date';
import { plainDate } from '#src/schema/plain-date';

describe('plainDate', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<PlainDateSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'plain_date',
      reference: plainDate,
      expects: 'Temporal.PlainDate',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: PlainDateSchema<undefined> = { ...baseSchema, message: undefined };

      expect(plainDate()).toStrictEqual(schema);
      expect(plainDate(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(plainDate('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies PlainDateSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(plainDate(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies PlainDateSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = plainDate();

    test.each([
      ['a plain date', Temporal.PlainDate.from('2024-01-01')],
      ['a mid-year date', Temporal.PlainDate.from('2024-06-15')],
      ['a year-end date', Temporal.PlainDate.from('2024-12-31')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = plainDate('message');
    const baseIssue: Omit<PlainDateIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'plain_date',
      expected: 'Temporal.PlainDate',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['iso date strings', '2024-01-01', '"2024-01-01"'],
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 20_240_101, '20240101'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.Duration', Temporal.Duration.from({ hours: 1 }), 'Duration'],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'), 'ZonedDateTime'],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0), 'Instant'],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-01-01T10:00:00'), 'PlainDateTime'],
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
