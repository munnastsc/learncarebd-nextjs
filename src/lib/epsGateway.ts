import crypto from 'crypto';

export interface EpsConfig {
    apiBase: string;
    userName: string;
    password: string;
    hashKey: string;
    merchantId: string;
    storeId: string;
}

export function getEpsConfig(): EpsConfig | null {
    const userName = process.env.EPS_USERNAME?.trim() || '';
    const password = process.env.EPS_PASSWORD?.trim() || '';
    const hashKey = process.env.EPS_HASH_KEY?.trim() || '';
    const merchantId = process.env.EPS_MERCHANT_ID?.trim() || '';
    const storeId = process.env.EPS_STORE_ID?.trim() || '';

    if (!userName || !password || !hashKey || !merchantId || !storeId) {
        return null;
    }

    const defaultBase =
        process.env.EPS_SANDBOX === 'true'
            ? 'https://sandboxpgapi.eps.com.bd'
            : 'https://pgapi.eps.com.bd';
    const apiBase = (process.env.EPS_API_BASE?.trim() || defaultBase)
        .replace(/\/+$/, '')
        .replace(/\/v1$/i, '');

    return { apiBase, userName, password, hashKey, merchantId, storeId };
}

export function isEpsConfigured(): boolean {
    return getEpsConfig() !== null;
}

/**
 * Generates Base64 HMAC-SHA512 signature per EPS Merchant API Integration Guide V5:
 * Step 1: UTF-8 encode hashKey
 * Step 2: HMAC-SHA512 over UTF-8 value
 * Step 3: Base64 digest
 */
export function generateEpsHash(value: string, hashKey: string): string {
    return crypto
        .createHmac('sha512', Buffer.from(hashKey, 'utf8'))
        .update(value, 'utf8')
        .digest('base64');
}

export function generateMerchantTransactionId(): string {
    const ts = Date.now().toString();
    const rand = Math.floor(1000 + Math.random() * 9000).toString();
    return `LC${ts}${rand}`;
}

export interface EpsInitInput {
    merchantTransactionId: string;
    customerOrderId: string;
    amount: number;
    successUrl: string;
    failUrl: string;
    cancelUrl: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress?: string;
    productName: string;
    productCategory?: string;
    ipAddress?: string;
}

export function buildEpsInitPayload(cfg: EpsConfig, input: EpsInitInput) {
    const cleanPhone = input.customerPhone.replace(/[^0-9+]/g, '').slice(0, 18) || '01700000000';
    const cleanAddr = (input.customerAddress || 'Dhaka, Bangladesh').trim().slice(0, 180);
    const totalAmount = Number(Number(input.amount).toFixed(2));

    return {
        merchantId: cfg.merchantId,
        storeId: cfg.storeId,
        CustomerOrderId: input.customerOrderId,
        merchantTransactionId: input.merchantTransactionId,
        transactionTypeId: 1, // 1 = Web per EPS Integration Guide V5
        financialEntityId: 0,
        transitionStatusId: 0,
        totalAmount,
        ipAddress: input.ipAddress || '127.0.0.1',
        version: '1',
        successUrl: input.successUrl,
        failUrl: input.failUrl,
        cancelUrl: input.cancelUrl,
        customerName: input.customerName.trim() || 'LearnCare Student',
        customerEmail: input.customerEmail.trim(),
        customerAddress: cleanAddr,
        customerAddress2: cleanAddr,
        customerCity: 'Dhaka',
        customerState: 'Dhaka',
        customerPostcode: '1200',
        customerCountry: 'BD',
        customerPhone: cleanPhone,
        shipmentName: input.customerName.trim() || 'LearnCare Student',
        shipmentAddress: cleanAddr,
        shipmentAddress2: cleanAddr,
        shipmentCity: 'Dhaka',
        shipmentState: 'Dhaka',
        shipmentPostcode: '1200',
        shipmentCountry: 'BD',
        valueA: input.productCategory || 'course',
        valueB: input.customerEmail.trim(),
        valueC: input.merchantTransactionId,
        valueD: 'learncarebd.com',
        shippingMethod: 'NO',
        noOfItem: '1',
        productName: input.productName.slice(0, 120),
        productProfile: 'education',
        productCategory: input.productCategory || 'Online Course',
        ProductList: [
            {
                ProductName: input.productName.slice(0, 120),
                NoOfItem: '1',
                ProductProfile: 'education',
                ProductCategory: input.productCategory || 'Online Course',
                ProductPrice: String(totalAmount),
            },
        ],
    };
}

let cachedToken: { token: string; expiresAtMs: number; base: string } | null = null;

export async function getEpsToken(cfg: EpsConfig): Promise<string> {
    const now = Date.now();
    if (cachedToken && cachedToken.base === cfg.apiBase && cachedToken.expiresAtMs - 60_000 > now) {
        return cachedToken.token;
    }

    const xHash = generateEpsHash(cfg.userName, cfg.hashKey);
    const res = await fetch(`${cfg.apiBase}/v1/Auth/GetToken`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-hash': xHash,
        },
        body: JSON.stringify({
            userName: cfg.userName,
            password: cfg.password,
        }),
        signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.token) {
        throw new Error(data?.errorMessage || `EPS GetToken failed (${res.status})`);
    }

    const parsedExp = data.expireDate ? Date.parse(data.expireDate) : NaN;
    cachedToken = {
        token: data.token,
        expiresAtMs: Number.isFinite(parsedExp) ? parsedExp : now + 20 * 60_000,
        base: cfg.apiBase,
    };
    return data.token;
}

export async function initializeEpsPayment(
    cfg: EpsConfig,
    input: EpsInitInput
): Promise<{ transactionId: string; redirectUrl: string }> {
    const token = await getEpsToken(cfg);
    const xHash = generateEpsHash(input.merchantTransactionId, cfg.hashKey);
    const payload = buildEpsInitPayload(cfg, input);

    const res = await fetch(`${cfg.apiBase}/v1/EPSEngine/InitializeEPS`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'x-hash': xHash,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
    });

    const data = await res.json().catch(() => ({}));
    const redirectUrl = data?.RedirectURL || data?.redirectURL || '';
    const transactionId = data?.TransactionId || data?.transactionId || '';

    if (!res.ok || !redirectUrl) {
        throw new Error(data?.ErrorMessage || data?.errorMessage || `EPS Initialize failed (${res.status})`);
    }

    return { transactionId, redirectUrl };
}

export interface EpsVerifyResult {
    ok: boolean;
    status: string;
    totalAmount: number;
    epsTransactionId: string;
    financialEntity: string;
    raw: Record<string, any>;
}

export function isEpsSuccessStatus(status: string | undefined | null): boolean {
    return String(status || '').trim().toLowerCase() === 'success';
}

export async function verifyEpsTransaction(
    cfg: EpsConfig,
    merchantTransactionId: string,
    epsTransactionId?: string | null
): Promise<EpsVerifyResult> {
    const token = await getEpsToken(cfg);
    const xHash = generateEpsHash(merchantTransactionId, cfg.hashKey);

    const qs = new URLSearchParams({ merchantTransactionId });
    if (epsTransactionId) qs.set('EPSTransactionId', epsTransactionId);

    const res = await fetch(`${cfg.apiBase}/v1/EPSEngine/CheckMerchantTransactionStatus?${qs.toString()}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
            'x-hash': xHash,
        },
        signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => ({}));
    const statusStr = String(data?.Status || data?.status || '');
    const totalAmount = Number(data?.TotalAmount || data?.totalAmount || 0);

    return {
        ok: res.ok && isEpsSuccessStatus(statusStr),
        status: statusStr,
        totalAmount,
        epsTransactionId: String(data?.EpsTransactionId || data?.epsTransactionId || epsTransactionId || ''),
        financialEntity: String(data?.FinancialEntity || data?.financialEntity || 'EPS'),
        raw: data,
    };
}
