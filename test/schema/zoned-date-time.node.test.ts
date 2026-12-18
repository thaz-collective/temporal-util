import { describe, expect, test } from 'vite-plus/test';

import type { ZonedDateTimeIssue, ZonedDateTimeSchema } from '#src/schema/zoned-date-time';
import { zonedDateTime } from '#src/schema/zoned-date-time';

describe('zonedDateTime', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<ZonedDateTimeSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'zoned_date_time',
      reference: zonedDateTime,
      expects: 'Temporal.ZonedDateTime',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: ZonedDateTimeSchema<undefined> = { ...baseSchema, message: undefined };

      expect(zonedDateTime()).toStrictEqual(schema);
      expect(zonedDateTime(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(zonedDateTime('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies ZonedDateTimeSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(zonedDateTime(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies ZonedDateTimeSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = zonedDateTime();

    test.each([
      ['UTC zoned date-time', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]')],
      ['named timezone', Temporal.ZonedDateTime.from('2024-06-15T12:30:00-05:00[America/Chicago]')],
      ['positive offset timezone', Temporal.ZonedDateTime.from('2024-01-01T09:00:00+09:00[Asia/Tokyo]')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = zonedDateTime('message');
    const baseIssue: Omit<ZonedDateTimeIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'zoned_date_time',
      expected: 'Temporal.ZonedDateTime',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for zoned datetime strings', () => {
      const str = '2024-01-01T00:00:00+00:00[UTC]';

      expect(schema['~run']({ value: str }, {})).toStrictEqual({
        typed: false,
        value: str,
        issues: [{ ...baseIssue, input: str, received: `"${str}"` }],
      });
    });

    test.each([
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 0, '0'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.Duration', Temporal.Duration.from({ hours: 1 }), 'Duration'],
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
