import { Stack, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FavoriteButton } from '@/components/FavoriteButton';
import { LikeButton } from '@/components/LikeButton';
import { ErrorState, LoadingGrid } from '@/components/States';
import { useSaleQuery } from '@/hooks/useApi';
import { colors, radius, spacing } from '@/theme';
import { brandAccentColor, formatEndsIn, formatLocationLabel } from '@/utils/format';
import { shareSale } from '@/utils/share';

const headerOptions = {
    headerBackTitle: 'Back' as const,
};

export default function SaleDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const saleId = Number(id);
    const saleQuery = useSaleQuery(saleId);

    if (saleQuery.isLoading) {
        return (
            <>
                <Stack.Screen options={{ ...headerOptions, title: 'Deal' }} />
                <LoadingGrid />
            </>
        );
    }

    if (saleQuery.isError || !saleQuery.data) {
        return (
            <>
                <Stack.Screen options={{ ...headerOptions, title: 'Deal' }} />
                <ErrorState
                    message="This sale could not be found."
                    onRetry={() => saleQuery.refetch()}
                />
            </>
        );
    }

    const sale = saleQuery.data;
    const accent = brandAccentColor(sale.brand.theme.primary_color);
    const image = sale.images[0] ?? null;
    const visitUrl = sale.source_url ?? sale.brand.website_url;

    return (
        <>
            <Stack.Screen
                options={{
                    ...headerOptions,
                    title: sale.brand.name,
                    headerRight: () => (
                        <View style={styles.headerFollow}>
                            <FavoriteButton
                                brandId={sale.brand.id}
                                brandName={sale.brand.name}
                                isFavorited={sale.brand.is_favorited}
                                size="sm"
                                variant="inline"
                            />
                        </View>
                    ),
                }}
            />
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.card}>
                    <View style={styles.imageWrap}>
                        {image ? (
                            <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
                        ) : (
                            <View style={[styles.placeholder, { backgroundColor: accent }]}>
                                <Text style={styles.placeholderText}>
                                    {sale.discount_pct_max ? `${sale.discount_pct_max}%` : 'SALE'}
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.body}>
                        <Text style={styles.brand}>{sale.brand.name}</Text>
                        <Text style={styles.category}>{sale.brand.category}</Text>

                        <View style={styles.discountRow}>
                            <Text style={styles.discount}>
                                {sale.discount_text ?? 'Special offer'}
                            </Text>
                            <LikeButton
                                saleId={sale.id}
                                isLiked={sale.is_liked}
                                variant="inline"
                            />
                        </View>

                        <Text style={styles.endsIn}>{formatEndsIn(sale.end_date)}</Text>

                        {sale.discount_pct_max ? (
                            <View style={[styles.badge, { backgroundColor: accent }]}>
                                <Text style={styles.badgeText}>Up to {sale.discount_pct_max}% off</Text>
                            </View>
                        ) : null}

                        {sale.locations.length > 0 ? (
                            <View style={styles.locations}>
                                <Text style={styles.locationsTitle}>Available at</Text>
                                <View style={styles.locationRow}>
                                    {sale.locations.map((location) => (
                                        <View key={location.id} style={styles.locationChip}>
                                            <Text style={styles.locationText}>
                                                {formatLocationLabel(
                                                    location.scope,
                                                    location.city?.name,
                                                    location.branch?.area,
                                                )}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        ) : null}

                        {sale.distance_km !== undefined ? (
                            <Text style={styles.distance}>
                                Nearest store about {sale.distance_km.toFixed(1)} km away
                            </Text>
                        ) : null}

                        <Pressable style={styles.shareButton} onPress={() => shareSale(sale)}>
                            <Text style={styles.shareButtonText}>Share With Friends</Text>
                        </Pressable>

                        {visitUrl ? (
                            <Pressable
                                style={[styles.primaryButton, { backgroundColor: accent }]}
                                onPress={() => Linking.openURL(visitUrl)}
                            >
                                <Text style={styles.primaryButtonText}>Visit {sale.brand.name}</Text>
                            </Pressable>
                        ) : null}
                    </View>
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: spacing.xl,
        paddingBottom: spacing.xxl * 2,
    },
    headerFollow: {
        marginRight: spacing.sm,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    imageWrap: {
        height: 220,
        backgroundColor: '#f1f5f9',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderText: {
        color: colors.white,
        fontSize: 40,
        fontWeight: '700',
    },
    body: {
        padding: spacing.xl,
        gap: spacing.md,
    },
    brand: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textMuted,
    },
    category: {
        fontSize: 12,
        color: colors.textLight,
    },
    discountRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },
    discount: {
        flex: 1,
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
    },
    endsIn: {
        fontSize: 14,
        color: colors.textMuted,
    },
    badge: {
        alignSelf: 'flex-start',
        borderRadius: radius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    badgeText: {
        color: colors.white,
        fontWeight: '600',
        fontSize: 13,
    },
    locations: {
        gap: spacing.sm,
    },
    locationsTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    locationRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    locationChip: {
        backgroundColor: '#f1f5f9',
        borderRadius: radius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    locationText: {
        fontSize: 12,
        color: colors.textMuted,
        fontWeight: '500',
    },
    distance: {
        fontSize: 14,
        color: colors.textMuted,
    },
    shareButton: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    shareButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    primaryButton: {
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '700',
    },
});
