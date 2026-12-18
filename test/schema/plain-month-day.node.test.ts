import { describe, expect, test } from 'vite-plus/test';

import type { PlainMonthDayIssue, PlainMonthDaySchema } from '#src/schema/plain-month-day';
import { plainMonthDay } from '#src/schema/plain-month-day';

describe('plainMonthDay', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<PlainMonthDaySchema<never>, 'message'> = {
      kind: 'schema',
      type: 'plain_month_day',
      reference: plainMonthDay,
      expects: 'Temporal.PlainMonthDay',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: PlainMonthDaySchema<undefined> = { ...baseSchema, message: undefined };

      expect(plainMonthDay()).toStrictEqual(schema);
      expect(plainMonthDay(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(plainMonthDay('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies PlainMonthDaySchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(plainMonthDay(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies PlainMonthDaySchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = plainMonthDay();

    test.each([
      ['a plain month-day', Temporal.PlainMonthDay.from('01-01')],
      ['a mid-year month-day', Temporal.PlainMonthDay.from('06-15')],
      ['a year-end month-day', Temporal.PlainMonthDay.from('12-31')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = plainMonthDay('message');
    const baseIssue: Omit<PlainMonthDayIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'plain_month_day',
      expected: 'Temporal.PlainMonthDay',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['iso month-day strings', '01-01', '"01-01"'],
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 101, '101'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.Duration', Temporal.Duration.from({ hours: 1 }), 'Duration'],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'), 'ZonedDateTime'],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0), 'Instant'],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-01-01T10:00:00'), 'PlainDateTime'],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01'), 'PlainDate'],
      ['Temporal.PlainTime', Temporal.PlainTime.from('12:00:00'), 'PlainTime'],
      ['Temporal.PlainYearMonth', Temporal.PlainYearMonth.from('2024-01'), 'PlainYearMonth'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received }],
      });
    });
  });
});
