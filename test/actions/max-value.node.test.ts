import { describe, expect, test } from 'vite-plus/test';

import { pipe, safeParse, union } from 'valibot';

import type { TemporalMaxValueAction, TemporalMaxValueIssue } from '#src/actions/max-value';
import type { ZonedDateTimeIssue } from '#src/index';
import { temporalMaxValue } from '#src/actions/max-value';
import { instant, plainDate } from '#src/index';

describe('should return action object', () => {
  const requirement = Temporal.PlainDate.from('2024-06-01');
  const baseAction: Omit<TemporalMaxValueAction<Temporal.PlainDate, typeof requirement, never>, 'message'> = {
    kind: 'validation',
    type: 'temporal_max_value',
    reference: temporalMaxValue,
    expects: `<=${requirement.toJSON()}`,
    requirement,
    async: false,
    '~run': expect.any(Function),
  };

  test('with undefined message', () => {
    const action: TemporalMaxValueAction<Temporal.PlainDate, typeof requirement, undefined> = {
      ...baseAction,
      message: undefined,
    };

    expect(temporalMaxValue(requirement)).toStrictEqual(action);
  });

  test('with string message', () => {
    expect(temporalMaxValue(requirement, 'message')).toStrictEqual({
      ...baseAction,
      message: 'message',
    } satisfies TemporalMaxValueAction<Temporal.PlainDate, typeof requirement, string>);
  });

  test('with function message', () => {
    const message = () => 'message';

    expect(temporalMaxValue(requirement, message)).toStrictEqual({
      ...baseAction,
      message,
    } satisfies TemporalMaxValueAction<Temporal.PlainDate, typeof requirement, typeof message>);
  });
});

describe('zonedDateTime', () => {
  const req = Temporal.ZonedDateTime.from('2024-06-01T12:00:00+00:00[UTC]');
  const zdtAction = temporalMaxValue(req, 'message');

  test('untyped inputs', () => {
    const value = Temporal.ZonedDateTime.from('2024-06-01T12:00:00+00:00[UTC]');
    const issues: [ZonedDateTimeIssue] = [
      {
        kind: 'schema',
        type: 'zoned_date_time',
        input: null,
        expected: 'Temporal.ZonedDateTime',
        received: 'null',
        message: 'message',
      },
    ];

    expect(temporalMaxValue(value)['~run']({ typed: false, value: null, issues }, {})).toStrictEqual({
      typed: false,
      value: null,
      issues,
    });
  });

  describe('should return dataset without issues', () => {
    test('for value equal to requirement', () => {
      const value = Temporal.ZonedDateTime.from('2024-06-01T12:00:00+00:00[UTC]');

      expect(zdtAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });

    test('for value before requirement', () => {
      const value = Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]');

      expect(zdtAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const baseIssue: Omit<TemporalMaxValueIssue<Temporal.ZonedDateTime, typeof req>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'temporal_max_value',
      expected: `<=${req.toJSON()}`,
      message: 'message',
      requirement: req,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for value after requirement', () => {
      const value = Temporal.ZonedDateTime.from('2024-12-01T00:00:00+00:00[UTC]');

      expect(zdtAction['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value,
        issues: [{ ...baseIssue, input: value, received: value.toJSON() }],
      });
    });
  });
});

describe('instant', () => {
  const req = Temporal.Instant.fromEpochMilliseconds(1_000_000);
  const instantAction = temporalMaxValue(req, 'message');

  describe('should return dataset without issues', () => {
    test('for value equal to requirement', () => {
      const value = Temporal.Instant.fromEpochMilliseconds(1_000_000);

      expect(instantAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });

    test('for value before requirement', () => {
      const value = Temporal.Instant.fromEpochMilliseconds(500_000);

      expect(instantAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const baseIssue: Omit<TemporalMaxValueIssue<Temporal.Instant, typeof req>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'temporal_max_value',
      expected: `<=${req.toJSON()}`,
      message: 'message',
      requirement: req,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for value after requirement', () => {
      const value = Temporal.Instant.fromEpochMilliseconds(2_000_000);

      expect(instantAction['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value,
        issues: [{ ...baseIssue, input: value, received: value.toJSON() }],
      });
    });
  });
});

describe('plainDateTime', () => {
  const req = Temporal.PlainDateTime.from('2024-06-01T12:00:00');
  const dtAction = temporalMaxValue(req, 'message');

  describe('should return dataset without issues', () => {
    test('for value equal to requirement', () => {
      const value = Temporal.PlainDateTime.from('2024-06-01T12:00:00');

      expect(dtAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });

    test('for value before requirement', () => {
      const value = Temporal.PlainDateTime.from('2024-01-01T00:00:00');

      expect(dtAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const baseIssue: Omit<TemporalMaxValueIssue<Temporal.PlainDateTime, typeof req>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'temporal_max_value',
      expected: `<=${req.toJSON()}`,
      message: 'message',
      requirement: req,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for value after requirement', () => {
      const value = Temporal.PlainDateTime.from('2024-12-01T00:00:00');

      expect(dtAction['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value,
        issues: [{ ...baseIssue, input: value, received: value.toJSON() }],
      });
    });
  });
});

describe('plainDate', () => {
  const requirement = Temporal.PlainDate.from('2024-06-01');
  const dateAction = temporalMaxValue(requirement, 'message');

  describe('should return dataset without issues', () => {
    test('for value equal to requirement', () => {
      const value = Temporal.PlainDate.from('2024-06-01');

      expect(dateAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });

    test('for value before requirement', () => {
      const value = Temporal.PlainDate.from('2024-01-01');

      expect(dateAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const baseIssue: Omit<TemporalMaxValueIssue<Temporal.PlainDate, typeof requirement>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'temporal_max_value',
      expected: `<=${requirement.toJSON()}`,
      message: 'message',
      requirement,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for value after requirement', () => {
      const value = Temporal.PlainDate.from('2024-12-12');

      expect(dateAction['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value,
        issues: [{ ...baseIssue, input: value, received: value.toJSON() }],
      });
    });
  });
});

describe('plainTime', () => {
  const req = Temporal.PlainTime.from('12:00:00');
  const timeAction = temporalMaxValue(req, 'message');

  describe('should return dataset without issues', () => {
    test('for value equal to requirement', () => {
      const value = Temporal.PlainTime.from('12:00:00');

      expect(timeAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });

    test('for value before requirement', () => {
      const value = Temporal.PlainTime.from('08:00:00');

      expect(timeAction['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const baseIssue: Omit<TemporalMaxValueIssue<Temporal.PlainTime, typeof req>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'temporal_max_value',
      expected: `<=${req.toJSON()}`,
      message: 'message',
      requirement: req,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for value after requirement', () => {
      const value = Temporal.PlainTime.from('18:00:00');

      expect(timeAction['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value,
        issues: [{ ...baseIssue, input: value, received: value.toJSON() }],
      });
    });
  });
});

describe('mismatched Temporal types', () => {
  const date = Temporal.PlainDate.from('2024-06-01');
  const epoch = Temporal.Instant.from('2024-06-01T00:00:00Z');
  const input = union([plainDate(), instant()]);

  test('should add an issue for an instant against a plainDate requirement', () => {
    const result = safeParse(pipe(input, temporalMaxValue(date)), epoch);

    expect(result.success).toBeFalsy();
    expect(result.issues).toMatchObject([
      { expected: `<=${date.toJSON()}`, received: epoch.toJSON(), requirement: date },
    ]);
  });

  test('should add an issue for a plainDate against an instant requirement', () => {
    const result = safeParse(pipe(input, temporalMaxValue(epoch)), date);

    expect(result.success).toBeFalsy();
    expect(result.issues).toMatchObject([
      { expected: `<=${epoch.toJSON()}`, received: date.toJSON(), requirement: epoch },
    ]);
  });
});
