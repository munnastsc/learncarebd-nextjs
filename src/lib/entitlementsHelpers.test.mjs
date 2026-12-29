import test from 'node:test';
import assert from 'node:assert/strict';
import { expandProductAccess, inferBookDigitalPack, PRODUCT_CATALOG } from './productCatalog.ts';
import { getSubscriptionDurationDays } from './phonicsBooksMeta.ts';

test('expandProductAccess unlocks bundled digital packs properly for each plan', () => {
    const phonicsOnly = expandProductAccess(['phonics']);
    assert.equal(phonicsOnly.has('phonics'), true);
    assert.equal(phonicsOnly.has('spoken'), false);

    const spokenUser = expandProductAccess(['spoken']);
    assert.equal(spokenUser.has('spoken'), true);
    assert.equal(spokenUser.has('grammar_pro'), true);
    assert.equal(spokenUser.has('oxford_3000'), true);
    assert.equal(spokenUser.has('ielts_spoken'), false);

    const ieltsCombo = expandProductAccess(['ielts_spoken']);
    assert.equal(ieltsCombo.has('phonics'), true);
    assert.equal(ieltsCombo.has('oxford_3000'), true);
    assert.equal(ieltsCombo.has('grammar_pro'), true);
    assert.equal(ieltsCombo.has('ipa_phonetics'), true);
});

test('inferBookDigitalPack matches Phonics and Oxford 3000 printed books accurately', () => {
    assert.equal(inferBookDigitalPack('phonics-4-books'), 'phonics');
    assert.equal(inferBookDigitalPack('LearnCare 4-Book Illustrated Phonics Combo'), 'phonics');
    assert.equal(inferBookDigitalPack('how-to-read-english'), 'how_to_read');
    assert.equal(inferBookDigitalPack('How to Read English (Reading & Pronunciation)'), 'how_to_read');
    assert.equal(inferBookDigitalPack('3000-words'), 'oxford_3000');
    assert.equal(inferBookDigitalPack('শিখতেই হবে ৩০০০ শব্দ'), 'oxford_3000');
    assert.equal(inferBookDigitalPack('ipa-phonetics-master'), 'ipa_phonetics');
    assert.equal(inferBookDigitalPack('IPA 44 Sounds & British Phonetics Master'), 'ipa_phonetics');
    assert.equal(inferBookDigitalPack('unrelated-guide'), null);
});

test('PRODUCT_CATALOG and durations assign Lifetime to digital books and 30 days to monthly plans', () => {
    assert.equal(getSubscriptionDurationDays('phonics'), 3650);
    assert.equal(getSubscriptionDurationDays('how_to_read'), 3650);
    assert.equal(getSubscriptionDurationDays('oxford_3000'), 3650);
    assert.equal(getSubscriptionDurationDays('reading_pronunciation'), 3650);
    assert.equal(getSubscriptionDurationDays('ipa_phonetics'), 3650);
    assert.equal(getSubscriptionDurationDays('american_pronunciation'), 3650);
    assert.equal(getSubscriptionDurationDays('spoken'), 30);
    assert.ok(PRODUCT_CATALOG.phonics.price === 199);
    assert.ok(PRODUCT_CATALOG.how_to_read.price === 149);
    assert.ok(PRODUCT_CATALOG.oxford_3000.price === 149);
    assert.ok(PRODUCT_CATALOG.ipa_phonetics.price === 199);
    assert.ok(PRODUCT_CATALOG.american_pronunciation.price === 299);
});
