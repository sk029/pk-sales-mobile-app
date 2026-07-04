import { useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { fetchFavorites } from '@/api/endpoints';
import type { Brand } from '@/api/types';
import { useAuth } from '@/auth/AuthContext';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import { brandAccentColor } from '@/utils/format';
import { colors, radius, spacing } from '@/theme';

export default function FavoritesScreen() {
    const router = useRouter();
    const auth = useAuth();

    const favoritesQuery = useInfiniteQuery({
        queryKey: ['favorites'],
        queryFn: ({ pageParam }) => fetchFavorites(pageParam, 15),
        initialPageParam: 1,
        enabled: auth.isAuthenticated,
        getNextPageParam: (lastPage) => {
            if (lastPage.meta.current_page < lastPage.meta.last_page) {
                return lastPage.meta.current_page + 1;
            }

            return undefined;
        },
    });

    if (!auth.isAuthenticated) {
        return (
            <View style={styles.centered}>
                <EmptyState
                    title="Sign in required"
                    description="Sign in to see the brands you follow."
                />
                <Pressable style={styles.primaryButton} onPress={() => router.push('/login')}>
                    <Text style={styles.primaryButtonText}>Sign in</Text>
                </Pressable>
            </View>
        );
    }

    if (favoritesQuery.isLoading) {
        return <LoadingGrid />;
    }

    if (favoritesQuery.isError) {
        return (
            <ErrorState
                message="Could not load your favorite brands."
                onRetry={() => favoritesQuery.refetch()}
            />
        );
    }

    const brands = favoritesQuery.data?.pages.flatMap((page) => page.data) ?? [];

    if (brands.length === 0) {
        return (
            <View style={styles.centered}>
                <EmptyState
                    title="No favorites yet"
                    description="Follow brands from the Brands tab to see them here."
                />
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.content}>
            {brands.map((brand) => (
                <FavoriteBrandRow
                    key={brand.id}
                    brand={brand}
                    onPress={() => router.push(`/brand/${brand.id}`)}
                />
            ))}

            {favoritesQuery.hasNextPage ? (
                <Pressable
                    style={styles.loadMore}
                    onPress={() => favoritesQuery.fetchNextPage()}
                    disabled={favoritesQuery.isFetchingNextPage}
                >
                    <Text style={styles.loadMoreText}>
                        {favoritesQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
                    </Text>
                </Pressable>
            ) : null}
        </ScrollView>
    );
}

function FavoriteBrandRow({ brand, onPress }: { brand: Brand; onPress: () => void }) {
    const accent = brandAccentColor(brand.theme.primary_color);

    return (
        <Pressable style={styles.row} onPress={onPress}>
            <View style={[styles.logoWrap, { backgroundColor: accent }]}>
                {brand.logo_url ? (
                    <Image source={{ uri: brand.logo_url }} style={styles.logo} />
                ) : (
                    <Text style={styles.logoFallback}>{brand.name.slice(0, 2).toUpperCase()}</Text>
                )}
            </View>
            <View style={styles.rowText}>
                <Text style={styles.brandName}>{brand.name}</Text>
                <Text style={styles.brandMeta}>
                    {brand.category} · {brand.hq_city}
                </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: spacing.xl,
        paddingBottom: spacing.xxl * 2,
        gap: spacing.md,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        padding: spacing.xl,
        gap: spacing.lg,
        backgroundColor: colors.background,
    },
    row: {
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
        width: 48,
        height: 48,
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
        fontSize: 12,
    },
    rowText: {
        flex: 1,
        gap: spacing.xs,
    },
    brandName: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
    },
    brandMeta: {
        fontSize: 13,
        color: colors.textMuted,
    },
    chevron: {
        fontSize: 24,
        color: colors.textLight,
    },
    primaryButton: {
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '700',
    },
    loadMore: {
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    loadMoreText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
});
