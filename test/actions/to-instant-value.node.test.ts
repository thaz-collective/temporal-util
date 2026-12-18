import { describe, expect, test } from 'vite-plus/test';

import type { ToInstantAction, ToInstantIssue } from '#src/actions/to-instant-value';
import { toInstant } from '#src/actions/to-instant-value';

describe('toInstant', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expect(toInstant()).toStrictEqual({
        kind: 'transformation',
        type: 'to_instant',
        reference: toInstant,
        async: false,
        message: undefined,
        '~run': expect.any(Function),
      } satisfies ToInstantAction<unknown, undefined>);
    });

    test('with string message', () => {
      expect(toInstant('message')).toStrictEqual({
        kind: 'transformation',
        type: 'to_instant',
        reference: toInstant,
        async: false,
        message: 'message',
        '~run': expect.any(Function),
      } satisfies ToInstantAction<unknown, string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toInstant(message)).toStrictEqual({
        kind: 'transformation',
        type: 'to_instant',
        reference: toInstant,
        async: false,
        message,
        '~run': expect.any(Function),
      } satisfies ToInstantAction<unknown, typeof message>);
    });
  });

  describe('should transform to Temporal.Instant', () => {
    const action = toInstant();

    test.each([
      [
        'a ZonedDateTime ISO string',
        '2024-01-01T00:00:00+00:00[UTC]',
        Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]').toInstant(),
      ],
      [
        'a ZonedDateTime string with named timezone',
        '2024-06-15T12:00:00-05:00[America/Chicago]',
        Temporal.ZonedDateTime.from('2024-06-15T12:00:00-05:00[America/Chicago]').toInstant(),
      ],
      ['an Instant ISO string', '2024-01-01T00:00:00Z', Temporal.Instant.from('2024-01-01T00:00:00Z')],
      ['epoch milliseconds as number', 0, Temporal.Instant.fromEpochMilliseconds(0)],
      ['positive epoch milliseconds', 1_700_000_000_000, Temporal.Instant.fromEpochMilliseconds(1_700_000_000_000)],
      ['epoch nanoseconds as bigint', 0n, Temporal.Instant.fromEpochNanoseconds(0n)],
      ['a Date object', new Date(1_000_000), Temporal.Instant.fromEpochMilliseconds(new Date(1_000_000).getTime())],
      [
        'a Temporal.ZonedDateTime',
        Temporal.ZonedDateTime.from('2024-06-15T12:00:00+00:00[UTC]'),
        Temporal.ZonedDateTime.from('2024-06-15T12:00:00+00:00[UTC]').toInstant(),
      ],
    ])('converts %s', (_name, value, expected) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value: expected,
      });
    });

    test('passes through an existing Temporal.Instant', () => {
      const value = Temporal.Instant.fromEpochMilliseconds(1_000_000);

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toInstant('message');

    const baseIssue: Omit<ToInstantIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_instant',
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
      ['undefined', undefined, '"Invalid conversion option"'],
      ['null', null, '"Invalid conversion option"'],
      ['plain objects', {}, '"Invalid conversion option"'],
      ['NaN', Number.NaN, 'NaN'],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-06-01T12:00:00'), '"Invalid conversion option"'],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01'), '"Invalid conversion option"'],
      ['Temporal.PlainTime', Temporal.PlainTime.from('10:00:00'), '"Invalid conversion option"'],
    ])('for %s', (_name, value, received) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received }],
      });
    });

    test.each([
      ['invalid strings', 'not-a-datetime'],
      ['plain date-time strings (no offset)', '2024-06-01T12:00:00'],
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
