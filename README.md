# [@thaz/temporal-util](https://github.com/thaz-collective/temporal-util)

[Valibot](https://valibot.dev/) schemas and actions for validating, comparing, and transforming
[`Temporal`](https://tc39.es/proposal-temporal/docs/) values.

---

## Installation

```bash
vp add @thaz/temporal-util valibot
```

---

## Requirements

This library uses the global `Temporal` and does not bundle or import a polyfill. Runtimes with
native `Temporal`, such as Node.js 26, need no extra setup.

Add the `Temporal` types in your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "lib": ["esnext.temporal", "esnext.intl", "esnext.date"]
  }
}
```

### Runtimes without native `Temporal`

If your runtime doesn't have `Temporal` yet, such as Node.js 24, we recommend
[`temporal-polyfill`](https://www.npmjs.com/package/temporal-polyfill):

```bash
vp add temporal-polyfill
```

Import it in your application's entry point, before any code from this package runs:

```ts
import 'temporal-polyfill/full/global';
```

---

## Schemas

Type-only schemas that accept a single `Temporal` instance and issue otherwise - they don't parse strings, they just
validate that the input is already the correct `Temporal` type.

```ts
import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

const schema = v.object({
  startDate: t.plainDate('startDate must be a Temporal.PlainDate'),
});
```

| Schema               | Accepts                   |
| -------------------- | ------------------------- |
| `t.duration()`       | `Temporal.Duration`       |
| `t.zonedDateTime()`  | `Temporal.ZonedDateTime`  |
| `t.instant()`        | `Temporal.Instant`        |
| `t.plainDateTime()`  | `Temporal.PlainDateTime`  |
| `t.plainDate()`      | `Temporal.PlainDate`      |
| `t.plainTime()`      | `Temporal.PlainTime`      |
| `t.plainYearMonth()` | `Temporal.PlainYearMonth` |
| `t.plainMonthDay()`  | `Temporal.PlainMonthDay`  |

---

## Transformation actions

Convert other input types into a `Temporal` value, adding an issue when the conversion fails.

```ts
import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

const schema = v.pipe(v.unknown(), t.toInstant('Unable to parse an Instant from this value'));

v.parse(schema, '2024-01-01T00:00:00Z'); // Temporal.Instant
```

| Action                 | Converts to               | Accepts                                                                                                                  |
| ---------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `t.toDuration()`       | `Temporal.Duration`       | `string` (ISO 8601 duration), `Temporal.Duration`                                                                        |
| `t.toZonedDateTime()`  | `Temporal.ZonedDateTime`  | `string` (RFC 9557), `Temporal.ZonedDateTime`                                                                            |
| `t.toInstant()`        | `Temporal.Instant`        | `string` (RFC 9557), `number` (epoch ms), `bigint` (epoch ns), `Date`, `Temporal.ZonedDateTime`, `Temporal.Instant`      |
| `t.toPlainDateTime()`  | `Temporal.PlainDateTime`  | `string` (RFC 9557), `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`                                                  |
| `t.toPlainDate()`      | `Temporal.PlainDate`      | `string` (RFC 9557), `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, `Temporal.PlainDate`                            |
| `t.toPlainTime()`      | `Temporal.PlainTime`      | `string` (RFC 9557), `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, `Temporal.PlainTime`                            |
| `t.toPlainYearMonth()` | `Temporal.PlainYearMonth` | `string` (RFC 9557), `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, `Temporal.PlainDate`, `Temporal.PlainYearMonth` |
| `t.toPlainMonthDay()`  | `Temporal.PlainMonthDay`  | `string` (RFC 9557), `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, `Temporal.PlainDate`, `Temporal.PlainMonthDay`  |

---

## Validation actions

Comparison actions for the five `Temporal` value types (`ZonedDateTime`, `Instant`, `PlainDateTime`, `PlainDate`,
`PlainTime`). Each pairs the piped value against a `requirement` of the same `Temporal` type and adds an issue when the
comparison fails.

```ts
import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

const schema = v.pipe(
  t.plainDate(),
  t.temporalMinValue(Temporal.PlainDate.from('2024-01-01')),
  t.temporalMaxValue(Temporal.PlainDate.from('2024-12-31')),
);

v.parse(schema, Temporal.PlainDate.from('2024-06-01')); // OK
v.parse(schema, Temporal.PlainDate.from('2023-12-31')); // throws ValiError
```

| Action                               | Passes when...                                  |
| ------------------------------------ | ----------------------------------------------- |
| `t.temporalValue(requirement)`       | value equals `requirement`                      |
| `t.temporalNotValue(requirement)`    | value does not equal `requirement`              |
| `t.temporalGTValue(requirement)`     | value is greater than `requirement`             |
| `t.temporalLTValue(requirement)`     | value is less than `requirement`                |
| `t.temporalMinValue(requirement)`    | value is greater than or equal to `requirement` |
| `t.temporalMaxValue(requirement)`    | value is less than or equal to `requirement`    |
| `t.temporalValues(requirement[])`    | value equals any element of `requirement`       |
| `t.temporalNotValues(requirement[])` | value equals no element of `requirement`        |

Equality uses `Temporal`'s `compare()`, so it ignores the time zone and calendar. For example, two `ZonedDateTime` values
for the same instant in different time zones are equal.

A value whose type differs from the `requirement` always fails, except with `temporalNotValue` and `temporalNotValues`,
where it passes. To accept more than one `Temporal` type, put the check inside each `union` option:

```ts
const schema = v.union([
  v.pipe(t.plainDate(), t.temporalMinValue(Temporal.PlainDate.from('2024-01-01'))),
  v.pipe(t.instant(), t.temporalMinValue(Temporal.Instant.from('2024-01-01T00:00:00Z'))),
]);
```

---

## Clamp actions

Rewrite an already-typed `Temporal` value in place when it falls outside a bound, instead of raising an issue.
Unlike `temporalMinValue`/`temporalMaxValue`, these never fail validation - they silently clamp the value to
`requirement`. A value whose type differs from the `requirement` is left unchanged.

```ts
import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

const schema = v.pipe(
  t.plainDate(),
  t.temporalToMinValue(Temporal.PlainDate.from('2024-01-01')),
  t.temporalToMaxValue(Temporal.PlainDate.from('2024-12-31')),
);

v.parse(schema, Temporal.PlainDate.from('2023-06-01')); // -> 2024-01-01 (clamped up to the min)
v.parse(schema, Temporal.PlainDate.from('2025-06-01')); // -> 2024-12-31 (clamped down to the max)
```

| Action                              | Clamps when...                      |
| ----------------------------------- | ----------------------------------- |
| `t.temporalToMinValue(requirement)` | value is less than `requirement`    |
| `t.temporalToMaxValue(requirement)` | value is greater than `requirement` |

---

## References

- [Temporal proposal](https://tc39.es/proposal-temporal/docs/) - the `Temporal` API these utilities are built around
- [`temporal-polyfill`](https://www.npmjs.com/package/temporal-polyfill) - the recommended polyfill for runtimes without native `Temporal`
- [Valibot](https://valibot.dev/) - the schema library these schemas and actions extend
