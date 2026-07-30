import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    fetchFavorites,
    fetchNotifications,
    fetchSavedSales,
    markAllNotificationsRead,
    markNotificationRead,
} from '@/api/endpoints';
import type { AppNotification, Brand } from '@/api/types';
import { useAuth } from '@/auth/AuthContext';
import { BrandLogo } from '@/components/BrandLogo';
import { FavoriteButton } from '@/components/FavoriteButton';
import { SaleCard } from '@/components/SaleCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, TAB_BAR_INSET, type AppColors } from '@/theme';

type Segment = 'deals' | 'brands' | 'alerts';

export default function SavedScreen() {
    const auth = useAuth();
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const [segment, setSegment] = useState<Segment>('deals');

    if (auth.loading) {
        return (
            <SafeAreaView style={styles.safe} edges={['top']}>
                <View style={styles.content}>
                    <ScreenHeader title="Saved & Alerts" />
                    <LoadingGrid />
                </View>
            </SafeAreaView>
        );
    }

    if (!auth.isAuthenticated) {
        return (
            <SafeAreaView style={styles.safe} edges={['top']}>
                <ScrollView contentContainerStyle={styles.content}>
                    <ScreenHeader
                        title="Saved & Alerts"
                        subtitle="Your stuff — deals, brands, and updates"
                    />
                    <EmptyState
                        title="Sign in required"
                        description="Sign in to save deals, follow brands, and see alerts."
                    />
                    <Pressable style={styles.primaryButton} onPress={() => router.push('/login')}>
                        <Text style={styles.primaryButtonText}>Sign in</Text>
                    </Pressable>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <ScreenHeader
                    title="Saved & Alerts"
                    subtitle="Your stuff — deals, brands, and updates"
                />

                <View style={styles.segments}>
                    <SegmentButton
                        label="Saved deals"
                        active={segment === 'deals'}
                        onPress={() => setSegment('deals')}
                    />
                    <SegmentButton
                        label="Brands"
                        active={segment === 'brands'}
                        onPress={() => setSegment('brands')}
                    />
                    <SegmentButton
                        label="Alerts"
                        active={segment === 'alerts'}
                        onPress={() => setSegment('alerts')}
                    />
                </View>

                {segment === 'deals' ? <SavedDealsPane /> : null}
                {segment === 'brands' ? <FollowedBrandsPane /> : null}
                {segment === 'alerts' ? <AlertsPane /> : null}
            </ScrollView>
        </SafeAreaView>
    );
}

function SegmentButton({
    label,
    active,
    onPress,
}: {
    label: string;
    active: boolean;
    onPress: () => void;
}) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <Pressable style={[styles.segment, active && styles.segmentActive]} onPress={onPress}>
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
        </Pressable>
    );
}

function SavedDealsPane() {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const savedQuery = useInfiniteQuery({
        queryKey: ['saved-sales'],
        queryFn: ({ pageParam }) => fetchSavedSales(pageParam, 15),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            if (lastPage.meta.current_page < lastPage.meta.last_page) {
                return lastPage.meta.current_page + 1;
            }

            return undefined;
        },
    });

    const sales = savedQuery.data?.pages.flatMap((page) => page.data) ?? [];

    if (savedQuery.isLoading) {
        return <LoadingGrid />;
    }

    if (savedQuery.isError) {
        return (
            <ErrorState
                message="Could not load your saved deals."
                onRetry={() => savedQuery.refetch()}
            />
        );
    }

    if (sales.length === 0) {
        return (
            <EmptyState
                title="No saved deals yet"
                description="Tap the bookmark on any sale to keep it handy here."
            />
        );
    }

    return (
        <View>
            {sales.map((sale) => (
                <SaleCard
                    key={sale.id}
                    sale={sale}
                    onPress={() => router.push(`/sale/${sale.id}`)}
                />
            ))}
            {savedQuery.hasNextPage ? (
                <Pressable
                    style={styles.loadMore}
                    onPress={() => savedQuery.fetchNextPage()}
                    disabled={savedQuery.isFetchingNextPage}
                >
                    <Text style={styles.loadMoreText}>
                        {savedQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
                    </Text>
                </Pressable>
            ) : null}
        </View>
    );
}

function FollowedBrandsPane() {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const favoritesQuery = useInfiniteQuery({
        queryKey: ['favorites'],
        queryFn: ({ pageParam }) => fetchFavorites(pageParam, 15),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            if (lastPage.meta.current_page < lastPage.meta.last_page) {
                return lastPage.meta.current_page + 1;
            }

            return undefined;
        },
    });

    const brands = favoritesQuery.data?.pages.flatMap((page) => page.data) ?? [];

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

    if (brands.length === 0) {
        return (
            <EmptyState
                title="No followed brands yet"
                description="Tap + Follow on a brand to get alerts when they launch new sales."
            />
        );
    }

    return (
        <View style={styles.brandGrid}>
            {brands.map((brand) => (
                <FollowedBrandTile
                    key={brand.id}
                    brand={brand}
                    onPress={() => router.push(`/brand/${brand.id}`)}
                />
            ))}
            {favoritesQuery.hasNextPage ? (
                <Pressable
                    style={[styles.loadMore, styles.fullWidth]}
                    onPress={() => favoritesQuery.fetchNextPage()}
                    disabled={favoritesQuery.isFetchingNextPage}
                >
                    <Text style={styles.loadMoreText}>
                        {favoritesQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
                    </Text>
                </Pressable>
            ) : null}
        </View>
    );
}

function FollowedBrandTile({ brand, onPress }: { brand: Brand; onPress: () => void }) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.brandTile}>
            <View style={styles.brandFavorite}>
                <FavoriteButton
                    brandId={brand.id}
                    brandName={brand.name}
                    isFavorited
                    surface="card"
                />
            </View>
            <Pressable onPress={onPress} style={styles.brandPressable}>
                <BrandLogo brand={brand} size="sm" style={styles.brandLogoWrap} />
                <Text style={styles.brandName} numberOfLines={1}>
                    {brand.name}
                </Text>
                <Text style={styles.brandCategory} numberOfLines={1}>
                    {brand.category}
                </Text>
            </Pressable>
        </View>
    );
}

function AlertsPane() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const notificationsQuery = useInfiniteQuery({
        queryKey: ['notifications', 'list'],
        queryFn: ({ pageParam }) => fetchNotifications(pageParam, 20),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            if (lastPage.meta.current_page < lastPage.meta.last_page) {
                return lastPage.meta.current_page + 1;
            }

            return undefined;
        },
    });

    const markReadMutation = useMutation({
        mutationFn: (id: string) => markNotificationRead(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const markAllReadMutation = useMutation({
        mutationFn: markAllNotificationsRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const notifications = notificationsQuery.data?.pages.flatMap((page) => page.data) ?? [];
    const hasUnread = notifications.some((notification) => notification.read_at === null);

    const handleClick = (notification: AppNotification) => {
        if (notification.read_at === null) {
            markReadMutation.mutate(notification.id);
        }

        const path = mapNotificationTarget(notification.target_url);

        if (path) {
            router.push(path as never);
        }
    };

    if (notificationsQuery.isLoading) {
        return <LoadingGrid />;
    }

    if (notificationsQuery.isError) {
        return (
            <ErrorState
                message="Could not load your alerts."
                onRetry={() => notificationsQuery.refetch()}
            />
        );
    }

    if (notifications.length === 0) {
        return (
            <EmptyState
                title="No alerts yet"
                description="Follow brands and save deals to get updates here."
            />
        );
    }

    return (
        <View>
            {hasUnread ? (
                <Pressable
                    style={styles.markAll}
                    onPress={() => markAllReadMutation.mutate()}
                    disabled={markAllReadMutation.isPending}
                >
                    <Text style={styles.markAllText}>Mark all as read</Text>
                </Pressable>
            ) : null}

            <View style={styles.alertsCard}>
                {notifications.map((notification, index) => (
                    <Pressable
                        key={notification.id}
                        style={[styles.alertRow, index > 0 && styles.alertRowBorder]}
                        onPress={() => handleClick(notification)}
                    >
                        <View style={styles.alertIcon}>
                            <Text style={styles.alertIconText}>🔔</Text>
                        </View>
                        <View style={styles.alertBody}>
                            <Text style={styles.alertTitle}>
                                <Text style={styles.alertTitleBold}>{notification.title}</Text>
                                {notification.body ? ` — ${notification.body}` : ''}
                            </Text>
                            <Text style={styles.alertDate}>
                                {notification.created_at
                                    ? new Date(notification.created_at).toLocaleString()
                                    : ''}
                            </Text>
                        </View>
                        {notification.read_at === null ? <View style={styles.unreadDot} /> : null}
                    </Pressable>
                ))}
            </View>

            {notificationsQuery.hasNextPage ? (
                <Pressable
                    style={styles.loadMore}
                    onPress={() => notificationsQuery.fetchNextPage()}
                    disabled={notificationsQuery.isFetchingNextPage}
                >
                    <Text style={styles.loadMoreText}>
                        {notificationsQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
                    </Text>
                </Pressable>
            ) : null}
        </View>
    );
}

/** Map PWA paths like `/sales/12` or `/brands/xyz` to Expo Router routes. */
function mapNotificationTarget(targetUrl: string | null): string | null {
    if (!targetUrl) {
        return null;
    }

    const path = targetUrl.replace(/^https?:\/\/[^/]+/i, '').split('?')[0];

    const saleMatch = path.match(/\/sales?\/(\d+)/i);
    if (saleMatch) {
        return `/sale/${saleMatch[1]}`;
    }

    const brandMatch = path.match(/\/brands\/([^/]+)/i);
    if (brandMatch) {
        return `/brand/${brandMatch[1]}`;
    }

    if (path.includes('/favorites') || path.includes('/saved')) {
        return '/saved';
    }

    return null;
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
            gap: spacing.lg,
        },
        segments: {
            flexDirection: 'row',
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            padding: 4,
            gap: 4,
        },
        segment: {
            flex: 1,
            borderRadius: radius.md,
            paddingVertical: 10,
            alignItems: 'center',
        },
        segmentActive: {
            backgroundColor: colors.card2,
        },
        segmentText: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.textMuted,
        },
        segmentTextActive: {
            color: colors.text,
        },
        primaryButton: {
            backgroundColor: colors.lime,
            borderRadius: radius.md,
            paddingVertical: spacing.lg,
            alignItems: 'center',
        },
        primaryButtonText: {
            color: colors.limeInk,
            fontSize: 14,
            fontWeight: '700',
        },
        loadMore: {
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            paddingVertical: spacing.lg,
            alignItems: 'center',
            marginTop: spacing.md,
        },
        loadMoreText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        brandGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: spacing.md,
        },
        fullWidth: {
            width: '100%',
        },
        brandTile: {
            width: '47%',
            backgroundColor: colors.card,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.lg,
            position: 'relative',
        },
        brandFavorite: {
            position: 'absolute',
            top: spacing.sm,
            right: spacing.sm,
            zIndex: 1,
        },
        brandPressable: {
            gap: spacing.xs,
        },
        brandLogoWrap: {
            marginBottom: spacing.sm,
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
        markAll: {
            marginBottom: spacing.sm,
            alignSelf: 'flex-start',
        },
        markAllText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.lime,
        },
        alertsCard: {
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            overflow: 'hidden',
        },
        alertRow: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: spacing.md,
            paddingHorizontal: spacing.lg,
            paddingVertical: 14,
        },
        alertRowBorder: {
            borderTopWidth: 1,
            borderTopColor: colors.border,
        },
        alertIcon: {
            width: 40,
            height: 40,
            borderRadius: radius.lg,
            backgroundColor: 'rgba(201, 255, 46, 0.1)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        alertIconText: {
            fontSize: 18,
        },
        alertBody: {
            flex: 1,
            minWidth: 0,
            gap: 4,
        },
        alertTitle: {
            fontSize: 13,
            lineHeight: 18,
            color: colors.text,
        },
        alertTitleBold: {
            fontWeight: '700',
        },
        alertDate: {
            fontSize: 11,
            color: colors.textLight,
        },
        unreadDot: {
            marginTop: 6,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.lime,
        },
    });
}
