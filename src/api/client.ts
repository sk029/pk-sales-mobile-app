import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'pk_sales_token';
const REQUEST_TIMEOUT_MS = 15_000;

let cachedToken: string | null | undefined;
let tokenLoadPromise: Promise<string | null> | null = null;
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

        if (/:8081\b/.test(base)) {
            console.warn(
                '[API] EXPO_PUBLIC_API_URL uses port 8081 (Expo Metro). ' +
                    'Point it at Laravel instead, e.g. http://YOUR_LAN_IP/pk-sales/public/api/v1',
            );
        }

        if (/^http:\/\/192\.168\.|^http:\/\/10\.|^http:\/\/172\.(1[6-9]|2\d|3[01])\./.test(base)) {
            console.log(
                '[API] Using LAN IP. If requests stay pending on a physical phone, open the same URL in ' +
                    'Safari/Chrome on the phone — if that also hangs, allow Apache (port 80) in Windows Firewall.',
            );
        }
    }
}

export async function getAuthToken(): Promise<string | null> {
    if (cachedToken !== undefined) {
        return cachedToken;
    }

    if (!tokenLoadPromise) {
        tokenLoadPromise = SecureStore.getItemAsync(TOKEN_KEY)
            .then((token) => {
                cachedToken = token ?? null;

                return cachedToken;
            })
            .catch((error) => {
                if (__DEV__) {
                    console.warn('[API] SecureStore read failed; continuing without auth token.', error);
                }

                cachedToken = null;

                return null;
            })
            .finally(() => {
                tokenLoadPromise = null;
            });
    }

    return tokenLoadPromise;
}

/** Call once on app start so parallel API requests do not all hit SecureStore at once. */
export function preloadAuthToken(): Promise<string | null> {
    return getAuthToken();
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

    const method = (options.method ?? 'GET').toUpperCase();
    const url = `${getApiBaseUrl()}${path}`;
    const startedAt = Date.now();

    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');

    if (options.body !== undefined && options.body !== null && !(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
    }

    const token = await getAuthToken();

    if (token && (auth || (!path.includes('/login') && !path.includes('/register')))) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    if (__DEV__) {
        console.log(`[API] → ${method} ${url}`);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;

    try {
        response = await fetch(url, {
            ...options,
            headers,
            signal: controller.signal,
        });
    } catch (error) {
        const elapsed = Date.now() - startedAt;

        if (__DEV__) {
            console.warn(`[API] ✗ ${method} ${url} (${elapsed}ms)`, error);
        }

        if (error instanceof Error && error.name === 'AbortError') {
            throw new ApiError(
                `Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s (${url}). ` +
                    'On a physical phone: open this URL in Safari — if it also hangs, allow WAMP/Apache (port 80) ' +
                    'in Windows Firewall, or use `php artisan serve --host=0.0.0.0` on port 8000.',
                0,
            );
        }

        throw new ApiError(
            `Network request failed for ${url}. ` +
                'Check same Wi‑Fi, Windows Firewall (port 80 for WAMP), and EXPO_PUBLIC_API_URL.',
            0,
            error,
        );
    } finally {
        clearTimeout(timeout);
    }

    if (__DEV__) {
        console.log(`[API] ← ${response.status} ${method} ${url} (${Date.now() - startedAt}ms)`);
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

    if (payload === null || payload === undefined) {
        throw new ApiError(
            `Empty or non-JSON response from ${getApiBaseUrl()}${path}. ` +
                'Verify EXPO_PUBLIC_API_URL and that the Laravel API is reachable.',
            response.status,
        );
    }

    return payload as T;
}
