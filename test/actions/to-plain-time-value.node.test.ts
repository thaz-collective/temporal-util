import { describe, expect, test } from 'vite-plus/test';

import type { ToPlainTimeAction, ToPlainTimeIssue } from '#src/actions/to-plain-time-value';
import { toPlainTime } from '#src/actions/to-plain-time-value';

describe('toPlainTime', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expect(toPlainTime()).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_time',
        reference: toPlainTime,
        async: false,
        message: undefined,
        '~run': expect.any(Function),
      } satisfies ToPlainTimeAction<unknown, undefined>);
    });

    test('with string message', () => {
      expect(toPlainTime('message')).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_time',
        reference: toPlainTime,
        async: false,
        message: 'message',
        '~run': expect.any(Function),
      } satisfies ToPlainTimeAction<unknown, string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toPlainTime(message)).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_time',
        reference: toPlainTime,
        async: false,
        message,
        '~run': expect.any(Function),
      } satisfies ToPlainTimeAction<unknown, typeof message>);
    });
  });

  describe('should transform to Temporal.PlainTime', () => {
    const action = toPlainTime();

    test.each([
      [
        'a ZonedDateTime ISO string',
        '2024-01-01T10:30:00+00:00[UTC]',
        Temporal.ZonedDateTime.from('2024-01-01T10:30:00+00:00[UTC]').toPlainTime(),
      ],
      [
        'a ZonedDateTime string with named timezone',
        '2024-06-15T12:00:00-05:00[America/Chicago]',
        Temporal.ZonedDateTime.from('2024-06-15T12:00:00-05:00[America/Chicago]').toPlainTime(),
      ],
      [
        'a PlainDateTime ISO string',
        '2024-01-01T14:45:30',
        Temporal.PlainDateTime.from('2024-01-01T14:45:30').toPlainTime(),
      ],
      [
        'a PlainDateTime string with sub-seconds',
        '2024-01-01T00:00:00.123',
        Temporal.PlainDateTime.from('2024-01-01T00:00:00.123').toPlainTime(),
      ],
      ['a PlainTime ISO string', '10:30:00', Temporal.PlainTime.from('10:30:00')],
      [
        'a Temporal.ZonedDateTime',
        Temporal.ZonedDateTime.from('2024-01-15T09:15:00-05:00[America/New_York]'),
        Temporal.ZonedDateTime.from('2024-01-15T09:15:00-05:00[America/New_York]').toPlainTime(),
      ],
      [
        'a Temporal.PlainDateTime',
        Temporal.PlainDateTime.from('2024-03-20T09:15:00'),
        Temporal.PlainDateTime.from('2024-03-20T09:15:00').toPlainTime(),
      ],
    ])('converts %s', (_name, value, expected) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value: expected,
      });
    });

    test('passes through an existing Temporal.PlainTime', () => {
      const value = Temporal.PlainTime.from('10:30:00');

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toPlainTime('message');
    const baseIssue: Omit<ToPlainTimeIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_plain_time',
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
      ['invalid strings', 'not-a-time'],
      ['instant strings (Z designator not supported)', '2024-06-01T12:00:00Z'],
      ['invalid date-like strings', '2024-99-99'],
      ['plain date strings (time is missing)', '2024-06-01'],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: `"${value}"` }],
      });
    });
  });
});
