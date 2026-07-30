import { useEffect, useState } from 'react';

export interface CountdownParts {
    expired: boolean;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalMs: number;
}

export function getCountdownParts(endDate: string | null): CountdownParts {
    if (!endDate) {
        return {
            expired: false,
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
            totalMs: Number.POSITIVE_INFINITY,
        };
    }

    const totalMs = new Date(endDate).getTime() - Date.now();

    if (totalMs <= 0) {
        return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
    }

    return {
        expired: false,
        days: Math.floor(totalMs / 86_400_000),
        hours: Math.floor((totalMs % 86_400_000) / 3_600_000),
        minutes: Math.floor((totalMs % 3_600_000) / 60_000),
        seconds: Math.floor((totalMs % 60_000) / 1000),
        totalMs,
    };
}

/** Compact card label, e.g. "3d 4h left", "2h 15m left". */
export function formatCountdownShort(endDate: string | null): string {
    if (!endDate) {
        return 'Ongoing';
    }

    const parts = getCountdownParts(endDate);

    if (parts.expired) {
        return 'Ended';
    }

    if (parts.days >= 1) {
        return `${parts.days}d ${parts.hours}h left`;
    }

    if (parts.hours >= 1) {
        return `${parts.hours}h ${parts.minutes}m left`;
    }

    if (parts.minutes >= 1) {
        return `${parts.minutes}m left`;
    }

    return 'Ending now';
}

/** Live-updating countdown for cards and detail views. */
export function useCountdown(endDate: string | null, granularity: 'second' | 'minute' = 'minute'): CountdownParts {
    const [parts, setParts] = useState(() => getCountdownParts(endDate));

    useEffect(() => {
        setParts(getCountdownParts(endDate));

        if (!endDate) {
            return;
        }

        const intervalMs = granularity === 'second' ? 1000 : 30_000;
        const timer = setInterval(() => {
            setParts(getCountdownParts(endDate));
        }, intervalMs);

        return () => clearInterval(timer);
    }, [endDate, granularity]);

    return parts;
}
