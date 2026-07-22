import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Sale } from '@/api/types';
import { FavoriteButton } from '@/components/FavoriteButton';
import { LikeButton } from '@/components/LikeButton';
import { colors, radius, spacing } from '@/theme';
import { brandAccentColor, formatEndsIn } from '@/utils/format';
import { shareSale } from '@/utils/share';

interface SaleCardProps {
    sale: Sale;
    showDistance?: boolean;
    showFavorite?: boolean;
    showLike?: boolean;
    onPress?: () => void;
}

export function SaleCard({
    sale,
    showDistance = false,
    showFavorite = true,
    showLike = true,
    onPress,
}: SaleCardProps) {
    const accent = brandAccentColor(sale.brand.theme.primary_color);
    const image = sale.images[0] ?? null;

    return (
        <View style={styles.card}>
            <View style={styles.imageWrap}>
                <Pressable onPress={onPress} style={styles.imagePressable}>
                    {image ? (
                        <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
                    ) : (
                        <View style={[styles.placeholder, { backgroundColor: accent }]}>
                            <Text style={styles.placeholderText}>
                                {sale.discount_pct_max ? `${sale.discount_pct_max}%` : 'SALE'}
                            </Text>
                        </View>
                    )}
                </Pressable>

                <Pressable
                    style={styles.shareButton}
                    onPress={() => shareSale(sale)}
                    accessibilityLabel="Share sale"
                >
                    <Text style={styles.shareIcon}>↗</Text>
                </Pressable>

                {sale.discount_pct_max ? (
                    <View style={[styles.badge, { backgroundColor: accent }]}>
                        <Text style={styles.badgeText}>Up to {sale.discount_pct_max}% off</Text>
                    </View>
                ) : null}

                {showDistance && sale.distance_km !== undefined ? (
                    <View style={styles.distanceBadge}>
                        <Text style={styles.distanceText}>{sale.distance_km.toFixed(1)} km</Text>
                    </View>
                ) : null}

                {showLike ? (
                    <View style={styles.likeWrap}>
                        <LikeButton saleId={sale.id} isLiked={sale.is_liked} />
                    </View>
                ) : null}
            </View>

            <Pressable onPress={onPress} style={styles.body}>
                <View style={styles.brandRow}>
                    <View style={styles.brandInfo}>
                        {sale.brand.logo_url ? (
                            <Image source={{ uri: sale.brand.logo_url }} style={styles.logo} />
                        ) : (
                            <View style={[styles.logoFallback, { backgroundColor: accent }]}>
                                <Text style={styles.logoFallbackText}>
                                    {sale.brand.name.slice(0, 2).toUpperCase()}
                                </Text>
                            </View>
                        )}
                        <View style={styles.brandMeta}>
                            <Text style={styles.brandName} numberOfLines={1}>
                                {sale.brand.name}
                            </Text>
                            <Text style={styles.brandCategory} numberOfLines={1}>
                                {sale.brand.category}
                            </Text>
                        </View>
                    </View>
                    {showFavorite ? (
                        <FavoriteButton
                            brandId={sale.brand.id}
                            brandName={sale.brand.name}
                            isFavorited={sale.brand.is_favorited}
                            size="sm"
                            variant="inline"
                        />
                    ) : null}
                </View>
                <Text style={styles.discount}>{sale.discount_text ?? 'Special offer'}</Text>
                <Text style={styles.endsIn}>{formatEndsIn(sale.end_date)}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        marginBottom: spacing.lg,
    },
    imageWrap: {
        height: 160,
        backgroundColor: '#f1f5f9',
        position: 'relative',
    },
    imagePressable: {
        flex: 1,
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
        fontSize: 32,
        fontWeight: '700',
    },
    shareButton: {
        position: 'absolute',
        top: spacing.md,
        left: spacing.md,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.95)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    shareIcon: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
    },
    badge: {
        position: 'absolute',
        top: spacing.md,
        left: 52,
        borderRadius: radius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
    },
    badgeText: {
        color: colors.white,
        fontSize: 11,
        fontWeight: '700',
    },
    distanceBadge: {
        position: 'absolute',
        bottom: spacing.md,
        right: spacing.md,
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: radius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
    },
    distanceText: {
        color: colors.white,
        fontSize: 11,
        fontWeight: '600',
    },
    likeWrap: {
        position: 'absolute',
        top: spacing.md,
        right: spacing.md,
    },
    body: {
        padding: spacing.lg,
        gap: spacing.sm,
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },
    brandInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        minWidth: 0,
    },
    logo: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    logoFallback: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoFallbackText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: '700',
    },
    brandMeta: {
        flex: 1,
        minWidth: 0,
    },
    brandName: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    brandCategory: {
        fontSize: 12,
        color: colors.textMuted,
    },
    discount: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
        lineHeight: 22,
    },
    endsIn: {
        fontSize: 12,
        color: colors.textMuted,
    },
});
