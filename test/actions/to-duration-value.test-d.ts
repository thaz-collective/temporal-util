import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { InferInput, InferIssue, InferOutput } from 'valibot';

import type { ToDurationAction, ToDurationIssue } from '#src/actions/to-duration-value';
import { toDuration } from '#src/actions/to-duration-value';

describe('toDuration', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expectTypeOf(toDuration<string>()).toEqualTypeOf<ToDurationAction<string, undefined>>();
    });

    test('with string message', () => {
      expectTypeOf(toDuration<string, 'message'>('message')).toEqualTypeOf<ToDurationAction<string, 'message'>>();
    });

    test('with function message', () => {
      expectTypeOf(toDuration<string, () => string>(() => 'message')).toEqualTypeOf<
        ToDurationAction<string, () => string>
      >();
    });
  });

  describe('should infer correct types', () => {
    type Action = ToDurationAction<string, undefined>;

    test('of input', () => {
      expectTypeOf<InferInput<Action>>().toEqualTypeOf<string>();
    });

    test('of output', () => {
      expectTypeOf<InferOutput<Action>>().toEqualTypeOf<Temporal.Duration>();
    });

    test('of issue', () => {
      expectTypeOf<InferIssue<Action>>().toEqualTypeOf<ToDurationIssue<string>>();
    });
  });
});
