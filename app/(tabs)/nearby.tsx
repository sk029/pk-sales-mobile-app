import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { FilterButton } from '@/components/FilterButton';
import { SaleCard } from '@/components/SaleCard';
import { SalesFilterModal } from '@/components/SalesFilterModal';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import {
    useBranchesQuery,
    useBrandsQuery,
    useCitiesQuery,
    useFilteredSalesQuery,
} from '@/hooks/useApi';
import { useGeolocation } from '@/hooks/useGeolocation';
import { mergeEffectiveSalesFilters, useSalesFilters } from '@/hooks/useSalesFilters';
import { colors, radius, spacing } from '@/theme';

export default function NearbyScreen() {
    const router = useRouter();
    const geo = useGeolocation(true);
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
    } = useSalesFilters({ page: 'nearby' });

    const effectiveFilters = useMemo(
        () =>
            mergeEffectiveSalesFilters(applied, { page: 'nearby' }, {
                latitude: geo.latitude,
                longitude: geo.longitude,
            }),
        [applied, geo.latitude, geo.longitude],
    );

    const salesQuery = useFilteredSalesQuery(effectiveFilters);
    const brandsQuery = useBrandsQuery();
    const citiesQuery = useCitiesQuery();
    const branchesQuery = useBranchesQuery(
        applied.brandIds,
        applied.cityId ?? undefined,
        Boolean(applied.brandIds.length || applied.cityId),
    );

    const emptyDescription =
        activeCount > 0
            ? 'No nearby deals match your filters. Try widening your search.'
            : 'Try increasing your search radius or check back later.';

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <ScreenHeader
                    title="Near Me"
                    subtitle="Sales from brands with stores nearby"
                    action={<FilterButton activeCount={activeCount} onPress={openSheet} />}
                />

                <ActiveFilterChips
                    page="nearby"
                    filters={applied}
                    brands={brandsQuery.data ?? []}
                    cities={citiesQuery.data ?? []}
                    branches={branchesQuery.data ?? []}
                    onRemove={removeFilter}
                    onRemoveBrand={removeBrand}
                    onClearAll={clearAll}
                />

                {geo.loading || (geo.latitude !== null && salesQuery.isLoading) ? <LoadingGrid /> : null}

                {geo.error ? (
                    <>
                        <EmptyState title="Location needed" description={geo.error} />
                        <Pressable style={styles.primaryButton} onPress={geo.requestLocation}>
                            <Text style={styles.primaryButtonText}>Enable location</Text>
                        </Pressable>
                    </>
                ) : null}

                {!geo.loading && !geo.error && geo.latitude === null ? (
                    <>
                        <EmptyState
                            title="Find deals nearby"
                            description="Allow location access to see sales from brands with stores close to you."
                        />
                        <Pressable style={styles.primaryButton} onPress={geo.requestLocation}>
                            <Text style={styles.primaryButtonText}>Use my location</Text>
                        </Pressable>
                    </>
                ) : null}

                {geo.latitude !== null && salesQuery.isError ? (
                    <ErrorState
                        message="Could not load nearby sales."
                        onRetry={() => salesQuery.refetch()}
                    />
                ) : null}

                {geo.latitude !== null &&
                !salesQuery.isLoading &&
                !salesQuery.isError &&
                salesQuery.sales.length === 0 ? (
                    <EmptyState title="No nearby deals" description={emptyDescription} />
                ) : null}

                {salesQuery.sales.map((sale) => (
                    <SaleCard
                        key={sale.id}
                        sale={sale}
                        showDistance
                        onPress={() => router.push(`/sale/${sale.id}`)}
                    />
                ))}

                {salesQuery.hasNextPage ? (
                    <Pressable
                        style={styles.secondaryButton}
                        onPress={() => salesQuery.fetchNextPage()}
                        disabled={salesQuery.isFetchingNextPage}
                    >
                        <Text style={styles.secondaryButtonText}>
                            {salesQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
                        </Text>
                    </Pressable>
                ) : null}
            </ScrollView>

            <SalesFilterModal
                visible={sheetOpen}
                draft={draft}
                page="nearby"
                brands={brandsQuery.data ?? []}
                cities={citiesQuery.data ?? []}
                branches={branchesQuery.data ?? []}
                onClose={closeSheet}
                onUpdate={updateDraft}
                onApply={applyFilters}
                onClear={clearAll}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: spacing.xl,
        paddingBottom: spacing.xxl * 2,
    },
    primaryButton: {
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '700',
    },
    secondaryButton: {
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
        marginTop: spacing.md,
    },
    secondaryButtonText: {
        color: colors.text,
        fontSize: 14,
        fontWeight: '600',
    },
});
