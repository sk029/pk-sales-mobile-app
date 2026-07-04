import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
    fetchBranches,
    fetchBrands,
    fetchCategories,
    fetchCities,
    fetchNearbySales,
    fetchSale,
    fetchSales,
} from '@/api/endpoints';
import type { SalesQuery } from '@/api/endpoints';
import type { AppliedSalesFilters } from '@/hooks/useSalesFilters';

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
        getNextPageParam: (lastPage) => {
            if (lastPage.meta.current_page < lastPage.meta.last_page) {
                return lastPage.meta.current_page + 1;
            }

            return undefined;
        },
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

export function useBrandsQuery() {
    return useQuery({
        queryKey: ['brands'],
        queryFn: fetchBrands,
    });
}

export function useCitiesQuery() {
    return useQuery({
        queryKey: ['cities'],
        queryFn: fetchCities,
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
        queryFn: fetchCategories,
    });
}

export function useEndingSoonHighlightsQuery(enabled = true) {
    return useQuery({
        queryKey: ['sales', 'highlights', 'ending_soon'],
        queryFn: () => fetchSales({ sort: 'ending_soon', per_page: 8 }),
        enabled,
        select: (response) => response.data,
    });
}

export function useFollowingHighlightsQuery(enabled = true) {
    return useQuery({
        queryKey: ['sales', 'highlights', 'following'],
        queryFn: () => fetchSales({ favorited_only: true, per_page: 8 }),
        enabled,
        select: (response) => response.data,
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
        getNextPageParam: (lastPage) => {
            if (lastPage.meta.current_page < lastPage.meta.last_page) {
                return lastPage.meta.current_page + 1;
            }

            return undefined;
        },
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
        getNextPageParam: (lastPage) => {
            if (lastPage.meta.current_page < lastPage.meta.last_page) {
                return lastPage.meta.current_page + 1;
            }

            return undefined;
        },
    });
}
