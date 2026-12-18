import { describe, expect, test } from 'vite-plus/test';

import type { ToZonedDateTimeAction, ToZonedDateTimeIssue } from '#src/actions/to-zoned-date-time-value';
import { toZonedDateTime } from '#src/actions/to-zoned-date-time-value';

describe('toZonedDateTime', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expect(toZonedDateTime()).toStrictEqual({
        kind: 'transformation',
        type: 'to_zoned_date_time',
        reference: toZonedDateTime,
        async: false,
        message: undefined,
        '~run': expect.any(Function),
      } satisfies ToZonedDateTimeAction<unknown, undefined>);
    });

    test('with string message', () => {
      expect(toZonedDateTime('message')).toStrictEqual({
        kind: 'transformation',
        type: 'to_zoned_date_time',
        reference: toZonedDateTime,
        async: false,
        message: 'message',
        '~run': expect.any(Function),
      } satisfies ToZonedDateTimeAction<unknown, string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toZonedDateTime(message)).toStrictEqual({
        kind: 'transformation',
        type: 'to_zoned_date_time',
        reference: toZonedDateTime,
        async: false,
        message,
        '~run': expect.any(Function),
      } satisfies ToZonedDateTimeAction<unknown, typeof message>);
    });
  });

  describe('should transform to Temporal.ZonedDateTime', () => {
    const action = toZonedDateTime();

    test.each([
      ['a UTC ZonedDateTime ISO string', '2024-01-01T00:00:00+00:00[UTC]'],
      ['a ZonedDateTime string with named timezone', '2024-06-15T12:00:00-05:00[America/Chicago]'],
      ['a ZonedDateTime string with positive offset', '2024-01-01T09:00:00+09:00[Asia/Tokyo]'],
    ])('converts %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value: Temporal.ZonedDateTime.from(value),
      });
    });

    test('passes through an existing Temporal.ZonedDateTime', () => {
      const value = Temporal.ZonedDateTime.from('2024-06-15T12:00:00+00:00[UTC]');

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toZonedDateTime('message');

    const baseIssue: Omit<ToZonedDateTimeIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_zoned_date_time',
      expected: null,
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['undefined', undefined],
      ['null', null],
      ['plain objects', {}],
      ['NaN', Number.NaN],
      ['numbers', 1_700_000_000_000],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0)],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-01-01T10:00:00')],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01')],
      ['Temporal.PlainTime', Temporal.PlainTime.from('10:00:00')],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: '"Invalid conversion option"' }],
      });
    });

    test.each([
      ['invalid strings', 'not-a-datetime'],
      ['instant strings', '2024-06-01T12:00:00Z'],
      ['plain date-time strings (no offset)', '2024-01-01T10:00:00'],
      ['plain date strings (no time or offset)', '2024-01-01'],
      ['plain time strings', '12:00:00'],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: `"${value}"` }],
      });
    });
  });
});
