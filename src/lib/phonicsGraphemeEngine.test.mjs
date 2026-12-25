import test from 'node:test';
import assert from 'node:assert/strict';
import {
    decomposeWordToPhonemes,
    parseInteractiveWordChips,
    isWordGridTable,
} from './phonicsGraphemeEngine.ts';

test('decomposeWordToPhonemes breaks CVC, Magic-E, Blends, and Digraph words into British sound steps', () => {
    const cat = decomposeWordToPhonemes('cat');
    assert.deepEqual(cat.map((s) => `${s.folder}/${s.soundKey}`), ['sounds/k', 'sounds/a', 'sounds/t']);

    const mate = decomposeWordToPhonemes('mate');
    assert.deepEqual(mate.map((s) => `${s.folder}/${s.soundKey}`), ['sounds/m', 'sounds/ai', 'sounds/t']);

    const club = decomposeWordToPhonemes('Club');
    assert.deepEqual(club.map((s) => `${s.folder}/${s.soundKey}`), ['blends/cl', 'sounds/u', 'sounds/b']);

    const shed = decomposeWordToPhonemes('shed');
    assert.deepEqual(shed.map((s) => `${s.folder}/${s.soundKey}`), ['sounds/sh', 'sounds/e', 'sounds/d']);

    const rain = decomposeWordToPhonemes('rain');
    assert.deepEqual(rain.map((s) => `${s.folder}/${s.soundKey}`), ['sounds/r', 'sounds/ai', 'sounds/n']);

    const thisWord = decomposeWordToPhonemes('this');
    assert.deepEqual(thisWord.map((s) => `${s.folder}/${s.soundKey}`), ['sounds/th_hard', 'sounds/i', 'sounds/s']);
});

test('parseInteractiveWordChips parses single word cells and comma-separated example lists cleanly', () => {
    const cap = parseInteractiveWordChips('Cap (খ্যাপ) (টুপি)');
    assert.equal(cap.length, 1);
    assert.equal(cap[0].word, 'Cap');
    assert.equal(cap[0].banglaPron, 'খ্যাপ');
    assert.equal(cap[0].meaningBn, 'টুপি');
    assert.equal(cap[0].phonemes.length, 3);

    const list = parseInteractiveWordChips('City (সিটি - শহর), Cycle (সাইকেল - চক্র)');
    assert.equal(list.length, 2);
    assert.equal(list[0].word, 'City');
    assert.equal(list[0].banglaPron, 'সিটি');
    assert.equal(list[0].meaningBn, 'শহর');
    assert.equal(list[1].word, 'Cycle');
});

test('isWordGridTable identifies word-grid tables vs explanatory rule tables', () => {
    assert.equal(
        isWordGridTable([
            ['Cap (খ্যাপ) (টুপি)', 'Map (ম্যাপ) (মানচিত্র)', 'Tap (ট্যাপ) (কল)', 'Gap (গ্যাপ) (ফাঁক)'],
            ['Bag (ব্যাগ) (থলে)', 'Tag (ট্যাগ) (লেবেল)', 'Rag (র‍্যাগ) (ন্যাকড়া)', 'Wag (ওয়্যাগ) (নাড়ানো)'],
        ]),
        true
    );

    assert.equal(
        isWordGridTable([
            ['Short Sound', 'উচ্চারণ', "Magic 'E'", 'উচ্চারণ'],
            ['Mat (মাদুর)', 'ম্যাট', 'Mate (সঙ্গী)', 'মেইট'],
        ]),
        false
    );

    assert.equal(
        isWordGridTable([
            ['C + V + C', 'বাংলা ব্রেকডাউন', 'Word', 'উচ্চারণ'],
            ['c + a + t', 'খ + অ্যা + ট', 'Cat (বিড়াল)', 'খ্যাট'],
            ['b + a + t', 'ব + অ্যা + ট', 'Bat (ব্যাট)', 'ব্যাট'],
        ]),
        false
    );

    assert.equal(
        isWordGridTable([
            ['Word (উচ্চারণ)', 'Word (উচ্চারণ)', 'Word (উচ্চারণ)', 'Word (উচ্চারণ)'],
            ['Mat (ম্যাট)', 'Mate (মেইট)', 'Hat (হ্যাট)', 'Hate (হেইট)'],
        ]),
        true
    );
});
