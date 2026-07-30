import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { FilterButton } from '@/components/FilterButton';
import { NearbyMap, NearbyMapSkeleton } from '@/components/NearbyMap';
import { SaleCard } from '@/components/SaleCard';
import { SalesFilterModal } from '@/components/SalesFilterModal';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import {
    useBranchesQuery,
    useBrandsQuery,
    useCitiesQuery,
    useFilteredSalesQuery,
    useNearbyBranchesQuery,
} from '@/hooks/useApi';
import { useGeolocation } from '@/hooks/useGeolocation';
import { mergeEffectiveSalesFilters, useSalesFilters } from '@/hooks/useSalesFilters';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, TAB_BAR_INSET, type AppColors } from '@/theme';

type ViewMode = 'list' | 'map';

export default function NearbyScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const geo = useGeolocation(true);
    const [viewMode, setViewMode] = useState<ViewMode>('list');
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
            mergeEffectiveSalesFilters(
                applied,
                { page: 'nearby' },
                {
                    latitude: geo.latitude,
                    longitude: geo.longitude,
                },
            ),
        [applied, geo.latitude, geo.longitude],
    );

    const salesQuery = useFilteredSalesQuery(effectiveFilters);
    const brandsQuery = useBrandsQuery();
    const citiesQuery = useCitiesQuery();
    const filterBranchesQuery = useBranchesQuery(
        applied.brandIds,
        applied.cityId ?? undefined,
        Boolean(applied.brandIds.length || applied.cityId),
    );
    const nearbyBranchesQuery = useNearbyBranchesQuery(
        geo.latitude,
        geo.longitude,
        applied.radius,
        applied.brandIds,
        viewMode === 'map',
    );

    const emptyDescription =
        activeCount > 0
            ? 'No nearby deals match your filters. Try widening your search.'
            : 'Try increasing your search radius or check back later.';

    const hasLocation = geo.latitude !== null && geo.longitude !== null;

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <ScreenHeader
                    title="Near Me"
                    subtitle="Sales from brands with stores nearby"
                    action={
                        <View style={styles.headerActions}>
                            {hasLocation ? (
                                <View style={styles.viewToggle}>
                                    <Pressable
                                        style={[
                                            styles.viewToggleBtn,
                                            viewMode === 'list' && styles.viewToggleBtnActive,
                                        ]}
                                        onPress={() => setViewMode('list')}
                                    >
                                        <Text
                                            style={[
                                                styles.viewToggleText,
                                                viewMode === 'list' && styles.viewToggleTextActive,
                                            ]}
                                        >
                                            List
                                        </Text>
                                    </Pressable>
                                    <Pressable
                                        style={[
                                            styles.viewToggleBtn,
                                            viewMode === 'map' && styles.viewToggleBtnActive,
                                        ]}
                                        onPress={() => setViewMode('map')}
                                    >
                                        <Text
                                            style={[
                                                styles.viewToggleText,
                                                viewMode === 'map' && styles.viewToggleTextActive,
                                            ]}
                                        >
                                            Map
                                        </Text>
                                    </Pressable>
                                </View>
                            ) : null}
                            <FilterButton activeCount={activeCount} onPress={openSheet} />
                        </View>
                    }
                />

                <ActiveFilterChips
                    page="nearby"
                    filters={applied}
                    brands={brandsQuery.data ?? []}
                    cities={citiesQuery.data ?? []}
                    branches={filterBranchesQuery.data ?? []}
                    onRemove={removeFilter}
                    onRemoveBrand={removeBrand}
                    onClearAll={clearAll}
                />

                {geo.loading || (hasLocation && salesQuery.isLoading) ? <LoadingGrid /> : null}

                {geo.error ? (
                    <>
                        <EmptyState title="Location needed" description={geo.error} />
                        <Pressable style={styles.primaryButton} onPress={geo.requestLocation}>
                            <Text style={styles.primaryButtonText}>Enable location</Text>
                        </Pressable>
                    </>
                ) : null}

                {!geo.loading && !geo.error && !hasLocation ? (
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

                {hasLocation && viewMode === 'map' ? (
                    <View style={styles.mapSection}>
                        {nearbyBranchesQuery.isLoading ? (
                            <NearbyMapSkeleton />
                        ) : (
                            <NearbyMap
                                latitude={geo.latitude!}
                                longitude={geo.longitude!}
                                branches={nearbyBranchesQuery.data ?? []}
                                onBranchPress={(branch) => {
                                    if (branch.brand?.id) {
                                        router.push(`/brand/${branch.brand.id}`);
                                    }
                                }}
                            />
                        )}
                        <Text style={styles.mapHint}>Tap a pin to view that brand's active sales</Text>
                        {nearbyBranchesQuery.isError ? (
                            <ErrorState
                                message="Could not load nearby stores on the map."
                                onRetry={() => nearbyBranchesQuery.refetch()}
                            />
                        ) : null}
                    </View>
                ) : null}

                {hasLocation && salesQuery.isError ? (
                    <ErrorState
                        message="Could not load nearby sales."
                        onRetry={() => salesQuery.refetch()}
                    />
                ) : null}

                {hasLocation &&
                !salesQuery.isLoading &&
                !salesQuery.isError &&
                salesQuery.sales.length === 0 &&
                viewMode === 'list' ? (
                    <EmptyState title="No nearby deals" description={emptyDescription} />
                ) : null}

                {salesQuery.sales.length > 0 ? (
                    <Text style={styles.countLine}>
                        <Text style={styles.countStrong}>{salesQuery.sales.length}</Text>
                        {` sale${salesQuery.sales.length === 1 ? '' : 's'} near you, closest first`}
                    </Text>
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
                branches={filterBranchesQuery.data ?? []}
                onClose={closeSheet}
                onUpdate={updateDraft}
                onApply={applyFilters}
                onClear={clearAll}
            />
        </SafeAreaView>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        safe: {
            flex: 1,
            backgroundColor: colors.background,
        },
        content: {
            padding: spacing.xl,
            paddingBottom: TAB_BAR_INSET + spacing.xxl,
        },
        headerActions: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
        },
        viewToggle: {
            flexDirection: 'row',
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.md,
            padding: 2,
        },
        viewToggleBtn: {
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 6,
        },
        viewToggleBtnActive: {
            backgroundColor: colors.card2,
        },
        viewToggleText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.textMuted,
        },
        viewToggleTextActive: {
            color: colors.text,
        },
        mapSection: {
            marginBottom: spacing.lg,
            gap: spacing.md,
        },
        mapHint: {
            textAlign: 'center',
            fontSize: 12,
            color: colors.textMuted,
        },
        countLine: {
            marginBottom: spacing.md,
            fontSize: 14,
            color: colors.textMuted,
        },
        countStrong: {
            fontWeight: '700',
            color: colors.text,
        },
        primaryButton: {
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            paddingVertical: spacing.lg,
            alignItems: 'center',
            marginBottom: spacing.lg,
        },
        primaryButtonText: {
            color: colors.onPrimary,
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
}
