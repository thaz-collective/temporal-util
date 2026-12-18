import { describe, expect, test } from 'vite-plus/test';

import type { PlainYearMonthIssue, PlainYearMonthSchema } from '#src/schema/plain-year-month';
import { plainYearMonth } from '#src/schema/plain-year-month';

describe('plainYearMonth', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<PlainYearMonthSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'plain_year_month',
      reference: plainYearMonth,
      expects: 'Temporal.PlainYearMonth',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: PlainYearMonthSchema<undefined> = { ...baseSchema, message: undefined };

      expect(plainYearMonth()).toStrictEqual(schema);
      expect(plainYearMonth(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(plainYearMonth('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies PlainYearMonthSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(plainYearMonth(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies PlainYearMonthSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = plainYearMonth();

    test.each([
      ['a plain year-month', Temporal.PlainYearMonth.from('2024-01')],
      ['a mid-year year-month', Temporal.PlainYearMonth.from('2024-06')],
      ['a year-end year-month', Temporal.PlainYearMonth.from('2024-12')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = plainYearMonth('message');
    const baseIssue: Omit<PlainYearMonthIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'plain_year_month',
      expected: 'Temporal.PlainYearMonth',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['iso year-month strings', '2024-01', '"2024-01"'],
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 2024, '2024'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.Duration', Temporal.Duration.from({ hours: 1 }), 'Duration'],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'), 'ZonedDateTime'],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0), 'Instant'],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-01-01T10:00:00'), 'PlainDateTime'],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01'), 'PlainDate'],
      ['Temporal.PlainTime', Temporal.PlainTime.from('12:00:00'), 'PlainTime'],
      ['Temporal.PlainMonthDay', Temporal.PlainMonthDay.from('01-01'), 'PlainMonthDay'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received }],
      });
    });
  });
});
