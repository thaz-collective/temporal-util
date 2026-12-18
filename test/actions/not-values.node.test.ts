import { describe, expect, test } from 'vite-plus/test';

import type { TemporalNotValuesAction, TemporalNotValuesIssue } from '#src/actions/not-values';
import type { TemporalValueInput, ZonedDateTimeIssue } from '#src/index';
import { temporalNotValues } from '#src/actions/not-values';

describe('should return action object', () => {
  const requirement = [Temporal.PlainDate.from('2024-01-01'), Temporal.PlainDate.from('2024-06-01')] as const;
  const baseAction: Omit<TemporalNotValuesAction<Temporal.PlainDate, typeof requirement, never>, 'message'> = {
    kind: 'validation',
    type: 'temporal_not_values',
    reference: temporalNotValues,
    expects: `!${requirement.map((req) => req.toJSON()).join(' | ')}`,
    requirement,
    async: false,
    '~run': expect.any(Function),
  };

  test('with undefined message', () => {
    const action: TemporalNotValuesAction<Temporal.PlainDate, typeof requirement, undefined> = {
      ...baseAction,
      message: undefined,
    };

    expect(temporalNotValues(requirement)).toStrictEqual(action);
  });

  test('with string message', () => {
    expect(temporalNotValues(requirement, 'message')).toStrictEqual({
      ...baseAction,
      message: 'message',
    } satisfies TemporalNotValuesAction<Temporal.PlainDate, typeof requirement, string>);
  });

  test('with function message', () => {
    const message = () => 'message';

    expect(temporalNotValues(requirement, message)).toStrictEqual({
      ...baseAction,
      message,
    } satisfies TemporalNotValuesAction<Temporal.PlainDate, typeof requirement, typeof message>);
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

    expect(temporalNotValues([value])['~run']({ typed: false, value: null, issues }, {})).toStrictEqual({
      typed: false,
      value: null,
      issues,
    });
  });
});

describe.each([
  {
    name: 'zonedDateTime',
    req: [
      Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'),
      Temporal.ZonedDateTime.from('2024-12-01T00:00:00+00:00[UTC]'),
    ],
    other: Temporal.ZonedDateTime.from('2024-06-01T12:00:00+00:00[UTC]'),
    first: Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'),
    second: Temporal.ZonedDateTime.from('2024-12-01T00:00:00+00:00[UTC]'),
  },
  {
    name: 'instant',
    req: [Temporal.Instant.fromEpochMilliseconds(500_000), Temporal.Instant.fromEpochMilliseconds(2_000_000)],
    other: Temporal.Instant.fromEpochMilliseconds(1_000_000),
    first: Temporal.Instant.fromEpochMilliseconds(500_000),
    second: Temporal.Instant.fromEpochMilliseconds(2_000_000),
  },
  {
    name: 'plainDateTime',
    req: [Temporal.PlainDateTime.from('2024-01-01T00:00:00'), Temporal.PlainDateTime.from('2024-12-01T00:00:00')],
    other: Temporal.PlainDateTime.from('2024-06-01T12:00:00'),
    first: Temporal.PlainDateTime.from('2024-01-01T00:00:00'),
    second: Temporal.PlainDateTime.from('2024-12-01T00:00:00'),
  },
  {
    name: 'plainDate',
    req: [Temporal.PlainDate.from('2024-01-01'), Temporal.PlainDate.from('2024-12-12')],
    other: Temporal.PlainDate.from('2024-06-01'),
    first: Temporal.PlainDate.from('2024-01-01'),
    second: Temporal.PlainDate.from('2024-12-12'),
  },
  {
    name: 'plainTime',
    req: [Temporal.PlainTime.from('08:00:00'), Temporal.PlainTime.from('18:00:00')],
    other: Temporal.PlainTime.from('12:00:00'),
    first: Temporal.PlainTime.from('08:00:00'),
    second: Temporal.PlainTime.from('18:00:00'),
  },
])('$name', ({ req, other, first, second }) => {
  const action = temporalNotValues<TemporalValueInput, readonly TemporalValueInput[], 'message'>(req, 'message');

  describe('should return dataset without issues', () => {
    test('for value matching no requirement', () => {
      const value = other;

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const baseIssue: Omit<
      TemporalNotValuesIssue<TemporalValueInput, readonly TemporalValueInput[]>,
      'input' | 'received'
    > = {
      kind: 'validation',
      type: 'temporal_not_values',
      expected: `!${req.map((r) => r.toJSON()).join(' | ')}`,
      message: 'message',
      requirement: req,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['first', first],
      ['second', second],
    ])('for value matching %s requirement', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value,
        issues: [{ ...baseIssue, input: value, received: value.toJSON() }],
      });
    });
  });
});
