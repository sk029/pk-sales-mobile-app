import { useCallback, useState } from 'react';
import type { BrandsQuery, SalesSort } from '@/api/endpoints';
import type { Brand, City } from '@/api/types';

const VALID_SORTS: SalesSort[] = ['latest', 'ending_soon', 'discount', 'popular'];

export function getDefaultSort(page: SalesFiltersPage = 'home'): SalesSort {
    return page === 'home' ? 'popular' : 'latest';
}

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
    hasCardOffers: boolean;
    bankId: number | null;
    bankCardId: number | null;
    cardKind: 'credit' | 'debit' | null;
    followedCardsOnly: boolean;
    ownedCardsOnly: boolean;
}

export type SalesFiltersPage = 'home' | 'nearby' | 'brands' | 'brand-sales';

export interface UseSalesFiltersOptions {
    page?: SalesFiltersPage;
    lockedBrandId?: string;
}

export interface CountActiveFiltersOptions {
    excludeNearMe?: boolean;
    excludeBrandIds?: boolean;
    salesOnly?: boolean;
    page?: SalesFiltersPage;
}

export type AppliedSalesFilters = SalesFiltersState;

export function createDefaultSalesFilters(page: SalesFiltersPage = 'home'): SalesFiltersState {
    return {
        brandIds: [],
        category: null,
        cityId: null,
        branchId: null,
        search: '',
        sort: getDefaultSort(page),
        favoritedOnly: false,
        nearMe: false,
        latitude: null,
        longitude: null,
        radius: 15,
        hasCardOffers: false,
        bankId: null,
        bankCardId: null,
        cardKind: null,
        followedCardsOnly: false,
        ownedCardsOnly: false,
    };
}

export const defaultSalesFilters: SalesFiltersState = createDefaultSalesFilters('home');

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
    options: CountActiveFiltersOptions = {},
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

    if (!options.salesOnly && filters.sort !== getDefaultSort(options.page ?? 'home')) {
        count += 1;
    }

    if (filters.favoritedOnly) {
        count += 1;
    }

    if (!options.excludeNearMe && filters.nearMe) {
        count += 1;
    }

    if (filters.hasCardOffers) {
        count += 1;
    }

    if (filters.bankId) {
        count += 1;
    }

    if (filters.bankCardId) {
        count += 1;
    }

    if (filters.cardKind) {
        count += 1;
    }

    if (filters.ownedCardsOnly) {
        count += 1;
    }

    return count;
}

function countActiveFiltersForPage(filters: SalesFiltersState, page: SalesFiltersPage): number {
    switch (page) {
        case 'nearby':
            return countActiveFilters(filters, { excludeNearMe: true, page });
        case 'brand-sales':
            return countActiveFilters(filters, { excludeBrandIds: true, page });
        case 'brands':
            return countActiveFilters(filters, { salesOnly: true, page });
        default:
            return countActiveFilters(filters, { page });
    }
}

export function isDefaultHomeFeed(filters: SalesFiltersState): boolean {
    return countActiveFilters(filters, { page: 'home' }) === 0 && !filters.nearMe;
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

export function toBrandsCardQuery(filters: SalesFiltersState): BrandsQuery {
    return {
        has_card_offers: filters.hasCardOffers || undefined,
        bank_id: filters.bankId ?? undefined,
        bank_card_id: filters.bankCardId ?? undefined,
        card_kind: filters.cardKind ?? undefined,
        owned_cards_only: filters.ownedCardsOnly || undefined,
    };
}

export function hasActiveBrandCardFilters(filters: SalesFiltersState): boolean {
    return (
        filters.hasCardOffers ||
        filters.bankId !== null ||
        filters.bankCardId !== null ||
        filters.cardKind !== null ||
        filters.ownedCardsOnly
    );
}

export function useSalesFilters(options: UseSalesFiltersOptions = {}) {
    const page = options.page ?? 'home';
    const pageDefaults = createDefaultSalesFilters(page);
    const [applied, setApplied] = useState<SalesFiltersState>(pageDefaults);
    const [draft, setDraft] = useState<SalesFiltersState>(pageDefaults);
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

            if ('bankId' in patch) {
                next.bankCardId = null;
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
        const cleared = createDefaultSalesFilters(page);
        setApplied(cleared);
        setDraft(cleared);
        setSheetOpen(false);
    }, [page]);

    const removeFilter = useCallback(
        (key: keyof SalesFiltersState) => {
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
                        next.sort = getDefaultSort(page);
                        break;
                    case 'favoritedOnly':
                        next.favoritedOnly = false;
                        break;
                    case 'nearMe':
                        next.nearMe = false;
                        next.latitude = null;
                        next.longitude = null;
                        break;
                    case 'hasCardOffers':
                        next.hasCardOffers = false;
                        break;
                    case 'bankId':
                        next.bankId = null;
                        next.bankCardId = null;
                        break;
                    case 'bankCardId':
                        next.bankCardId = null;
                        break;
                    case 'cardKind':
                        next.cardKind = null;
                        break;
                    case 'ownedCardsOnly':
                        next.ownedCardsOnly = false;
                        break;
                    default:
                        break;
                }

                return next;
            });
        },
        [page],
    );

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
