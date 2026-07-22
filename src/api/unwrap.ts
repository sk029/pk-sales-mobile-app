import { ApiError } from './client';
import type { PaginatedResponse } from './types';

export function unwrapList<T>(payload: unknown, label: string): T[] {
    if (Array.isArray(payload)) {
        return payload;
    }

    if (
        payload !== null &&
        typeof payload === 'object' &&
        'data' in payload &&
        Array.isArray((payload as { data: unknown }).data)
    ) {
        return (payload as { data: T[] }).data;
    }

    throw new ApiError(
        `Invalid ${label} response. Check EXPO_PUBLIC_API_URL points at your Laravel /api/v1 base.`,
        0,
        payload,
    );
}

export function unwrapItem<T>(payload: unknown, label: string): T {
    if (
        payload !== null &&
        typeof payload === 'object' &&
        'data' in payload &&
        (payload as { data: T }).data !== undefined
    ) {
        return (payload as { data: T }).data;
    }

    throw new ApiError(
        `Invalid ${label} response. Check EXPO_PUBLIC_API_URL points at your Laravel /api/v1 base.`,
        0,
        payload,
    );
}

export function unwrapPaginated<T>(payload: unknown, label: string): PaginatedResponse<T> {
    if (
        payload !== null &&
        typeof payload === 'object' &&
        'data' in payload &&
        'meta' in payload &&
        Array.isArray((payload as PaginatedResponse<T>).data) &&
        typeof (payload as PaginatedResponse<T>).meta?.current_page === 'number'
    ) {
        return payload as PaginatedResponse<T>;
    }

    throw new ApiError(
        `Invalid ${label} response. Check EXPO_PUBLIC_API_URL points at your Laravel /api/v1 base.`,
        0,
        payload,
    );
}
