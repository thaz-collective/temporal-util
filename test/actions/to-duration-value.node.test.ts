import { describe, expect, test } from 'vite-plus/test';

import type { ToDurationAction, ToDurationIssue } from '#src/actions/to-duration-value';
import { toDuration } from '#src/actions/to-duration-value';

describe('toDuration', () => {
  describe('should return action object', () => {
    const baseAction: Omit<ToDurationAction<unknown, undefined>, 'message'> = {
      kind: 'transformation',
      type: 'to_duration',
      reference: toDuration,
      async: false,
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      expect(toDuration()).toStrictEqual({ ...baseAction, message: undefined });
    });

    test('with string message', () => {
      expect(toDuration('message')).toStrictEqual({ ...baseAction, message: 'message' });
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toDuration(message)).toStrictEqual({ ...baseAction, message });
    });
  });

  describe('should transform to Temporal.Duration', () => {
    const action = toDuration();

    test.each([
      ['time units', 'PT1H30M'],
      ['date and time units', 'P1Y2M3W4DT5H6M7S'],
      ['fractional seconds', 'PT1.5S'],
      ['a negative duration', '-P1D'],
      ['a zero duration', 'PT0S'],
    ])('converts a string with %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value: Temporal.Duration.from(value),
      });
    });

    test('passes through an existing Temporal.Duration', () => {
      const value = Temporal.Duration.from('PT90M');

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toDuration('message');

    const baseIssue: Omit<ToDurationIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_duration',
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
      ['booleans', true],
      ['numbers', 1000],
      ['NaN', Number.NaN],
      ['bigints', 1000n],
      ['duration-like objects', { hours: 1 }],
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
      ['empty strings', ''],
      ['invalid strings', 'not-a-duration'],
      ['plain time strings', '12:00:00'],
      ['mixed sign strings', 'P1DT-1H'],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: `"${value}"` }],
      });
    });
  });
});
