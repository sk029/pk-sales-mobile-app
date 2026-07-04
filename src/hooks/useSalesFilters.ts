import { useCallback, useState } from 'react';
import type { SalesSort } from '@/api/endpoints';

export interface SalesFiltersState {
    brandIds: string[];
    category: string | null;
    cityId: number | null;
    branchId: number | null;
    search: string;
    sort: SalesSort;
    favoritedOnly: boolean;
    nearMe: boolean;
    latitude: number | null;
    longitude: number | null;
    radius: number;
}

export type AppliedSalesFilters = SalesFiltersState;

export const defaultSalesFilters: SalesFiltersState = {
    brandIds: [],
    category: null,
    cityId: null,
    branchId: null,
    search: '',
    sort: 'latest',
    favoritedOnly: false,
    nearMe: false,
    latitude: null,
    longitude: null,
    radius: 15,
};

export function countActiveFilters(filters: SalesFiltersState): number {
    let count = 0;

    count += filters.brandIds.length;

    if (filters.category) {
        count += 1;
    }

    if (filters.cityId) {
        count += 1;
    }

    if (filters.branchId) {
        count += 1;
    }

    if (filters.search.trim()) {
        count += 1;
    }

    if (filters.sort !== 'latest') {
        count += 1;
    }

    if (filters.favoritedOnly) {
        count += 1;
    }

    if (filters.nearMe) {
        count += 1;
    }

    return count;
}

export function isDefaultHomeFeed(filters: SalesFiltersState): boolean {
    return countActiveFilters(filters) === 0 && !filters.nearMe;
}

export function useSalesFilters() {
    const [applied, setApplied] = useState<SalesFiltersState>(defaultSalesFilters);
    const [draft, setDraft] = useState<SalesFiltersState>(defaultSalesFilters);
    const [sheetOpen, setSheetOpen] = useState(false);

    const openSheet = useCallback(() => {
        setDraft(applied);
        setSheetOpen(true);
    }, [applied]);

    const closeSheet = useCallback(() => {
        setSheetOpen(false);
    }, []);

    const updateDraft = useCallback((patch: Partial<SalesFiltersState>) => {
        setDraft((current) => {
            const next = { ...current, ...patch };

            if ('brandIds' in patch || 'cityId' in patch) {
                next.branchId = null;
            }

            if ('nearMe' in patch && patch.nearMe === false) {
                next.latitude = null;
                next.longitude = null;
            }

            return next;
        });
    }, []);

    const applyFilters = useCallback((nextFilters: SalesFiltersState) => {
        setApplied(nextFilters);
        setSheetOpen(false);
    }, []);

    const clearAll = useCallback(() => {
        setApplied(defaultSalesFilters);
        setDraft(defaultSalesFilters);
    }, []);

    const removeFilter = useCallback((key: keyof SalesFiltersState) => {
        setApplied((current) => {
            const next = { ...current };

            switch (key) {
                case 'category':
                    next.category = null;
                    break;
                case 'cityId':
                    next.cityId = null;
                    next.branchId = null;
                    break;
                case 'branchId':
                    next.branchId = null;
                    break;
                case 'search':
                    next.search = '';
                    break;
                case 'sort':
                    next.sort = 'latest';
                    break;
                case 'favoritedOnly':
                    next.favoritedOnly = false;
                    break;
                case 'nearMe':
                    next.nearMe = false;
                    next.latitude = null;
                    next.longitude = null;
                    break;
                default:
                    break;
            }

            return next;
        });
    }, []);

    const removeBrand = useCallback((brandId: string) => {
        setApplied((current) => ({
            ...current,
            brandIds: current.brandIds.filter((id) => id !== brandId),
            branchId: null,
        }));
    }, []);

    return {
        applied,
        draft,
        sheetOpen,
        activeCount: countActiveFilters(applied),
        openSheet,
        closeSheet,
        updateDraft,
        applyFilters,
        clearAll,
        removeFilter,
        removeBrand,
        setApplied,
    };
}
