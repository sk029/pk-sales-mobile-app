import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FavoriteButton } from '@/components/FavoriteButton';
import { SaleCard } from '@/components/SaleCard';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import { useBrandSalesQuery, useBrandsQuery } from '@/hooks/useApi';
import { brandAccentColor } from '@/utils/format';
import { colors, radius, spacing } from '@/theme';

const headerOptions = {
    headerBackTitle: 'Back' as const,
};

export default function BrandSalesScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const brandId = id ?? '';
    const brandsQuery = useBrandsQuery();
    const salesQuery = useBrandSalesQuery(brandId);

    const brand = brandsQuery.data?.find((item) => item.id === brandId);
    const sales = salesQuery.data?.pages.flatMap((page) => page.data) ?? [];

    if (brandsQuery.isLoading || salesQuery.isLoading) {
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

    const accent = brandAccentColor(brand.theme.primary_color);

    return (
        <>
            <Stack.Screen options={{ ...headerOptions, title: brand.name }} />
            <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <View style={[styles.logoWrap, { backgroundColor: accent }]}>
                    {brand.logo_url ? (
                        <Image source={{ uri: brand.logo_url }} style={styles.logo} />
                    ) : (
                        <Text style={styles.logoFallback}>{brand.name.slice(0, 2).toUpperCase()}</Text>
                    )}
                </View>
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
                />
            </View>

            {salesQuery.isError ? (
                <ErrorState
                    message="Could not load sales for this brand."
                    onRetry={() => salesQuery.refetch()}
                />
            ) : null}

            {!salesQuery.isError && sales.length === 0 ? (
                <EmptyState
                    title="No active sales"
                    description="This brand has no verified deals right now."
                />
            ) : null}

            {sales.map((sale) => (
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
        </>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: spacing.xl,
        paddingBottom: spacing.xxl * 2,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        marginBottom: spacing.xl,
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
