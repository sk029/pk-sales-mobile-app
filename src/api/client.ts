import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'pk_sales_token';
const REQUEST_TIMEOUT_MS = 15_000;

let cachedToken: string | null | undefined;
let loggedApiBase = false;

function getApiBaseUrl(): string {
    return process.env.EXPO_PUBLIC_API_URL ?? 'http://127.0.0.1:8000/api/v1';
}

function logApiBaseOnce(): void {
    if (__DEV__ && !loggedApiBase) {
        loggedApiBase = true;
        const base = getApiBaseUrl();
        console.log(`[API] Base URL: ${base}`);

        if (/127\.0\.0\.1|localhost/i.test(base)) {
            console.warn(
                '[API] Using localhost — this only works on simulators/emulators. ' +
                    'On a physical phone, set EXPO_PUBLIC_API_URL to your PC LAN IP in .env ' +
                    '(e.g. http://192.168.1.10/pk-sales/public/api/v1), then restart Expo with --clear.',
            );
        }
    }
}

export async function getAuthToken(): Promise<string | null> {
    if (cachedToken !== undefined) {
        return cachedToken;
    }

    cachedToken = await SecureStore.getItemAsync(TOKEN_KEY);

    return cachedToken;
}

export async function setAuthToken(token: string | null): Promise<void> {
    cachedToken = token;

    if (token === null) {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
    } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
}

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly payload?: unknown,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
    auth = false,
): Promise<T> {
    logApiBaseOnce();

    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');

    if (!(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
    }

    const token = await getAuthToken();

    if (token && (auth || (!path.includes('/login') && !path.includes('/register')))) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;

    try {
        response = await fetch(`${getApiBaseUrl()}${path}`, {
            ...options,
            headers,
            signal: controller.signal,
        });
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new ApiError(
                `Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s. ` +
                    'On a physical device, use your PC LAN IP in EXPO_PUBLIC_API_URL (not 127.0.0.1).',
                0,
            );
        }

        throw new ApiError(
            `Network request failed for ${getApiBaseUrl()}${path}. ` +
                'Check that the API is reachable from your phone (same Wi‑Fi, firewall, correct URL).',
            0,
            error,
        );
    } finally {
        clearTimeout(timeout);
    }

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
        const message =
            typeof payload === 'object' &&
            payload !== null &&
            'message' in payload &&
            typeof payload.message === 'string'
                ? payload.message
                : 'Request failed.';

        throw new ApiError(message, response.status, payload);
    }

    return payload as T;
}
