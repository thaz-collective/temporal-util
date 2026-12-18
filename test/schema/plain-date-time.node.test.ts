import { describe, expect, test } from 'vite-plus/test';

import type { PlainDateTimeIssue, PlainDateTimeSchema } from '#src/schema/plain-date-time';
import { plainDateTime } from '#src/schema/plain-date-time';

describe('plainDateTime', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<PlainDateTimeSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'plain_date_time',
      reference: plainDateTime,
      expects: 'Temporal.PlainDateTime',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: PlainDateTimeSchema<undefined> = { ...baseSchema, message: undefined };

      expect(plainDateTime()).toStrictEqual(schema);
      expect(plainDateTime(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(plainDateTime('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies PlainDateTimeSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(plainDateTime(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies PlainDateTimeSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = plainDateTime();

    test.each([
      ['a plain date-time', Temporal.PlainDateTime.from('2024-01-01T10:00:00')],
      ['a plain date-time with sub-seconds', Temporal.PlainDateTime.from('2024-06-15T23:59:59.999')],
      ['midnight', Temporal.PlainDateTime.from('2024-01-01T00:00:00')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = plainDateTime('message');
    const baseIssue: Omit<PlainDateTimeIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'plain_date_time',
      expected: 'Temporal.PlainDateTime',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['iso datetime strings', '2024-01-01T10:00:00', '"2024-01-01T10:00:00"'],
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 0, '0'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.Duration', Temporal.Duration.from({ hours: 1 }), 'Duration'],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'), 'ZonedDateTime'],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0), 'Instant'],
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
