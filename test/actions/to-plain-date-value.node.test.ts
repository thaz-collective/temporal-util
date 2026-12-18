import { describe, expect, test } from 'vite-plus/test';

import type { ToPlainDateAction, ToPlainDateIssue } from '#src/actions/to-plain-date-value';
import { toPlainDate } from '#src/actions/to-plain-date-value';

describe('toPlainDate', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expect(toPlainDate()).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date',
        reference: toPlainDate,
        async: false,
        message: undefined,
        '~run': expect.any(Function),
      } satisfies ToPlainDateAction<unknown, undefined>);
    });

    test('with string message', () => {
      expect(toPlainDate('message')).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date',
        reference: toPlainDate,
        async: false,
        message: 'message',
        '~run': expect.any(Function),
      } satisfies ToPlainDateAction<unknown, string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toPlainDate(message)).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date',
        reference: toPlainDate,
        async: false,
        message,
        '~run': expect.any(Function),
      } satisfies ToPlainDateAction<unknown, typeof message>);
    });
  });

  describe('should transform to Temporal.PlainDate', () => {
    const action = toPlainDate();

    test.each([
      [
        'a ZonedDateTime ISO string',
        '2024-01-15T10:00:00+00:00[UTC]',
        Temporal.ZonedDateTime.from('2024-01-15T10:00:00+00:00[UTC]').toPlainDate(),
      ],
      [
        'a ZonedDateTime string with named timezone',
        '2024-06-15T12:00:00-05:00[America/Chicago]',
        Temporal.ZonedDateTime.from('2024-06-15T12:00:00-05:00[America/Chicago]').toPlainDate(),
      ],
      [
        'a PlainDateTime ISO string',
        '2024-06-15T10:00:00',
        Temporal.PlainDateTime.from('2024-06-15T10:00:00').toPlainDate(),
      ],
      [
        'a PlainDateTime string with sub-seconds',
        '2024-01-01T00:00:00.123',
        Temporal.PlainDateTime.from('2024-01-01T00:00:00.123').toPlainDate(),
      ],
      ['a PlainDate ISO string', '2024-01-01', Temporal.PlainDate.from('2024-01-01')],
      [
        'a Temporal.ZonedDateTime',
        Temporal.ZonedDateTime.from('2024-01-15T09:00:00-05:00[America/New_York]'),
        Temporal.ZonedDateTime.from('2024-01-15T09:00:00-05:00[America/New_York]').toPlainDate(),
      ],
      [
        'a Temporal.PlainDateTime',
        Temporal.PlainDateTime.from('2024-03-20T09:00:00'),
        Temporal.PlainDateTime.from('2024-03-20T09:00:00').toPlainDate(),
      ],
    ])('converts %s', (_name, value, expected) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value: expected,
      });
    });

    test('passes through an existing Temporal.PlainDate', () => {
      const value = Temporal.PlainDate.from('2024-06-15');

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toPlainDate('message');
    const baseIssue: Omit<ToPlainDateIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_plain_date',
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
      ['Temporal.PlainTime', Temporal.PlainTime.from('10:00:00')],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: '"Invalid conversion option"' }],
      });
    });

    test.each([
      ['invalid strings', 'not-a-date'],
      ['instant strings (Z designator not supported)', '2024-06-01T12:00:00Z'],
      ['plain time strings', '10:00:00'],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: `"${value}"` }],
      });
    });
  });
});
