import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Sale } from '@/api/types';
import { BrandLogo } from '@/components/BrandLogo';
import { LikeButton } from '@/components/LikeButton';
import { SaleDiscountHero } from '@/components/SaleDiscountHero';
import { SaveButton } from '@/components/SaveButton';
import { ShareIconButton } from '@/components/ShareIconButton';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, type AppColors } from '@/theme';
import { formatCountdownShort } from '@/utils/countdown';
import { discountTier } from '@/utils/discountTier';
import { formatLocationLabel } from '@/utils/format';
import { getSaleShareContent, getSaleShareUrl } from '@/utils/share';

interface DealOfTheDayCardProps {
    sale: Sale;
    onPress: () => void;
}

export function DealOfTheDayCard({ sale, onPress }: DealOfTheDayCardProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const tier = discountTier(sale.discount_pct_max);
    const heat = tier ? colors.heat[tier] : null;
    const primaryLocation = sale.locations[0] ?? null;
    const share = getSaleShareContent(sale);
    const shareUrl = getSaleShareUrl(sale.id);

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                heat ? { borderColor: heat.fill } : null,
                pressed && styles.cardPressed,
            ]}
        >
            <View style={[styles.hero, heat ? { backgroundColor: heat.tint } : styles.heroDefault]}>
                <View style={styles.dealBadge}>
                    <Text style={styles.dealBadgeText}>DEAL OF THE DAY</Text>
                </View>
                <View style={styles.countdownBadge}>
                    <Text style={styles.countdownText}>{formatCountdownShort(sale.end_date)}</Text>
                </View>
                <BrandLogo brand={sale.brand} size="saleCard" />
                <SaleDiscountHero
                    discountPctMax={sale.discount_pct_max}
                    tier={tier}
                    layout="detail"
                    variant={tier ? 'overlay' : 'boxed'}
                />
            </View>

            <View style={styles.body}>
                <View style={styles.bodyTop}>
                    <View style={styles.meta}>
                        <Text style={[styles.brandName, tier ? { color: heat?.ink } : null]} numberOfLines={1}>
                            {sale.brand.name}
                        </Text>
                        <Text style={styles.discount} numberOfLines={2}>
                            {sale.discount_text ?? 'Special offer'}
                        </Text>
                        {primaryLocation ? (
                            <View style={styles.pill}>
                                <Text style={styles.pillText} numberOfLines={1}>
                                    📍{' '}
                                    {formatLocationLabel(
                                        primaryLocation.scope,
                                        primaryLocation.city?.name,
                                        primaryLocation.branch?.area,
                                    )}
                                </Text>
                            </View>
                        ) : null}
                    </View>
                    <View style={styles.actions}>
                        <LikeButton saleId={sale.id} isLiked={sale.is_liked} size="sm" />
                        <ShareIconButton
                            title={share.title}
                            text={share.text}
                            url={shareUrl}
                            saleId={sale.id}
                            size="sm"
                        />
                        <SaveButton saleId={sale.id} isSaved={sale.is_saved} size="sm" />
                    </View>
                </View>
            </View>
        </Pressable>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        card: {
            backgroundColor: colors.card,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: 'rgba(255, 77, 141, 0.3)',
            overflow: 'hidden',
            marginBottom: spacing.lg,
        },
        cardPressed: {
            opacity: 0.95,
        },
        hero: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.xl + 4,
            paddingBottom: spacing.md,
            minHeight: 120,
            position: 'relative',
        },
        heroDefault: {
            backgroundColor: colors.card2,
        },
        dealBadge: {
            position: 'absolute',
            top: spacing.sm,
            left: spacing.md,
            backgroundColor: colors.pink,
            borderRadius: radius.full,
            paddingHorizontal: 10,
            paddingVertical: 3,
            zIndex: 2,
        },
        dealBadgeText: {
            fontSize: 9,
            fontWeight: '700',
            color: colors.white,
        },
        countdownBadge: {
            position: 'absolute',
            top: spacing.sm,
            right: spacing.md,
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: 8,
            paddingVertical: 3,
            zIndex: 2,
        },
        countdownText: {
            fontSize: 10,
            fontWeight: '600',
            color: colors.textMuted,
        },
        body: {
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
        },
        bodyTop: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: spacing.sm,
        },
        meta: {
            flex: 1,
            minWidth: 0,
            gap: 4,
        },
        brandName: {
            fontSize: 11,
            fontWeight: '600',
            color: colors.textMuted,
        },
        discount: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
            lineHeight: 20,
        },
        pill: {
            alignSelf: 'flex-start',
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: 8,
            paddingVertical: 2,
            marginTop: 4,
            maxWidth: '100%',
        },
        pillText: {
            fontSize: 10,
            color: colors.textMuted,
        },
        actions: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
        },
        iconButton: {
            width: 36,
            height: 36,
            borderRadius: radius.md,
            backgroundColor: colors.overlay,
            alignItems: 'center',
            justifyContent: 'center',
        },
        shareIcon: {
            fontSize: 16,
            fontWeight: '700',
            color: colors.white,
        },
    });
}
