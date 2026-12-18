import { describe, expect, test } from 'vite-plus/test';

import {
  getDefaultCalendar,
  getDefaultLocale,
  getDefaultTimeZone,
  buildPlainDateFormatter,
  buildDateTimeZoneAwareFormatter,
  buildPlainTimeFormatter,
  formatTemporal,
} from '#src/index';

describe('getDefaultCalendar', () => {
  test('returns the calendar resolved by the environment', () => {
    expect(getDefaultCalendar()).toBe(new Intl.DateTimeFormat().resolvedOptions().calendar);
  });
});

describe('getDefaultTimeZone', () => {
  test('returns the time zone resolved by the environment', () => {
    expect(getDefaultTimeZone()).toBe(new Intl.DateTimeFormat().resolvedOptions().timeZone);
  });
});

describe('getDefaultLocale', () => {
  test('returns the locale resolved by the environment', () => {
    expect(getDefaultLocale()).toBe(new Intl.DateTimeFormat().resolvedOptions().locale);
  });
});

const instant = Temporal.Instant.from('2024-06-15T10:30:00Z');
const plainYearMonth = Temporal.PlainYearMonth.from('2024-06');
const plainMonthDay = Temporal.PlainMonthDay.from('06-15');
const plainDateTime = Temporal.PlainDateTime.from('2024-06-15T10:30:00');
const plainDate = Temporal.PlainDate.from('2024-06-15');
const plainTime = Temporal.PlainTime.from('10:30:00');
const zonedDateTime = Temporal.ZonedDateTime.from('2024-06-15T10:30:00-04:00[America/New_York]');

describe('buildPlainDateFormatter', () => {
  describe('formatter options', () => {
    test('defaults to check', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    });

    test('accepts a custom locale', () => {
      const formatter = buildPlainDateFormatter({ locale: 'de-DE' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'de-DE',
      });
    });

    test('accepts custom date format options', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US', year: '2-digit', month: 'long', day: 'numeric' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        year: '2-digit',
        month: 'long',
        day: 'numeric',
      });
    });

    test('accepts calendar option', () => {
      const formatter = buildPlainDateFormatter({
        locale: 'en-US',
        calendar: 'iso8601',
      });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        calendar: 'iso8601',
      });
    });
  });

  describe('en-US formatter', () => {
    const formatter = buildPlainDateFormatter({ locale: 'en-US' });

    describe('temporal.ZonedDateTime', () => {
      test('throws when formatting', () => {
        // @ts-expect-error ZonedDateTime isn't part of Intl.FormattableTemporalObject, format() throws at runtime
        expect(() => formatter.format(zonedDateTime)).toThrow(TypeError);
      });
    });

    describe('temporal.Instant', () => {
      test('formats successfully', () => {
        expect(formatter.format(instant)).toBe('06/15/2024');
      });
    });

    describe('temporal.PlainDateTime', () => {
      test('formats successfully', () => {
        expect(formatter.format(plainDateTime)).toBe('06/15/2024');
      });
    });

    describe('temporal.PlainDate', () => {
      test('formats successfully', () => {
        expect(formatter.format(plainDate)).toBe('06/15/2024');
      });
    });

    describe('temporal.PlainTime', () => {
      test('throws when formatting', () => {
        expect(() => formatter.format(plainTime)).toThrow(TypeError);
      });
    });

    describe('temporal.PlainYearMonth', () => {
      test('throws when formatting', () => {
        expect(() => formatter.format(plainYearMonth)).toThrow(RangeError);
      });

      const innerFormatter = buildPlainDateFormatter({ locale: 'en-US', calendar: 'iso8601' });

      test('formats successfully with calendar passed', () => {
        expect(innerFormatter.format(plainYearMonth)).toBe('2024-06');
      });
    });

    describe('temporal.PlainMonthDay', () => {
      test('throws when formatting', () => {
        expect(() => formatter.format(plainMonthDay)).toThrow(RangeError);
      });

      const innerFormatter = buildPlainDateFormatter({ locale: 'en-US', calendar: 'iso8601' });

      test('formats successfully with calendar passed', () => {
        expect(innerFormatter.format(plainMonthDay)).toBe('06-15');
      });
    });
  });
});

describe('buildPlainTimeFormatter', () => {
  describe('formatter options', () => {
    test('defaults to check', () => {
      const formatter = buildPlainTimeFormatter({ locale: 'en-US' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    });

    test('accepts a custom locale', () => {
      const formatter = buildPlainTimeFormatter({ locale: 'de-DE' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'de-DE',
      });
    });

    test('accepts custom date format options', () => {
      const formatter = buildPlainTimeFormatter({ locale: 'en-US', hour: 'numeric', minute: '2-digit' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
      });
    });

    test('accepts calendar option', () => {
      const formatter = buildPlainTimeFormatter({
        locale: 'en-US',
        calendar: 'iso8601',
      });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        calendar: 'iso8601',
      });
    });
  });

  describe('en-US formatter', () => {
    const formatter = buildPlainTimeFormatter({ locale: 'en-US' });

    describe('temporal.ZonedDateTime', () => {
      test('throws when formatting', () => {
        // @ts-expect-error ZonedDateTime isn't part of Intl.FormattableTemporalObject, format() throws at runtime
        expect(() => formatter.format(zonedDateTime)).toThrow(TypeError);
      });
    });

    describe('temporal.Instant', () => {
      test('formats successfully', () => {
        expect(formatter.format(instant)).toBe('05:30:00 AM');
      });
    });

    describe('temporal.PlainDateTime', () => {
      test('formats successfully', () => {
        expect(formatter.format(plainDateTime)).toBe('10:30:00 AM');
      });
    });

    describe('temporal.PlainDate', () => {
      test('formats successfully', () => {
        expect(() => formatter.format(plainDate)).toThrow(TypeError);
      });
    });

    describe('temporal.PlainTime', () => {
      test('throws when formatting', () => {
        expect(formatter.format(plainTime)).toBe('10:30:00 AM');
      });
    });

    describe('temporal.PlainYearMonth', () => {
      test('throws when formatting', () => {
        expect(() => formatter.format(plainYearMonth)).toThrow(TypeError);
      });
    });

    describe('temporal.PlainMonthDay', () => {
      test('throws when formatting', () => {
        expect(() => formatter.format(plainMonthDay)).toThrow(TypeError);
      });
    });
  });
});

describe('buildDateTimeZoneAwareFormatter', () => {
  describe('formatter options', () => {
    test('defaults to check', () => {
      const formatter = buildDateTimeZoneAwareFormatter({ locale: 'en-US', timeZone: 'UTC' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short',
        timeZone: 'UTC',
      });
    });

    test('accepts a custom locale', () => {
      const formatter = buildDateTimeZoneAwareFormatter({ locale: 'de-DE', timeZone: 'UTC' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'de-DE',
        timeZone: 'UTC',
      });
    });

    test('accepts a other zone', () => {
      const formatter = buildDateTimeZoneAwareFormatter({ locale: 'en-US', timeZone: 'America/New_York' });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        timeZone: 'America/New_York',
      });
    });

    test('accepts custom date format options', () => {
      const formatter = buildDateTimeZoneAwareFormatter({
        locale: 'en-US',
        timeZoneName: 'long',
        hour: 'numeric',
        timeZone: 'UTC',
      });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        timeZoneName: 'long',
        hour: 'numeric',
        timeZone: 'UTC',
      });
    });

    test('accepts calendar option', () => {
      const formatter = buildDateTimeZoneAwareFormatter({
        locale: 'en-US',
        calendar: 'iso8601',
        timeZone: 'UTC',
      });

      expect(formatter.resolvedOptions()).toMatchObject({
        locale: 'en-US',
        calendar: 'iso8601',
        timeZone: 'UTC',
      });
    });
  });

  describe('en-US formatter', () => {
    const formatter = buildDateTimeZoneAwareFormatter({ locale: 'en-US', timeZone: 'UTC' });

    describe('temporal.ZonedDateTime', () => {
      test('throws when formatting', () => {
        // @ts-expect-error ZonedDateTime isn't part of Intl.FormattableTemporalObject, format() throws at runtime
        expect(() => formatter.format(zonedDateTime)).toThrow(TypeError);
      });
    });

    describe('temporal.Instant', () => {
      test('formats successfully', () => {
        expect(formatter.format(instant)).toBe('06/15/2024, 10:30:00 AM UTC');
      });

      const innerFormatter = buildDateTimeZoneAwareFormatter({ locale: 'en-US', timeZone: 'America/New_York' });

      test('formats successfully with other zone', () => {
        expect(innerFormatter.format(instant)).toBe('06/15/2024, 06:30:00 AM EDT');
      });
    });

    describe('temporal.PlainDateTime', () => {
      test('formats successfully', () => {
        expect(formatter.format(plainDateTime)).toBe('06/15/2024, 10:30:00 AM');
      });
    });

    describe('temporal.PlainDate', () => {
      test('formats successfully', () => {
        expect(formatter.format(plainDate)).toBe('06/15/2024');
      });
    });

    describe('temporal.PlainTime', () => {
      test('throws when formatting', () => {
        expect(formatter.format(plainTime)).toBe('10:30:00 AM');
      });
    });

    describe('temporal.PlainYearMonth', () => {
      test('throws when formatting', () => {
        expect(() => formatter.format(plainYearMonth)).toThrow(RangeError);
      });

      const innerFormatter = buildDateTimeZoneAwareFormatter({ locale: 'en-US', timeZone: 'UTC', calendar: 'iso8601' });

      test('formats successfully with calendar passed', () => {
        expect(innerFormatter.format(plainYearMonth)).toBe('2024-06');
      });
    });

    describe('temporal.PlainMonthDay', () => {
      test('throws when formatting', () => {
        expect(() => formatter.format(plainMonthDay)).toThrow(RangeError);
      });

      const innerFormatter = buildDateTimeZoneAwareFormatter({ locale: 'en-US', timeZone: 'UTC', calendar: 'iso8601' });

      test('formats successfully with calendar passed', () => {
        expect(innerFormatter.format(plainMonthDay)).toBe('06-15');
      });
    });
  });
});

describe('formatTemporal', () => {
  describe('temporal.ZonedDateTime', () => {
    test('formats using its own time zone, ignoring the formatter timeZone option', () => {
      const formatter = buildDateTimeZoneAwareFormatter({ locale: 'en-US', timeZone: 'UTC' });

      expect(formatTemporal(zonedDateTime, formatter)).toBe('06/15/2024, 10:30:00 AM EDT');
    });

    test('formats with a date-only formatter', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US' });

      expect(formatTemporal(zonedDateTime, formatter)).toBe('06/15/2024');
    });

    test('formats with a time-only formatter', () => {
      const formatter = buildPlainTimeFormatter({ locale: 'en-US' });

      expect(formatTemporal(zonedDateTime, formatter)).toBe('10:30:00 AM');
    });
  });

  describe('temporal.Instant', () => {
    test('delegates to formatter.format', () => {
      const formatter = buildDateTimeZoneAwareFormatter({ locale: 'en-US', timeZone: 'UTC' });

      expect(formatTemporal(instant, formatter)).toBe('06/15/2024, 10:30:00 AM UTC');
    });
  });

  describe('temporal.PlainDateTime', () => {
    test('delegates to formatter.format', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US' });

      expect(formatTemporal(plainDateTime, formatter)).toBe('06/15/2024');
    });
  });

  describe('temporal.PlainDate', () => {
    test('delegates to formatter.format', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US' });

      expect(formatTemporal(plainDate, formatter)).toBe('06/15/2024');
    });
  });

  describe('temporal.PlainTime', () => {
    test('delegates to formatter.format', () => {
      const formatter = buildPlainTimeFormatter({ locale: 'en-US' });

      expect(formatTemporal(plainTime, formatter)).toBe('10:30:00 AM');
    });
  });

  describe('temporal.PlainYearMonth', () => {
    test('delegates to formatter.format, throwing when the calendar mismatches', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US' });

      expect(() => formatTemporal(plainYearMonth, formatter)).toThrow(RangeError);
    });

    test('delegates to formatter.format, formatting successfully with matching calendar', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US', calendar: 'iso8601' });

      expect(formatTemporal(plainYearMonth, formatter)).toBe('2024-06');
    });
  });

  describe('temporal.PlainMonthDay', () => {
    test('delegates to formatter.format, throwing when the calendar mismatches', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US' });

      expect(() => formatTemporal(plainMonthDay, formatter)).toThrow(RangeError);
    });

    test('delegates to formatter.format, formatting successfully with matching calendar', () => {
      const formatter = buildPlainDateFormatter({ locale: 'en-US', calendar: 'iso8601' });

      expect(formatTemporal(plainMonthDay, formatter)).toBe('06-15');
    });
  });
});
