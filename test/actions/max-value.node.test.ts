import { describe, expect, test } from 'vite-plus/test';

import { pipe, safeParse, union } from 'valibot';

import type { TemporalMaxValueAction, TemporalMaxValueIssue } from '#src/actions/max-value';
import type { TemporalValueInput, ZonedDateTimeIssue } from '#src/index';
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
});

describe.each([
  {
    name: 'zonedDateTime',
    req: Temporal.ZonedDateTime.from('2024-06-01T12:00:00+00:00[UTC]'),
    equal: Temporal.ZonedDateTime.from('2024-06-01T12:00:00+00:00[UTC]'),
    before: Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'),
    after: Temporal.ZonedDateTime.from('2024-12-01T00:00:00+00:00[UTC]'),
  },
  {
    name: 'instant',
    req: Temporal.Instant.fromEpochMilliseconds(1_000_000),
    equal: Temporal.Instant.fromEpochMilliseconds(1_000_000),
    before: Temporal.Instant.fromEpochMilliseconds(500_000),
    after: Temporal.Instant.fromEpochMilliseconds(2_000_000),
  },
  {
    name: 'plainDateTime',
    req: Temporal.PlainDateTime.from('2024-06-01T12:00:00'),
    equal: Temporal.PlainDateTime.from('2024-06-01T12:00:00'),
    before: Temporal.PlainDateTime.from('2024-01-01T00:00:00'),
    after: Temporal.PlainDateTime.from('2024-12-01T00:00:00'),
  },
  {
    name: 'plainDate',
    req: Temporal.PlainDate.from('2024-06-01'),
    equal: Temporal.PlainDate.from('2024-06-01'),
    before: Temporal.PlainDate.from('2024-01-01'),
    after: Temporal.PlainDate.from('2024-12-12'),
  },
  {
    name: 'plainTime',
    req: Temporal.PlainTime.from('12:00:00'),
    equal: Temporal.PlainTime.from('12:00:00'),
    before: Temporal.PlainTime.from('08:00:00'),
    after: Temporal.PlainTime.from('18:00:00'),
  },
])('$name', ({ req, equal, before, after }) => {
  const action = temporalMaxValue<TemporalValueInput, TemporalValueInput, 'message'>(req, 'message');

  describe('should return dataset without issues', () => {
    test.each([
      ['equal to', equal],
      ['before', before],
    ])('for value %s requirement', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const baseIssue: Omit<TemporalMaxValueIssue<TemporalValueInput, TemporalValueInput>, 'input' | 'received'> = {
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
      const value = after;

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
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

  test.each([
    ['an instant against a plainDate requirement', epoch, date],
    ['a plainDate against an instant requirement', date, epoch],
  ])('should add an issue for %s', (_name, value, requirement) => {
    const result = safeParse(pipe(union([plainDate(), instant()]), temporalMaxValue(requirement)), value);

    expect(result.success).toBeFalsy();
    expect(result.issues).toMatchObject([
      { expected: `<=${requirement.toJSON()}`, received: value.toJSON(), requirement },
    ]);
  });
});
