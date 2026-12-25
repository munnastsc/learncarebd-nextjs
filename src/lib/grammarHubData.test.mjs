import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function extractStringLiterals(source, key) {
    const out = [];
    const singleRe = new RegExp(`${key}:\\s*'((?:\\\\'|[^'])*)'`, 'g');
    const doubleRe = new RegExp(`${key}:\\s*"((?:\\\\"|[^"])*)"`, 'g');
    for (const m of source.matchAll(singleRe)) out.push(m[1].replace(/\\'/g, "'"));
    for (const m of source.matchAll(doubleRe)) out.push(m[1].replace(/\\"/g, '"'));
    return out;
}

test('all grammar PDF sheets in grammarHubData exist in public/academy-labs/pdfs', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'grammarHubData.ts'), 'utf8');
    const hrefs = extractStringLiterals(src, 'href').filter((h) => h.startsWith('/academy-labs/pdfs/'));
    assert.ok(hrefs.length >= 7, `Expected at least 7 printable grammar PDFs, found ${hrefs.length}`);
    for (const href of hrefs) {
        const relPath = href.replace(/^\//, '');
        const full = path.join(ROOT, 'public', relPath);
        assert.ok(fs.existsSync(full), `Missing PDF file on disk: ${full}`);
    }
});

test('all 10 grammar courses slide counts sum to 85 lectures', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'grammarHubData.ts'), 'utf8');
    const counts = [...src.matchAll(/slidesCount:\s*(\d+)/g)].map((m) => Number(m[1]));
    assert.equal(counts.length, 10, 'Expected 10 flagship courses');
    const total = counts.reduce((a, b) => a + b, 0);
    assert.equal(total, 85, `Expected 85 total slides, got ${total}`);
});

test('all academy lab grammar HTML files exist on disk', () => {
    const labsSrc = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'academyLabsData.ts'), 'utf8');
    const hubSrc = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'grammarHubData.ts'), 'utf8');
    for (const m of hubSrc.matchAll(/file=([^&'"\s]+\.html)/g)) {
        const fname = decodeURIComponent(m[1]);
        const full = path.join(ROOT, 'public', 'academy-labs', fname);
        assert.ok(fs.existsSync(full), `Missing HTML lab referenced in grammarHubData: ${full}`);
    }
    const filenames = [...labsSrc.matchAll(/"filename":\s*"([^"]+\.html)"/g)].map((m) => m[1]);
    assert.ok(filenames.length >= 36, 'Expected at least 36 HTML labs');
    for (const fname of filenames) {
        const full = path.join(ROOT, 'public', 'academy-labs', fname);
        assert.ok(fs.existsSync(full), `Missing HTML lab in academyLabsData: ${full}`);
    }
});

test('grammar hub organizes all 4 progressive steps and 16 quick topics', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'grammarHubData.ts'), 'utf8');
    const stepMatches = [...src.matchAll(/step:\s*([1-4]),/g)].map((m) => Number(m[1]));
    for (const s of [1, 2, 3, 4]) {
        assert.ok(stepMatches.includes(s), `Expected Step ${s} in grammarHubData`);
    }
    const topicNos = [...src.matchAll(/no:\s*'(\d{2})'/g)].map((m) => m[1]);
    assert.equal(topicNos.length, 16, `Expected 16 quick directory topics, got ${topicNos.length}`);
});
