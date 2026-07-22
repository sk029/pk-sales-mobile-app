import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { FilterButton } from '@/components/FilterButton';
import { HomeHighlights } from '@/components/HomeHighlights';
import { SaleCard } from '@/components/SaleCard';
import { SalesFilterModal } from '@/components/SalesFilterModal';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import {
    useBranchesQuery,
    useBrandsQuery,
    useCitiesQuery,
    useEndingSoonHighlightsQuery,
    useFilteredSalesQuery,
    useFollowingHighlightsQuery,
} from '@/hooks/useApi';
import { isDefaultHomeFeed, useSalesFilters } from '@/hooks/useSalesFilters';
import { colors, spacing } from '@/theme';

export default function HomeScreen() {
    const router = useRouter();
    const auth = useAuth();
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
    } = useSalesFilters();

    const salesQuery = useFilteredSalesQuery(applied);
    const showHighlights = isDefaultHomeFeed(applied);
    const endingSoonQuery = useEndingSoonHighlightsQuery(showHighlights);
    const followingQuery = useFollowingHighlightsQuery(showHighlights && auth.isAuthenticated);
    const brandsQuery = useBrandsQuery();
    const citiesQuery = useCitiesQuery();
    const branchesQuery = useBranchesQuery(
        applied.brandIds,
        applied.cityId ?? undefined,
        Boolean(applied.brandIds.length || applied.cityId),
    );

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
                    action={<FilterButton activeCount={activeCount} onPress={openSheet} />}
                />

                <ActiveFilterChips
                    filters={applied}
                    brands={brandsQuery.data ?? []}
                    cities={citiesQuery.data ?? []}
                    branches={branchesQuery.data ?? []}
                    onRemove={removeFilter}
                    onRemoveBrand={removeBrand}
                    onClearAll={clearAll}
                />

                {showHighlights ? (
                    <HomeHighlights
                        endingSoon={endingSoonQuery.data ?? []}
                        following={followingQuery.data ?? []}
                        showFollowing={auth.isAuthenticated}
                    />
                ) : null}

                {salesQuery.isLoading ? <LoadingGrid /> : null}

                {salesQuery.isError ? (
                    <ErrorState
                        message={
                            salesQuery.error instanceof Error
                                ? salesQuery.error.message
                                : 'Could not load sales.'
                        }
                        onRetry={() => salesQuery.refetch()}
                    />
                ) : null}

                {!salesQuery.isLoading && !salesQuery.isError && salesQuery.sales.length === 0 ? (
                    <EmptyState title="No deals found" description={emptyDescription} />
                ) : null}

                {salesQuery.sales.map((sale) => (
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
});
