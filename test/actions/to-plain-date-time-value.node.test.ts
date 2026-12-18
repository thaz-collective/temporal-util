import { describe, expect, test } from 'vite-plus/test';

import type { ToPlainDateTimeAction, ToPlainDateTimeIssue } from '#src/actions/to-plain-date-time-value';
import { toPlainDateTime } from '#src/actions/to-plain-date-time-value';

describe('toPlainDateTime', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expect(toPlainDateTime()).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date_time',
        reference: toPlainDateTime,
        async: false,
        message: undefined,
        '~run': expect.any(Function),
      } satisfies ToPlainDateTimeAction<unknown, undefined>);
    });

    test('with string message', () => {
      expect(toPlainDateTime('message')).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date_time',
        reference: toPlainDateTime,
        async: false,
        message: 'message',
        '~run': expect.any(Function),
      } satisfies ToPlainDateTimeAction<unknown, string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toPlainDateTime(message)).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date_time',
        reference: toPlainDateTime,
        async: false,
        message,
        '~run': expect.any(Function),
      } satisfies ToPlainDateTimeAction<unknown, typeof message>);
    });
  });

  describe('should transform to Temporal.PlainDateTime', () => {
    const action = toPlainDateTime();

    test.each([
      [
        'a ZonedDateTime ISO string',
        '2024-01-15T10:30:00+00:00[UTC]',
        Temporal.ZonedDateTime.from('2024-01-15T10:30:00+00:00[UTC]').toPlainDateTime(),
      ],
      [
        'a ZonedDateTime string with named timezone',
        '2024-06-15T12:00:00-05:00[America/Chicago]',
        Temporal.ZonedDateTime.from('2024-06-15T12:00:00-05:00[America/Chicago]').toPlainDateTime(),
      ],
      ['a PlainDateTime ISO string', '2024-06-15T10:30:00', Temporal.PlainDateTime.from('2024-06-15T10:30:00')],
      [
        'a PlainDateTime string with sub-seconds',
        '2024-01-01T00:00:00.123',
        Temporal.PlainDateTime.from('2024-01-01T00:00:00.123'),
      ],
      [
        'a PlainDate ISO string, defaulting the time to midnight',
        '2024-06-15',
        Temporal.PlainDateTime.from('2024-06-15'),
      ],
      [
        'a Temporal.ZonedDateTime',
        Temporal.ZonedDateTime.from('2024-01-15T09:00:00-05:00[America/New_York]'),
        Temporal.ZonedDateTime.from('2024-01-15T09:00:00-05:00[America/New_York]').toPlainDateTime(),
      ],
    ])('converts %s', (_name, value, expected) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value: expected,
      });
    });

    test('passes through an existing Temporal.PlainDateTime', () => {
      const value = Temporal.PlainDateTime.from('2024-06-15T10:30:00');

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toPlainDateTime('message');

    const baseIssue: Omit<ToPlainDateTimeIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_plain_date_time',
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
      ['numbers', 0],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0)],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01')],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: '"Invalid conversion option"' }],
      });
    });

    test.each([
      ['invalid strings', 'not-a-datetime'],
      ['instant strings (Z designator not supported)', '2024-06-01T12:00:00Z'],
      ['plain time strings', '14:30:00'],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: `"${value}"` }],
      });
    });
  });
});
