import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Sale } from '@/api/types';
import { BrandLogo } from '@/components/BrandLogo';
import { LikeButton } from '@/components/LikeButton';
import { SaleDiscountHero } from '@/components/SaleDiscountHero';
import { SaveButton } from '@/components/SaveButton';
import { ShareIconButton } from '@/components/ShareIconButton';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, radius, spacing, type AppColors } from '@/theme';
import { formatCountdownShort, useCountdown } from '@/utils/countdown';
import { discountTier, tierGradient } from '@/utils/discountTier';
import { formatLocationLabel } from '@/utils/format';
import { getSaleShareContent, getSaleShareUrl } from '@/utils/share';

interface SaleCardProps {
    sale: Sale;
    showDistance?: boolean;
    showSave?: boolean;
    showShare?: boolean;
    showLike?: boolean;
    layout?: 'full' | 'compact';
    onPress?: () => void;
}

export function SaleCard({
    sale,
    showDistance = false,
    showSave = true,
    showShare = true,
    showLike = true,
    layout = 'full',
    onPress,
}: SaleCardProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const tier = discountTier(sale.discount_pct_max);
    const heat = tier ? colors.heat[tier] : null;
    const heroGradient = tier ? tierGradient(tier) : null;
    const countdown = useCountdown(sale.end_date, 'minute');
    const primaryLocation = sale.locations[0] ?? null;
    const endingSoon = countdown.days === 0 && !countdown.expired;
    const isFullLayout = layout === 'full';
    const share = getSaleShareContent(sale);
    const shareUrl = getSaleShareUrl(sale.id);

    const locationLabel = primaryLocation
        ? formatLocationLabel(
              primaryLocation.scope,
              primaryLocation.city?.name,
              primaryLocation.branch?.area,
          )
        : null;

    const heroContent = (
        <>
            <BrandLogo brand={sale.brand} size="tile" />
            <SaleDiscountHero
                discountPctMax={sale.discount_pct_max}
                tier={tier}
                layout="compact"
                variant={tier ? 'overlay' : 'boxed'}
            />
        </>
    );

    const locationPill = locationLabel ? (
        <View style={[styles.pill, !isFullLayout && styles.pillCompactLocation]}>
            <Text style={styles.pillText} numberOfLines={1}>
                📍 {locationLabel}
            </Text>
        </View>
    ) : !isFullLayout ? (
        <View style={styles.pillSpacer} />
    ) : null;

    const countdownPill = (
        <View style={[styles.pill, !isFullLayout && styles.pillCompactCountdown]}>
            <Text style={styles.pillText}>⏳ {formatCountdownShort(sale.end_date)}</Text>
        </View>
    );

    const metadataPills = (
        <View style={[styles.pills, !isFullLayout && styles.pillsCompact]}>
            {locationPill}
            {countdownPill}
            {isFullLayout && showDistance && sale.distance_km !== undefined ? (
                <View style={[styles.pill, styles.distancePill]}>
                    <Text style={styles.distanceText}>{sale.distance_km.toFixed(1)} km</Text>
                </View>
            ) : null}
            {isFullLayout && endingSoon ? (
                <View style={[styles.pill, styles.endingSoonPill]}>
                    <Text style={styles.endingSoonText}>ending soon</Text>
                </View>
            ) : null}
        </View>
    );

    const actionButtons =
        showLike || showShare || showSave ? (
            <View style={styles.actions}>
                {showLike ? (
                    <LikeButton saleId={sale.id} isLiked={sale.is_liked} size="sm" />
                ) : null}
                {showShare ? (
                    <ShareIconButton
                        title={share.title}
                        text={share.text}
                        url={shareUrl}
                        saleId={sale.id}
                        size="sm"
                    />
                ) : null}
                {showSave ? (
                    <SaveButton saleId={sale.id} isSaved={sale.is_saved} size="sm" />
                ) : null}
            </View>
        ) : null;

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                heat ? { borderColor: heat.border } : null,
                pressed && styles.cardPressed,
            ]}
        >
            {heroGradient ? (
                <LinearGradient
                    colors={heroGradient.colors as [string, string, ...string[]]}
                    locations={heroGradient.locations as [number, number, ...number[]] | undefined}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                        styles.hero,
                        !isFullLayout && styles.heroCompact,
                        !isFullLayout && styles.heroCompactGrouped,
                    ]}
                >
                    {heroContent}
                </LinearGradient>
            ) : (
                <View
                    style={[
                        styles.hero,
                        styles.heroDefault,
                        !isFullLayout && styles.heroCompact,
                        !isFullLayout && styles.heroCompactGrouped,
                    ]}
                >
                    {heroContent}
                </View>
            )}

            <View style={[styles.body, !isFullLayout && styles.bodyCompact]}>
                {isFullLayout ? (
                    <View style={styles.bodyTop}>
                        <View style={styles.meta}>
                            <Text
                                style={[styles.brandName, tier ? { color: heat?.text } : null]}
                                numberOfLines={1}
                            >
                                {sale.brand.name}
                            </Text>
                            <Text style={styles.discount} numberOfLines={2}>
                                {sale.discount_text ?? 'Special offer'}
                            </Text>
                            {metadataPills}
                        </View>
                        {actionButtons}
                    </View>
                ) : (
                    <>
                        <View style={styles.bodyTop}>
                            <View style={styles.meta}>
                                <Text
                                    style={[styles.brandName, tier ? { color: heat?.text } : null]}
                                    numberOfLines={1}
                                >
                                    {sale.brand.name}
                                </Text>
                                <Text style={styles.discount} numberOfLines={1}>
                                    {sale.discount_text ?? 'Special offer'}
                                </Text>
                            </View>
                            {actionButtons}
                        </View>
                        {metadataPills}
                    </>
                )}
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
            borderColor: colors.border,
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
            paddingVertical: spacing.md,
            minHeight: 96,
        },
        heroCompact: {
            minHeight: 120,
            paddingHorizontal: 10,
        },
        heroCompactGrouped: {
            justifyContent: 'center',
            gap: 20,
        },
        heroDefault: {
            backgroundColor: colors.card2,
        },
        body: {
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
        },
        bodyCompact: {
            paddingHorizontal: 10,
            paddingVertical: spacing.sm,
            gap: 6,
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
            fontFamily: fonts.sansSemiBold,
        },
        discount: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
            lineHeight: 18,
            fontFamily: fonts.heading,
        },
        pills: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 6,
            marginTop: 4,
        },
        pillsCompact: {
            flexWrap: 'nowrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 0,
            width: '100%',
        },
        pill: {
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: 8,
            paddingVertical: 2,
            maxWidth: '70%',
        },
        pillCompactLocation: {
            maxWidth: '65%',
            flexShrink: 1,
            minWidth: 0,
        },
        pillCompactCountdown: {
            flexShrink: 0,
            maxWidth: undefined,
        },
        pillSpacer: {
            flex: 1,
        },
        pillText: {
            fontSize: 10,
            color: colors.textMuted,
            fontFamily: fonts.sans,
        },
        distancePill: {
            backgroundColor: 'rgba(62, 230, 255, 0.15)',
            borderColor: 'transparent',
        },
        distanceText: {
            fontSize: 10,
            fontWeight: '700',
            color: colors.cyanTxt,
            fontFamily: fonts.sansBold,
        },
        endingSoonPill: {
            backgroundColor: 'rgba(255, 177, 48, 0.15)',
            borderColor: 'transparent',
        },
        endingSoonText: {
            fontSize: 10,
            fontWeight: '700',
            color: colors.amberTxt,
            fontFamily: fonts.sansBold,
        },
        actions: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            flexShrink: 0,
        },
    });
}
