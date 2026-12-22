import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type Nodemailer from '../../src/nodemailer.js';

describe('nodemailer ethereal url normalization', () => {
    it('should strip trailing slashes from ETHEREAL_WEB in linear time', async () => {
        // a query string makes this a module instance of its own, so the account cache starts empty
        const specifier = '../../src/nodemailer.js?night-shift-s8786';
        const nodemailer = ((await import(specifier)) as { default: typeof Nodemailer }).default;

        const previous = process.env.ETHEREAL_WEB;
        // A long run of slashes that is not at the end of the value makes the old
        // /\/+$/ expression backtrack quadratically.
        process.env.ETHEREAL_WEB = '/'.repeat(200000) + 'x';
        try {
            const start = Date.now();
            const url = nodemailer.getTestMessageUrl({ response: '250 Accepted [STATUS=new MSGID=abc]' });
            const elapsed = Date.now() - start;
            assert.ok(elapsed < 1000, `took ${elapsed} ms`);
            assert.ok(typeof url === 'string' && url.endsWith('/message/abc'));
        } finally {
            if (previous === undefined) {
                delete process.env.ETHEREAL_WEB;
            } else {
                process.env.ETHEREAL_WEB = previous;
            }
        }
    });

    it('should still remove all trailing slashes from ETHEREAL_WEB', async () => {
        const specifier = '../../src/nodemailer.js?night-shift-s8786-slashes';
        const nodemailer = ((await import(specifier)) as { default: typeof Nodemailer }).default;

        const previous = process.env.ETHEREAL_WEB;
        process.env.ETHEREAL_WEB = 'https://web.example///';
        try {
            assert.strictEqual(nodemailer.getTestMessageUrl({ response: '250 Accepted [STATUS=new MSGID=abc]' }), 'https://web.example/message/abc');
        } finally {
            if (previous === undefined) {
                delete process.env.ETHEREAL_WEB;
            } else {
                process.env.ETHEREAL_WEB = previous;
            }
        }
    });
});
