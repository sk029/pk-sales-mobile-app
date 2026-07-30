import { useMemo } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { BrandLogo } from '@/components/BrandLogo';
import { FavoriteButton } from '@/components/FavoriteButton';
import { FilterButton } from '@/components/FilterButton';
import { SaleCard } from '@/components/SaleCard';
import { SalesFilterModal } from '@/components/SalesFilterModal';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import {
    useBranchesQuery,
    useBrandsQuery,
    useCitiesQuery,
    useFilteredSalesQuery,
} from '@/hooks/useApi';
import { mergeEffectiveSalesFilters, useSalesFilters } from '@/hooks/useSalesFilters';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, type AppColors } from '@/theme';

const headerOptions = {
    headerBackTitle: 'Back' as const,
};

export default function BrandSalesScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const { id } = useLocalSearchParams<{ id: string }>();
    const brandId = id ?? '';
    const {
        applied,
        draft,
        sheetOpen,
        activeCount,
        openSheet,
        closeSheet,
        updateDraft,
        applyFilters,
        clearAll,
        removeFilter,
        removeBrand,
    } = useSalesFilters({ page: 'brand-sales', lockedBrandId: brandId });

    const brandsQuery = useBrandsQuery();
    const citiesQuery = useCitiesQuery();
    const effectiveFilters = useMemo(
        () => mergeEffectiveSalesFilters(applied, { page: 'brand-sales', lockedBrandId: brandId }),
        [applied, brandId],
    );
    const salesQuery = useFilteredSalesQuery(effectiveFilters);
    const branchesQuery = useBranchesQuery(
        brandId ? [brandId] : [],
        applied.cityId ?? undefined,
        Boolean(brandId || applied.cityId),
    );

    const brand = brandsQuery.data?.find((item) => item.id === brandId);

    if (brandsQuery.isLoading || (brand && salesQuery.isLoading && salesQuery.sales.length === 0)) {
        return (
            <>
                <Stack.Screen options={{ ...headerOptions, title: 'Brand' }} />
                <LoadingGrid />
            </>
        );
    }

    if (!brand) {
        return (
            <>
                <Stack.Screen options={{ ...headerOptions, title: 'Brand' }} />
                <ErrorState message="Brand could not be found." onRetry={() => brandsQuery.refetch()} />
            </>
        );
    }

    const emptyDescription =
        activeCount > 0
            ? 'No sales match your filters. Try adjusting or clearing them.'
            : 'This brand has no verified deals right now.';

    return (
        <>
            <Stack.Screen options={{ ...headerOptions, title: brand.name }} />
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.filterRow}>
                    <View style={styles.header}>
                        <BrandLogo brand={brand} size="sm" />
                        <View style={styles.headerText}>
                            <Text style={styles.brandName}>{brand.name}</Text>
                            <Text style={styles.brandMeta}>
                                {brand.category} · {brand.hq_city}
                            </Text>
                        </View>
                        <FavoriteButton
                            brandId={brand.id}
                            brandName={brand.name}
                            isFavorited={brand.is_favorited}
                            variant="pill"
                        />
                    </View>
                    <FilterButton activeCount={activeCount} onPress={openSheet} />
                </View>

                <ActiveFilterChips
                    page="brand-sales"
                    filters={applied}
                    brands={brandsQuery.data ?? []}
                    cities={citiesQuery.data ?? []}
                    branches={branchesQuery.data ?? []}
                    onRemove={removeFilter}
                    onRemoveBrand={removeBrand}
                    onClearAll={clearAll}
                />

                {salesQuery.isError ? (
                    <ErrorState
                        message="Could not load sales for this brand."
                        onRetry={() => salesQuery.refetch()}
                    />
                ) : null}

                {!salesQuery.isLoading && !salesQuery.isError && salesQuery.sales.length === 0 ? (
                    <EmptyState title="No active sales" description={emptyDescription} />
                ) : null}

                {salesQuery.sales.map((sale) => (
                    <SaleCard
                        key={sale.id}
                        sale={sale}
                        onPress={() => router.push(`/sale/${sale.id}`)}
                    />
                ))}

                {salesQuery.hasNextPage ? (
                    <Pressable
                        style={styles.loadMore}
                        onPress={() => salesQuery.fetchNextPage()}
                        disabled={salesQuery.isFetchingNextPage}
                    >
                        <Text style={styles.loadMoreText}>
                            {salesQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
                        </Text>
                    </Pressable>
                ) : null}
            </ScrollView>

            <SalesFilterModal
                visible={sheetOpen}
                draft={draft}
                page="brand-sales"
                brands={brandsQuery.data ?? []}
                cities={citiesQuery.data ?? []}
                branches={branchesQuery.data ?? []}
                onClose={closeSheet}
                onUpdate={updateDraft}
                onApply={applyFilters}
                onClear={clearAll}
            />
        </>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        content: {
            padding: spacing.xl,
            paddingBottom: spacing.xxl * 2,
        },
        filterRow: {
            gap: spacing.md,
            marginBottom: spacing.md,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.lg,
        },
        logoWrap: {
            width: 56,
            height: 56,
            borderRadius: radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
        },
        logo: {
            width: '100%',
            height: '100%',
        },
        logoFallback: {
            color: colors.white,
            fontWeight: '700',
        },
        headerText: {
            flex: 1,
            gap: spacing.xs,
        },
        brandName: {
            fontSize: 18,
            fontWeight: '700',
            color: colors.text,
        },
        brandMeta: {
            fontSize: 13,
            color: colors.textMuted,
        },
        loadMore: {
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.md,
            paddingVertical: spacing.lg,
            alignItems: 'center',
            marginTop: spacing.md,
        },
        loadMoreText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
    });
}
