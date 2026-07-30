import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Brand } from '@/api/types';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { BrandLogo } from '@/components/BrandLogo';
import { FavoriteButton } from '@/components/FavoriteButton';
import { FilterButton } from '@/components/FilterButton';
import { SalesFilterModal } from '@/components/SalesFilterModal';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import { useBrandsQuery, useCitiesQuery } from '@/hooks/useApi';
import { filterBrandsList, useSalesFilters } from '@/hooks/useSalesFilters';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, radius, spacing, TAB_BAR_INSET, type AppColors } from '@/theme';

export default function BrandsScreen() {
    const router = useRouter();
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
    } = useSalesFilters({ page: 'brands' });

    const brandsQuery = useBrandsQuery();
    const citiesQuery = useCitiesQuery();

    const filteredBrands = useMemo(
        () => filterBrandsList(brandsQuery.data ?? [], applied, citiesQuery.data ?? []),
        [applied, brandsQuery.data, citiesQuery.data],
    );

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <ScreenHeader
                    title="Brands"
                    subtitle="Follow brands to get sale alerts"
                    action={<FilterButton activeCount={activeCount} onPress={openSheet} />}
                />

                <ActiveFilterChips
                    page="brands"
                    filters={applied}
                    brands={brandsQuery.data ?? []}
                    cities={citiesQuery.data ?? []}
                    branches={[]}
                    onRemove={removeFilter}
                    onRemoveBrand={removeBrand}
                    onClearAll={clearAll}
                />

                {brandsQuery.isLoading ? <LoadingGrid /> : null}

                {brandsQuery.isError ? (
                    <ErrorState
                        message="Could not load brands."
                        onRetry={() => brandsQuery.refetch()}
                    />
                ) : null}

                {!brandsQuery.isLoading && !brandsQuery.isError && (brandsQuery.data?.length ?? 0) === 0 ? (
                    <EmptyState title="No brands yet" description="Brands will appear here once added." />
                ) : null}

                {!brandsQuery.isLoading &&
                !brandsQuery.isError &&
                (brandsQuery.data?.length ?? 0) > 0 &&
                filteredBrands.length === 0 ? (
                    <EmptyState
                        title="No matching brands"
                        description={
                            activeCount > 0
                                ? 'No brands match your filters. Try adjusting or clearing them.'
                                : 'Try a different name or category.'
                        }
                    />
                ) : null}

                <View style={styles.grid}>
                    {filteredBrands.map((brand) => (
                        <BrandTile
                            key={brand.id}
                            brand={brand}
                            onPress={() => router.push(`/brand/${brand.id}`)}
                        />
                    ))}
                </View>
            </ScrollView>

            <SalesFilterModal
                visible={sheetOpen}
                draft={draft}
                page="brands"
                brands={brandsQuery.data ?? []}
                cities={citiesQuery.data ?? []}
                branches={[]}
                onClose={closeSheet}
                onUpdate={updateDraft}
                onApply={applyFilters}
                onClear={clearAll}
            />
        </SafeAreaView>
    );
}

function BrandTile({ brand, onPress }: { brand: Brand; onPress: () => void }) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const hasBadges = Boolean(brand.live_sales_count || brand.has_card_offers);

    return (
        <View style={styles.tile}>
            <View style={styles.favoriteWrap}>
                <FavoriteButton
                    brandId={brand.id}
                    brandName={brand.name}
                    isFavorited={brand.is_favorited}
                    surface="card"
                />
            </View>
            <Pressable onPress={onPress}>
                <View style={styles.logoArea}>
                    <BrandLogo brand={brand} size="brandGrid" />
                </View>
                <View style={styles.tileBody}>
                    <Text style={styles.brandName} numberOfLines={1}>
                        {brand.name}
                    </Text>
                    {hasBadges ? (
                        <View style={styles.badgeRow}>
                            {brand.live_sales_count ? (
                                <View style={styles.liveBadge}>
                                    <Text style={styles.liveBadgeText}>
                                        🔥 {brand.live_sales_count} live
                                    </Text>
                                </View>
                            ) : null}
                            {brand.has_card_offers ? (
                                <View style={styles.cardBadge}>
                                    <Text style={styles.cardBadgeText}>
                                        {brand.top_card_discount_percent
                                            ? `Card up to ${brand.top_card_discount_percent}%`
                                            : 'Card offer'}
                                    </Text>
                                </View>
                            ) : null}
                        </View>
                    ) : null}
                </View>
            </Pressable>
        </View>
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
        grid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            rowGap: spacing.md,
        },
        tile: {
            width: '48%',
            backgroundColor: colors.card,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            overflow: 'hidden',
            position: 'relative',
        },
        favoriteWrap: {
            position: 'absolute',
            top: spacing.sm,
            right: spacing.sm,
            zIndex: 1,
        },
        logoArea: {
            aspectRatio: 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.card2,
            paddingTop: spacing.sm,
            paddingHorizontal: spacing.md,
            overflow: 'hidden',
        },
        tileBody: {
            paddingHorizontal: spacing.md,
            paddingBottom: spacing.md,
            paddingTop: spacing.sm,
            alignItems: 'center',
            gap: 6,
        },
        brandName: {
            fontSize: 12,
            fontWeight: '500',
            color: colors.textMuted,
            textAlign: 'center',
            fontFamily: fonts.sansMedium,
        },
        badgeRow: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 4,
        },
        liveBadge: {
            borderRadius: radius.full,
            backgroundColor: 'rgba(255, 77, 141, 0.15)',
            paddingHorizontal: 8,
            paddingVertical: 2,
        },
        liveBadgeText: {
            fontSize: 10,
            fontWeight: '700',
            color: colors.pink,
            fontFamily: fonts.sansBold,
        },
        cardBadge: {
            borderRadius: radius.full,
            backgroundColor: 'rgba(255, 77, 141, 0.15)',
            paddingHorizontal: 8,
            paddingVertical: 2,
        },
        cardBadgeText: {
            fontSize: 10,
            fontWeight: '700',
            color: colors.limeTxt,
            fontFamily: fonts.sansBold,
        },
    });
}
