import { describe, expect, test } from 'vite-plus/test';

import type { TemporalToMaxValueAction } from '#src/actions/to-max-value';
import type { TemporalValueInput } from '#src/index';
import { temporalToMaxValue } from '#src/actions/to-max-value';

describe('should return action object', () => {
  const requirement = Temporal.PlainDate.from('2024-06-01');

  test('with a Temporal.PlainDate requirement', () => {
    expect(temporalToMaxValue(requirement)).toStrictEqual({
      kind: 'transformation',
      type: 'temporal_to_max_value',
      reference: temporalToMaxValue,
      async: false,
      requirement,
      '~run': expect.any(Function),
    } satisfies TemporalToMaxValueAction<Temporal.PlainDate, typeof requirement>);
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
  const action = temporalToMaxValue<TemporalValueInput, TemporalValueInput>(req);

  test.each([
    ['equal to', equal],
    ['before', before],
  ])('should return value unchanged for value %s requirement', (_name, value) => {
    expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
  });

  test('should clamp value to requirement for value after requirement', () => {
    const value = after;

    expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value: req });
  });
});
