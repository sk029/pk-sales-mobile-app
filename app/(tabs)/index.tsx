import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { BrandStoryRail } from '@/components/BrandStoryRail';
import { CategoryGrid } from '@/components/CategoryGrid';
import { DealOfTheDayCard } from '@/components/DealOfTheDayCard';
import { FilterButton } from '@/components/FilterButton';
import { HomeHighlights } from '@/components/HomeHighlights';
import { HomeSearchBar } from '@/components/HomeSearchBar';
import { NotificationBell } from '@/components/NotificationBell';
import { SaleCard } from '@/components/SaleCard';
import { SalesFilterModal } from '@/components/SalesFilterModal';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import {
    useBranchesQuery,
    useBrandsQuery,
    useCategoriesQuery,
    useCitiesQuery,
    useDealOfTheDayQuery,
    useEndingSoonHighlightsQuery,
    useFilteredSalesQuery,
    useFollowingHighlightsQuery,
} from '@/hooks/useApi';
import { isDefaultHomeFeed, useSalesFilters } from '@/hooks/useSalesFilters';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, spacing, TAB_BAR_INSET, type AppColors } from '@/theme';

export default function HomeScreen() {
    const router = useRouter();
    const auth = useAuth();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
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
    } = useSalesFilters({ page: 'home' });

    const [searchInput, setSearchInput] = useState(applied.search);

    const handleClearAll = useCallback(() => {
        clearAll();
        setSearchInput('');
    }, [clearAll]);

    useEffect(() => {
        setSearchInput(applied.search);
    }, [applied.search]);

    useEffect(() => {
        const trimmed = searchInput.trim();

        if (trimmed === applied.search.trim()) {
            return;
        }

        const timer = setTimeout(() => {
            applyFilters({ ...applied, search: searchInput });
        }, 400);

        return () => clearTimeout(timer);
    }, [searchInput, applied, applyFilters]);

    const salesQuery = useFilteredSalesQuery(applied);
    const showHighlights = isDefaultHomeFeed(applied);
    const dealOfTheDayQuery = useDealOfTheDayQuery(showHighlights);
    const endingSoonQuery = useEndingSoonHighlightsQuery(showHighlights);
    const followingQuery = useFollowingHighlightsQuery(showHighlights && auth.isAuthenticated);
    const brandsQuery = useBrandsQuery();
    const citiesQuery = useCitiesQuery();
    const categoriesQuery = useCategoriesQuery();
    const branchesQuery = useBranchesQuery(
        applied.brandIds,
        applied.cityId ?? undefined,
        Boolean(applied.brandIds.length || applied.cityId),
    );

    const dealOfTheDay = dealOfTheDayQuery.data ?? null;
    const feedSales = dealOfTheDay
        ? salesQuery.sales.filter((sale) => sale.id !== dealOfTheDay.id)
        : salesQuery.sales;

    const emptyDescription = applied.favoritedOnly
        ? 'Follow brands to see their sales here.'
        : applied.nearMe
          ? 'No nearby deals match your filters. Try widening your search.'
          : activeCount > 0
            ? 'No sales match your filters. Try adjusting or clearing them.'
            : 'Check back soon for new verified deals.';

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.content}
                onScroll={({ nativeEvent }) => {
                    const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
                    const nearBottom =
                        layoutMeasurement.height + contentOffset.y >= contentSize.height - 200;

                    if (nearBottom && salesQuery.hasNextPage && !salesQuery.isFetchingNextPage) {
                        salesQuery.fetchNextPage();
                    }
                }}
                scrollEventThrottle={400}
            >
                <ScreenHeader
                    title="Today's Deals"
                    subtitle="Verified sales from top Pakistani brands"
                    action={
                        <View style={styles.headerActions}>
                            <NotificationBell />
                            <FilterButton activeCount={activeCount} onPress={openSheet} />
                        </View>
                    }
                />

                <HomeSearchBar value={searchInput} onChangeText={setSearchInput} />

                <ActiveFilterChips
                    filters={applied}
                    brands={brandsQuery.data ?? []}
                    cities={citiesQuery.data ?? []}
                    branches={branchesQuery.data ?? []}
                    onRemove={removeFilter}
                    onRemoveBrand={removeBrand}
                    onClearAll={handleClearAll}
                />

                {(brandsQuery.data?.length ?? 0) > 0 ? (
                    <BrandStoryRail
                        brands={brandsQuery.data ?? []}
                        onBrandPress={(brandId) => router.push(`/brand/${brandId}`)}
                    />
                ) : null}

                {showHighlights && dealOfTheDay ? (
                    <DealOfTheDayCard
                        sale={dealOfTheDay}
                        onPress={() => router.push(`/sale/${dealOfTheDay.id}`)}
                    />
                ) : null}

                {showHighlights && (categoriesQuery.data?.length ?? 0) > 0 ? (
                    <CategoryGrid
                        categories={categoriesQuery.data ?? []}
                        selected={applied.category}
                        onSelect={(category) => applyFilters({ ...applied, category })}
                    />
                ) : null}

                {showHighlights ? (
                    <HomeHighlights
                        endingSoon={endingSoonQuery.data ?? []}
                        following={followingQuery.data ?? []}
                        showFollowing={auth.isAuthenticated}
                        isLoading={endingSoonQuery.isLoading || followingQuery.isLoading}
                    />
                ) : null}

                {salesQuery.isLoading ? <LoadingGrid /> : null}

                {salesQuery.isError ? (
                    <ErrorState
                        message={
                            salesQuery.error instanceof Error
                                ? salesQuery.error.message
                                : 'Could not load sales right now.'
                        }
                        onRetry={() => salesQuery.refetch()}
                    />
                ) : null}

                {!salesQuery.isLoading && !salesQuery.isError && feedSales.length === 0 ? (
                    <EmptyState title="No active sales" description={emptyDescription} />
                ) : null}

                {feedSales.length > 0 ? (
                    <Text style={styles.feedTitle}>
                        {showHighlights ? '✨ For you' : 'Results'}
                    </Text>
                ) : null}

                {feedSales.map((sale) => (
                    <SaleCard
                        key={sale.id}
                        sale={sale}
                        showDistance={applied.nearMe}
                        onPress={() => router.push(`/sale/${sale.id}`)}
                    />
                ))}

                {salesQuery.isFetchingNextPage ? <LoadingGrid /> : null}
            </ScrollView>

            <SalesFilterModal
                visible={sheetOpen}
                draft={draft}
                page="home"
                brands={brandsQuery.data ?? []}
                cities={citiesQuery.data ?? []}
                branches={branchesQuery.data ?? []}
                onClose={closeSheet}
                onUpdate={updateDraft}
                onApply={applyFilters}
                onClear={handleClearAll}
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
        feedTitle: {
            fontSize: 17,
            fontWeight: '700',
            color: colors.text,
            marginBottom: spacing.sm,
            fontFamily: fonts.headingBold,
        },
    });
}
