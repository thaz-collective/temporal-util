import { describe, expect, test } from 'vite-plus/test';

import type { TemporalNotValueAction, TemporalNotValueIssue } from '#src/actions/not-value';
import type { TemporalValueInput, ZonedDateTimeIssue } from '#src/index';
import { temporalNotValue } from '#src/actions/not-value';

describe('should return action object', () => {
  const requirement = Temporal.PlainDate.from('2024-06-01');
  const baseAction: Omit<TemporalNotValueAction<Temporal.PlainDate, typeof requirement, never>, 'message'> = {
    kind: 'validation',
    type: 'temporal_not_value',
    reference: temporalNotValue,
    expects: `!${requirement.toJSON()}`,
    requirement,
    async: false,
    '~run': expect.any(Function),
  };

  test('with undefined message', () => {
    const action: TemporalNotValueAction<Temporal.PlainDate, typeof requirement, undefined> = {
      ...baseAction,
      message: undefined,
    };

    expect(temporalNotValue(requirement)).toStrictEqual(action);
  });

  test('with string message', () => {
    expect(temporalNotValue(requirement, 'message')).toStrictEqual({
      ...baseAction,
      message: 'message',
    } satisfies TemporalNotValueAction<Temporal.PlainDate, typeof requirement, string>);
  });

  test('with function message', () => {
    const message = () => 'message';

    expect(temporalNotValue(requirement, message)).toStrictEqual({
      ...baseAction,
      message,
    } satisfies TemporalNotValueAction<Temporal.PlainDate, typeof requirement, typeof message>);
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

    expect(temporalNotValue(value)['~run']({ typed: false, value: null, issues }, {})).toStrictEqual({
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
    before: Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'),
    after: Temporal.ZonedDateTime.from('2024-12-01T00:00:00+00:00[UTC]'),
    equal: Temporal.ZonedDateTime.from('2024-06-01T12:00:00+00:00[UTC]'),
  },
  {
    name: 'instant',
    req: Temporal.Instant.fromEpochMilliseconds(1_000_000),
    before: Temporal.Instant.fromEpochMilliseconds(500_000),
    after: Temporal.Instant.fromEpochMilliseconds(2_000_000),
    equal: Temporal.Instant.fromEpochMilliseconds(1_000_000),
  },
  {
    name: 'plainDateTime',
    req: Temporal.PlainDateTime.from('2024-06-01T12:00:00'),
    before: Temporal.PlainDateTime.from('2024-01-01T00:00:00'),
    after: Temporal.PlainDateTime.from('2024-12-01T00:00:00'),
    equal: Temporal.PlainDateTime.from('2024-06-01T12:00:00'),
  },
  {
    name: 'plainDate',
    req: Temporal.PlainDate.from('2024-06-01'),
    before: Temporal.PlainDate.from('2024-01-01'),
    after: Temporal.PlainDate.from('2024-12-12'),
    equal: Temporal.PlainDate.from('2024-06-01'),
  },
  {
    name: 'plainTime',
    req: Temporal.PlainTime.from('12:00:00'),
    before: Temporal.PlainTime.from('08:00:00'),
    after: Temporal.PlainTime.from('18:00:00'),
    equal: Temporal.PlainTime.from('12:00:00'),
  },
])('$name', ({ req, before, after, equal }) => {
  const action = temporalNotValue<TemporalValueInput, TemporalValueInput, 'message'>(req, 'message');

  describe('should return dataset without issues', () => {
    test.each([
      ['before', before],
      ['after', after],
    ])('for value %s requirement', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const baseIssue: Omit<TemporalNotValueIssue<TemporalValueInput, TemporalValueInput>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'temporal_not_value',
      expected: `!${req.toJSON()}`,
      message: 'message',
      requirement: req,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for value equal to requirement', () => {
      const value = equal;

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: true,
        value,
        issues: [{ ...baseIssue, input: value, received: value.toJSON() }],
      });
    });
  });
});
