import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { foldLines } from '../../src/mime-funcs/index.js';

describe('foldLines regular expression performance', () => {
    it('does not backtrack super-linearly on a long whitespace run', () => {
        const n = 200000;
        const input = ' '.repeat(n) + 'x ';
        const lineLength = input.length;
        const start = Date.now();
        const result = foldLines(input, lineLength);
        const elapsed = Date.now() - start;
        assert.equal(typeof result, 'string');
        assert.ok(elapsed < 1000, `foldLines took ${elapsed} ms`);
    });
});
