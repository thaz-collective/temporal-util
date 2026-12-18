import { describe, expect, test } from 'vite-plus/test';

import type { PlainTimeIssue, PlainTimeSchema } from '#src/schema/plain-time';
import { plainTime } from '#src/schema/plain-time';

describe('plainTime', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<PlainTimeSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'plain_time',
      reference: plainTime,
      expects: 'Temporal.PlainTime',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: PlainTimeSchema<undefined> = { ...baseSchema, message: undefined };

      expect(plainTime()).toStrictEqual(schema);
      expect(plainTime(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(plainTime('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies PlainTimeSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(plainTime(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies PlainTimeSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = plainTime();

    test.each([
      ['midnight', Temporal.PlainTime.from('00:00:00')],
      ['noon', Temporal.PlainTime.from('12:00:00')],
      ['end of day', Temporal.PlainTime.from('23:59:59.999')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = plainTime('message');
    const baseIssue: Omit<PlainTimeIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'plain_time',
      expected: 'Temporal.PlainTime',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['iso time strings', '10:00:00', '"10:00:00"'],
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 0, '0'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.Duration', Temporal.Duration.from({ hours: 1 }), 'Duration'],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'), 'ZonedDateTime'],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0), 'Instant'],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-01-01T10:00:00'), 'PlainDateTime'],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01'), 'PlainDate'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received }],
      });
    });
  });
});
