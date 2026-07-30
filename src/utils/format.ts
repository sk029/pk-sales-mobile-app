export function daysUntil(dateString: string | null): number | null {
    if (!dateString) {
        return null;
    }

    const end = new Date(dateString);
    const now = new Date();
    const diff = end.getTime() - now.getTime();

    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function formatEndsIn(dateString: string | null): string {
    const days = daysUntil(dateString);

    if (days === null) {
        return 'Ongoing';
    }

    if (days === 0) {
        return 'Ends today';
    }

    if (days === 1) {
        return 'Ends tomorrow';
    }

    return `Ends in ${days} days`;
}

export function formatLocationLabel(scope: string, cityName?: string | null, area?: string | null): string {
    if (scope === 'nationwide') {
        return 'Nationwide';
    }

    if (scope === 'branch' && area) {
        return area;
    }

    if (cityName) {
        return cityName;
    }

    return scope;
}

export function brandAccentColor(color: string | null | undefined, fallback = '#8b5cf6'): string {
    return color && /^#[0-9A-Fa-f]{6}$/.test(color) ? color : fallback;
}

/** Same pairs as pk-sales PWA `brandGradient` fallbacks. */
const FALLBACK_GRADIENTS: [string, string][] = [
    ['#7a3b12', '#f59e0b'],
    ['#831843', '#f472b6'],
    ['#111827', '#6b7280'],
    ['#14532d', '#86efac'],
    ['#1e3a8a', '#60a5fa'],
    ['#4d7c0f', '#d9f99d'],
    ['#701a75', '#e879f9'],
    ['#7f1d1d', '#f87171'],
];

function hashString(value: string): number {
    let hash = 0;

    for (let i = 0; i < value.length; i += 1) {
        hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
    }

    return hash;
}

export interface BrandGradient {
    colors: string[];
    /** Stops matching PWA `… 65%, #8b5cf6` when theme colors exist. */
    locations?: number[];
}

/**
 * Diagonal brand gradient for sale placeholders — mirrors PWA `brandGradient()`.
 * Use with `expo-linear-gradient` at 135deg (`start` top-left → `end` bottom-right).
 */
export function brandGradient(
    brandKey: string,
    primaryColor?: string | null,
    secondaryColor?: string | null,
): BrandGradient {
    const primary = primaryColor && /^#[0-9A-Fa-f]{6}$/.test(primaryColor) ? primaryColor : null;
    const secondary = secondaryColor && /^#[0-9A-Fa-f]{6}$/.test(secondaryColor) ? secondaryColor : null;

    if (primary || secondary) {
        return {
            colors: [primary ?? secondary!, secondary ?? primary!, '#8b5cf6'],
            locations: [0, 0.65, 1],
        };
    }

    const [from, to] = FALLBACK_GRADIENTS[hashString(brandKey) % FALLBACK_GRADIENTS.length];

    return { colors: [from, to] };
}

/** First stop of the brand gradient — useful for logos / solid accents. */
export function brandPlaceholderColor(
    brandKey: string,
    primaryColor?: string | null,
    secondaryColor?: string | null,
): string {
    return brandGradient(brandKey, primaryColor, secondaryColor).colors[0];
}
