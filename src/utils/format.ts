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

export function brandAccentColor(color: string | null | undefined, fallback = '#0f766e'): string {
    return color && /^#[0-9A-Fa-f]{6}$/.test(color) ? color : fallback;
}
