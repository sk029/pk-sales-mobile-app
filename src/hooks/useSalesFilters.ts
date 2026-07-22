import { useCallback, useState } from 'react';
import type { SalesSort } from '@/api/endpoints';
import type { Brand, City } from '@/api/types';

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

export type SalesFiltersPage = 'home' | 'nearby' | 'brands' | 'brand-sales';

export interface UseSalesFiltersOptions {
    page?: SalesFiltersPage;
    lockedBrandId?: string;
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

export function mergeEffectiveSalesFilters(
    filters: SalesFiltersState,
    options: UseSalesFiltersOptions = {},
    location?: { latitude: number | null; longitude: number | null },
): SalesFiltersState {
    const page = options.page ?? 'home';
    let next = { ...filters };

    if (page === 'brand-sales' && options.lockedBrandId) {
        next = { ...next, brandIds: [options.lockedBrandId] };
    }

    if (page === 'nearby') {
        next = {
            ...next,
            nearMe: true,
            latitude: location?.latitude ?? next.latitude,
            longitude: location?.longitude ?? next.longitude,
        };
    }

    return next;
}

export function countActiveFilters(
    filters: SalesFiltersState,
    options: {
        excludeNearMe?: boolean;
        excludeBrandIds?: boolean;
        salesOnly?: boolean;
    } = {},
): number {
    let count = 0;

    if (!options.excludeBrandIds) {
        count += filters.brandIds.length;
    }

    if (filters.category) {
        count += 1;
    }

    if (filters.cityId) {
        count += 1;
    }

    if (!options.salesOnly && filters.branchId) {
        count += 1;
    }

    if (filters.search.trim()) {
        count += 1;
    }

    if (!options.salesOnly && filters.sort !== 'latest') {
        count += 1;
    }

    if (filters.favoritedOnly) {
        count += 1;
    }

    if (!options.excludeNearMe && filters.nearMe) {
        count += 1;
    }

    return count;
}

function countActiveFiltersForPage(filters: SalesFiltersState, page: SalesFiltersPage): number {
    switch (page) {
        case 'nearby':
            return countActiveFilters(filters, { excludeNearMe: true });
        case 'brand-sales':
            return countActiveFilters(filters, { excludeBrandIds: true });
        case 'brands':
            return countActiveFilters(filters, { salesOnly: true });
        default:
            return countActiveFilters(filters);
    }
}

export function isDefaultHomeFeed(filters: SalesFiltersState): boolean {
    return countActiveFilters(filters) === 0 && !filters.nearMe;
}

export function filterBrandsList(brands: Brand[], filters: SalesFiltersState, cities: City[]): Brand[] {
    let list = brands;

    if (filters.favoritedOnly) {
        list = list.filter((brand) => brand.is_favorited);
    }

    if (filters.category) {
        list = list.filter((brand) => brand.category === filters.category);
    }

    if (filters.brandIds.length > 0) {
        list = list.filter((brand) => filters.brandIds.includes(brand.id));
    }

    if (filters.cityId) {
        const city = cities.find((item) => item.id === filters.cityId);

        if (city) {
            const cityName = city.name.toLowerCase();
            list = list.filter((brand) => brand.hq_city.toLowerCase() === cityName);
        }
    }

    if (filters.search.trim()) {
        const needle = filters.search.trim().toLowerCase();
        list = list.filter(
            (brand) =>
                brand.name.toLowerCase().includes(needle) ||
                brand.category.toLowerCase().includes(needle),
        );
    }

    return list;
}

export function useSalesFilters(options: UseSalesFiltersOptions = {}) {
    const page = options.page ?? 'home';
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

    const applyFilters = useCallback(
        (nextFilters: SalesFiltersState) => {
            const persisted =
                page === 'nearby'
                    ? { ...nextFilters, nearMe: false, latitude: null, longitude: null }
                    : page === 'brand-sales'
                      ? { ...nextFilters, brandIds: [] }
                      : nextFilters;

            setApplied(persisted);
            setSheetOpen(false);
        },
        [page],
    );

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
        activeCount: countActiveFiltersForPage(applied, page),
        page,
        openSheet,
        closeSheet,
        updateDraft,
        applyFilters,
        clearAll,
        removeFilter,
        removeBrand,
    };
}
