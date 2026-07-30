/** Derive web origin from EXPO_PUBLIC_API_URL (strip `/api/v1`). */
export function getWebBaseUrl(): string {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';

    if (!apiUrl) {
        return '';
    }

    return apiUrl.replace(/\/api\/v1\/?$/, '');
}

function getApiOrigin(): URL | null {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';

    if (!apiUrl) {
        return null;
    }

    try {
        return new URL(apiUrl);
    } catch {
        return null;
    }
}

/** Rewrite localhost/127.0.0.1 hosts to match the device-reachable API host. */
function rewriteLocalhostUrl(url: string): string {
    const apiOrigin = getApiOrigin();

    if (!apiOrigin) {
        return url;
    }

    try {
        const parsed = new URL(url);
        const isLocalHost =
            parsed.hostname === 'localhost' ||
            parsed.hostname === '127.0.0.1' ||
            parsed.hostname === '10.0.2.2';

        if (!isLocalHost) {
            return url;
        }

        parsed.hostname = apiOrigin.hostname;
        parsed.protocol = apiOrigin.protocol;

        if (apiOrigin.port) {
            parsed.port = apiOrigin.port;
        } else {
            parsed.port = '';
        }

        return parsed.href;
    } catch {
        return url;
    }
}

export function resolveMediaUrl(url: string | null | undefined): string | null {
    if (!url) {
        return null;
    }

    const trimmed = url.trim();

    if (!trimmed) {
        return null;
    }

    if (trimmed.startsWith('//')) {
        const apiOrigin = getApiOrigin();

        if (!apiOrigin) {
            return `https:${trimmed}`;
        }

        return rewriteLocalhostUrl(`${apiOrigin.protocol}${trimmed}`);
    }

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        return rewriteLocalhostUrl(trimmed);
    }

    const base = getWebBaseUrl();

    if (!base) {
        return trimmed;
    }

    const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;

    return `${base}${path}`;
}
