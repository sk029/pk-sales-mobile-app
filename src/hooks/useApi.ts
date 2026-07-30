import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
    fetchBankCards,
    fetchBanks,
    fetchBranches,
    fetchBrands,
    fetchCardFollows,
    fetchCardOffer,
    fetchCardOffers,
    fetchCategories,
    fetchCities,
    fetchDealOfTheDay,
    fetchNearbyBranches,
    fetchNearbySales,
    fetchSale,
    fetchSales,
    fetchUnreadNotificationCount,
} from '@/api/endpoints';
import type { SalesQuery } from '@/api/endpoints';
import type { AppliedSalesFilters } from '@/hooks/useSalesFilters';
import type { CardFiltersState } from '@/hooks/useCardFilters';
import { toCardOffersQuery } from '@/hooks/useCardFilters';
import type { BrandsQuery } from '@/api/endpoints';
import type { PaginatedResponse } from '@/api/types';
import type { Sale } from '@/api/types';

function getNextPage(lastPage: PaginatedResponse<unknown> | undefined): number | undefined {
    const current = lastPage?.meta?.current_page;
    const last = lastPage?.meta?.last_page;

    if (current !== undefined && last !== undefined && current < last) {
        return current + 1;
    }

    return undefined;
}

function getNextSalesPage(lastPage: PaginatedResponse<Sale> | undefined): number | undefined {
    return getNextPage(lastPage);
}

function toApiQuery(filters: AppliedSalesFilters): Omit<SalesQuery, 'page' | 'latitude' | 'longitude' | 'radius'> {
    return {
        brand_ids: filters.brandIds.length ? filters.brandIds : undefined,
        city_id: filters.cityId ?? undefined,
        branch_id: filters.branchId ?? undefined,
        category: filters.category ?? undefined,
        search: filters.search ?? undefined,
        sort: filters.sort,
        favorited_only: filters.favoritedOnly || undefined,
    };
}

export function useFilteredSalesQuery(filters: AppliedSalesFilters) {
    const isNearMe = filters.nearMe && filters.latitude !== null && filters.longitude !== null;
    const apiQuery = toApiQuery(filters);

    const salesQuery = useInfiniteQuery({
        queryKey: [
            'sales',
            isNearMe ? 'nearby' : 'filtered',
            apiQuery,
            isNearMe ? filters.latitude : null,
            isNearMe ? filters.longitude : null,
            isNearMe ? filters.radius : null,
        ],
        queryFn: ({ pageParam }) => {
            if (isNearMe) {
                return fetchNearbySales(filters.latitude!, filters.longitude!, filters.radius, {
                    ...apiQuery,
                    page: pageParam,
                    per_page: 15,
                });
            }

            return fetchSales({
                ...apiQuery,
                page: pageParam,
                per_page: 15,
            });
        },
        initialPageParam: 1,
        enabled: !isNearMe || (filters.latitude !== null && filters.longitude !== null),
        getNextPageParam: (lastPage) => getNextSalesPage(lastPage),
    });

    const sales = salesQuery.data?.pages.flatMap((page) => page.data) ?? [];

    return {
        mode: isNearMe ? ('nearby' as const) : ('paginated' as const),
        sales,
        isLoading: salesQuery.isLoading,
        isError: salesQuery.isError,
        error: salesQuery.error,
        refetch: salesQuery.refetch,
        hasNextPage: salesQuery.hasNextPage,
        isFetchingNextPage: salesQuery.isFetchingNextPage,
        fetchNextPage: salesQuery.fetchNextPage,
    };
}

export function useSaleQuery(id: number) {
    return useQuery({
        queryKey: ['sale', id],
        queryFn: () => fetchSale(id),
        enabled: Number.isFinite(id) && id > 0,
    });
}

export function useBrandsQuery(query: BrandsQuery = {}) {
    return useQuery({
        queryKey: ['brands', query],
        queryFn: () => fetchBrands(query),
    });
}

export function useBanksQuery() {
    return useQuery({
        queryKey: ['banks'],
        queryFn: fetchBanks,
    });
}

export function useBankCardsQuery(bankId?: number, cardKind?: 'credit' | 'debit') {
    return useQuery({
        queryKey: ['bank-cards', bankId ?? null, cardKind ?? null],
        queryFn: () => fetchBankCards(bankId, cardKind),
    });
}

export function useCardOffersQuery(filters: CardFiltersState & { view?: 'all' | 'my' | 'following' }) {
    const { view = 'all', ...filterState } = filters;
    const query = toCardOffersQuery(filterState);

    if (view === 'my') {
        query.owned_only = true;
    } else if (view === 'following') {
        query.followed_only = true;
    }

    return useInfiniteQuery({
        queryKey: ['card-offers', query, view],
        queryFn: ({ pageParam }) =>
            fetchCardOffers({
                ...query,
                page: pageParam,
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => getNextPage(lastPage),
    });
}

export function useCardOfferQuery(id: number) {
    return useQuery({
        queryKey: ['card-offer', id],
        queryFn: () => fetchCardOffer(id),
        enabled: Number.isFinite(id) && id > 0,
    });
}

export function useMyCardsQuery(enabled = true) {
    return useQuery({
        queryKey: ['my-cards'],
        queryFn: () => fetchCardFollows({ owned: true, perPage: 50 }),
        enabled,
        select: (response) => response.data,
    });
}

export function useWatchlistCardsQuery(enabled = true) {
    return useQuery({
        queryKey: ['watchlist-cards'],
        queryFn: () => fetchCardFollows({ owned: false, perPage: 50 }),
        enabled,
        select: (response) => response.data,
    });
}

export function useBrandCardOffersQuery(brandId?: string) {
    return useQuery({
        queryKey: ['card-offers', 'brand', brandId],
        queryFn: () => fetchCardOffers({ brand_id: brandId, per_page: 20 }),
        enabled: Boolean(brandId),
        select: (response) => response.data,
    });
}

export function useCitiesQuery() {
    return useQuery({
        queryKey: ['cities'],
        queryFn: () => fetchCities(),
    });
}

export function useBranchesQuery(brandIds: string[] = [], cityId?: number, enabled = true) {
    return useQuery({
        queryKey: ['branches', brandIds, cityId ?? null],
        queryFn: () => fetchBranches(brandIds, cityId),
        enabled: enabled && (brandIds.length > 0 || Boolean(cityId)),
    });
}

export function useCategoriesQuery() {
    return useQuery({
        queryKey: ['categories'],
        queryFn: () => fetchCategories(),
    });
}

export function useDealOfTheDayQuery(enabled = true) {
    return useQuery({
        queryKey: ['sales', 'deal-of-the-day'],
        queryFn: fetchDealOfTheDay,
        enabled,
    });
}

export function useEndingSoonHighlightsQuery(enabled = true) {
    return useQuery({
        queryKey: ['sales', 'highlights', 'ending_soon'],
        queryFn: () => fetchSales({ sort: 'ending_soon', per_page: 8 }),
        enabled,
        select: (response) => response.data ?? [],
    });
}

export function useFollowingHighlightsQuery(enabled = true) {
    return useQuery({
        queryKey: ['sales', 'highlights', 'following'],
        queryFn: () => fetchSales({ favorited_only: true, per_page: 8 }),
        enabled,
        select: (response) => response.data ?? [],
    });
}

export function useNearbySalesQuery(
    latitude: number | null,
    longitude: number | null,
    radius = 15,
) {
    return useInfiniteQuery({
        queryKey: ['nearby-sales', latitude, longitude, radius],
        queryFn: ({ pageParam }) =>
            fetchNearbySales(latitude!, longitude!, radius, {
                page: pageParam,
                per_page: 15,
            }),
        initialPageParam: 1,
        enabled: latitude !== null && longitude !== null,
        getNextPageParam: (lastPage) => getNextSalesPage(lastPage),
    });
}

export function useNearbyBranchesQuery(
    latitude: number | null,
    longitude: number | null,
    radius = 15,
    brandIds: string[] = [],
    enabled = true,
) {
    return useQuery({
        queryKey: ['nearby-branches', latitude, longitude, radius, brandIds],
        queryFn: () => fetchNearbyBranches(latitude!, longitude!, radius, brandIds),
        enabled: enabled && latitude !== null && longitude !== null,
    });
}

export function useUnreadNotificationCountQuery(enabled = true) {
    return useQuery({
        queryKey: ['notifications', 'unread-count'],
        queryFn: fetchUnreadNotificationCount,
        enabled,
        select: (response) => response.unread_count,
        refetchInterval: enabled ? 60_000 : false,
    });
}

export function useRelatedSalesQuery(category: string, excludeId: number) {
    return useQuery({
        queryKey: ['sales', 'related', category, excludeId],
        queryFn: () => fetchSales({ category, per_page: 8 }),
        select: (response) => response.data.filter((sale) => sale.id !== excludeId).slice(0, 6),
        enabled: Boolean(category),
    });
}

export function useBrandSalesQuery(brandId: string) {
    return useInfiniteQuery({
        queryKey: ['sales', 'brand', brandId],
        queryFn: ({ pageParam }) =>
            fetchSales({
                brand_id: brandId,
                page: pageParam,
                per_page: 15,
            }),
        initialPageParam: 1,
        enabled: Boolean(brandId),
        getNextPageParam: (lastPage) => getNextSalesPage(lastPage),
    });
}
