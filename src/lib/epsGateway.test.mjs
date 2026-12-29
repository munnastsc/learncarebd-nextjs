import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
    buildEpsInitPayload,
    generateEpsHash,
    generateMerchantTransactionId,
    getEpsConfig,
    isEpsSuccessStatus,
} from './epsGateway.ts';

test('generateEpsHash matches standard HMAC-SHA512 Base64 digest over UTF-8 key and payload', () => {
    const key = 'sample-hash-key-123';
    const val = 'student@learncarebd.com';
    const expected = crypto
        .createHmac('sha512', Buffer.from(key, 'utf8'))
        .update(val, 'utf8')
        .digest('base64');

    assert.equal(generateEpsHash(val, key), expected);
    assert.ok(expected.length > 40);
});

test('generateMerchantTransactionId produces unique alphanumeric IDs >= 14 chars', () => {
    const a = generateMerchantTransactionId();
    const b = generateMerchantTransactionId();
    assert.ok(a.startsWith('LC'));
    assert.ok(a.length >= 16);
    assert.notEqual(a, b);
});

test('buildEpsInitPayload constructs valid EPS V5 initialization payload for web', () => {
    const cfg = {
        apiBase: 'https://pgapi.eps.com.bd',
        userName: 'merchant@learncarebd.com',
        password: 'secret',
        hashKey: 'hash',
        merchantId: 'm-123',
        storeId: 's-456',
    };
    const payload = buildEpsInitPayload(cfg, {
        merchantTransactionId: 'LC17985000000001234',
        customerOrderId: 'ORD-123',
        amount: 299,
        successUrl: 'https://learncarebd.com/api/payment/eps/callback?status=success',
        failUrl: 'https://learncarebd.com/api/payment/eps/callback?status=fail',
        cancelUrl: 'https://learncarebd.com/api/payment/eps/callback?status=cancel',
        customerName: 'Faisal Hossain',
        customerEmail: 'faisal@example.com',
        customerPhone: '01714740430',
        productName: 'American Pronunciation Practice Mastery',
        productCategory: 'Digital Course',
    });

    assert.equal(payload.merchantId, 'm-123');
    assert.equal(payload.storeId, 's-456');
    assert.equal(payload.transactionTypeId, 1);
    assert.equal(payload.totalAmount, 299);
    assert.equal(payload.ProductList.length, 1);
    assert.equal(payload.ProductList[0].ProductPrice, '299');
});

test('isEpsSuccessStatus detects Success case-insensitively', () => {
    assert.equal(isEpsSuccessStatus('Success'), true);
    assert.equal(isEpsSuccessStatus('success'), true);
    assert.equal(isEpsSuccessStatus('Failed'), false);
    assert.equal(isEpsSuccessStatus('Pending'), false);
});

test('getEpsConfig strips trailing /v1 from EPS_API_BASE to prevent double /v1 path', () => {
    const prev = { ...process.env };
    try {
        process.env.EPS_USERNAME = 'u@example.com';
        process.env.EPS_PASSWORD = 'p';
        process.env.EPS_HASH_KEY = 'k';
        process.env.EPS_MERCHANT_ID = 'm';
        process.env.EPS_STORE_ID = 's';
        process.env.EPS_API_BASE = 'https://pgapi.eps.com.bd/v1/';
        const cfg = getEpsConfig();
        assert.equal(cfg?.apiBase, 'https://pgapi.eps.com.bd');
    } finally {
        process.env = prev;
    }
});
