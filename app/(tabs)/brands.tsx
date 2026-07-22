import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Brand } from '@/api/types';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { FavoriteButton } from '@/components/FavoriteButton';
import { FilterButton } from '@/components/FilterButton';
import { SalesFilterModal } from '@/components/SalesFilterModal';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import { useBrandsQuery, useCitiesQuery } from '@/hooks/useApi';
import { brandAccentColor } from '@/utils/format';
import { filterBrandsList, useSalesFilters } from '@/hooks/useSalesFilters';
import { colors, radius, spacing } from '@/theme';

export default function BrandsScreen() {
    const router = useRouter();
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
    const accent = brandAccentColor(brand.theme.primary_color);

    return (
        <View style={styles.tile}>
            <View style={styles.favoriteWrap}>
                <FavoriteButton brandId={brand.id} brandName={brand.name} isFavorited={brand.is_favorited} />
            </View>
            <Pressable onPress={onPress} style={styles.tilePressable}>
                <View style={[styles.logoWrap, { backgroundColor: accent }]}>
                    {brand.logo_url ? (
                        <Image source={{ uri: brand.logo_url }} style={styles.logo} />
                    ) : (
                        <Text style={styles.logoFallback}>{brand.name.slice(0, 2).toUpperCase()}</Text>
                    )}
                </View>
                <Text style={styles.brandName}>{brand.name}</Text>
                <Text style={styles.brandCategory}>{brand.category}</Text>
                <Text style={styles.brandCity}>{brand.hq_city}</Text>
            </Pressable>
        </View>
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
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
    },
    tile: {
        width: '47%',
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.lg,
        position: 'relative',
    },
    favoriteWrap: {
        position: 'absolute',
        top: spacing.sm,
        right: spacing.sm,
        zIndex: 1,
    },
    tilePressable: {
        gap: spacing.xs,
    },
    logoWrap: {
        width: 56,
        height: 56,
        borderRadius: radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        marginBottom: spacing.sm,
    },
    logo: {
        width: '100%',
        height: '100%',
    },
    logoFallback: {
        color: colors.white,
        fontWeight: '700',
        fontSize: 14,
    },
    brandName: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.text,
    },
    brandCategory: {
        fontSize: 12,
        color: colors.textMuted,
    },
    brandCity: {
        fontSize: 12,
        color: colors.textLight,
    },
});
