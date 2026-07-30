import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FavoriteButton } from '@/components/FavoriteButton';
import { BrandLogo } from '@/components/BrandLogo';
import { LikeButton } from '@/components/LikeButton';
import { ReminderButton } from '@/components/ReminderButton';
import { SaleCard } from '@/components/SaleCard';
import { SaleDiscountHero } from '@/components/SaleDiscountHero';
import { SaveButton } from '@/components/SaveButton';
import { ShareIconButton } from '@/components/ShareIconButton';
import { createSaleIconButtonStyles } from '@/components/saleIconButtonStyles';
import { ErrorState, LoadingGrid } from '@/components/States';
import { useRelatedSalesQuery, useSaleQuery } from '@/hooks/useApi';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, radius, spacing, type AppColors } from '@/theme';
import { getCountdownParts } from '@/utils/countdown';
import { discountTier, tierGradient } from '@/utils/discountTier';
import { brandGradient, formatLocationLabel } from '@/utils/format';
import { getSaleShareContent, getSaleShareUrl } from '@/utils/share';
import { getShopSaleUrl } from '@/utils/shop';

export default function SaleDetailScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const { id } = useLocalSearchParams<{ id: string }>();
    const saleId = Number(id);
    const saleQuery = useSaleQuery(saleId);
    const relatedQuery = useRelatedSalesQuery(saleQuery.data?.brand.category ?? '', saleId);
    const iconButtonStyles = useMemo(
        () => createSaleIconButtonStyles(colors, 'md'),
        [colors],
    );
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);

        return () => clearInterval(timer);
    }, []);

    if (saleQuery.isLoading) {
        return (
            <View style={[styles.screen, { paddingTop: insets.top }]}>
                <LoadingGrid />
            </View>
        );
    }

    if (saleQuery.isError || !saleQuery.data) {
        return (
            <View style={[styles.screen, { paddingTop: insets.top }]}>
                <Pressable style={styles.backLink} onPress={() => router.back()}>
                    <Text style={styles.backLinkText}>← Back to deals</Text>
                </Pressable>
                <ErrorState
                    message="This sale could not be found."
                    onRetry={() => saleQuery.refetch()}
                />
            </View>
        );
    }

    const sale = saleQuery.data;
    const tier = discountTier(sale.discount_pct_max);
    const heat = tier ? colors.heat[tier] : null;
    const brandGrad = brandGradient(
        sale.brand.id,
        sale.brand.theme.primary_color,
        sale.brand.theme.secondary_color,
    );
    const heroGradient = tier ? tierGradient(tier) : brandGrad;
    const hasShopLink = Boolean(sale.source_url || sale.brand.website_url);
    const share = getSaleShareContent(sale);
    const shareUrl = getSaleShareUrl(sale.id);
    const relatedSales = relatedQuery.data ?? [];
    const countdown = getCountdownParts(sale.end_date);
    // Re-evaluate every second via `now` dependency for live countdown.
    void now;

    return (
        <View style={styles.screen}>
            <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 100 + insets.bottom }]}>
                <View style={[styles.hero, heat ? { borderBottomColor: heat.border } : null]}>
                    {tier ? (
                        <LinearGradient
                            colors={heroGradient.colors as [string, string, ...string[]]}
                            locations={
                                heroGradient.locations as [number, number, ...number[]] | undefined
                            }
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={StyleSheet.absoluteFillObject}
                        />
                    ) : (
                        <View style={[StyleSheet.absoluteFillObject, styles.heroDefault]} />
                    )}

                    <View style={[styles.heroOverlay, { paddingTop: insets.top + 6 }]}>
                        <Pressable
                            style={({ pressed }) => [
                                iconButtonStyles.button,
                                pressed && iconButtonStyles.pressed,
                            ]}
                            onPress={() => router.back()}
                            accessibilityLabel="Go back"
                        >
                            <Text style={styles.heroIconText}>‹</Text>
                        </Pressable>
                        <View style={styles.heroActions}>
                            <LikeButton saleId={sale.id} isLiked={sale.is_liked} />
                            <ShareIconButton
                                title={share.title}
                                text={share.text}
                                url={shareUrl}
                                saleId={sale.id}
                            />
                            <SaveButton saleId={sale.id} isSaved={sale.is_saved} />
                        </View>
                    </View>

                    <View style={[styles.heroContent, { paddingTop: insets.top + 52 }]}>
                        <BrandLogo brand={sale.brand} size="tile" />
                        <SaleDiscountHero
                            discountPctMax={sale.discount_pct_max}
                            tier={tier}
                            layout="detail"
                            variant={tier ? 'overlay' : 'boxed'}
                        />
                    </View>
                </View>

                <View style={styles.sheet}>
                    <View style={styles.brandRow}>
                        <View style={styles.brandMeta}>
                            <Text style={styles.brandName} numberOfLines={1}>
                                {sale.brand.name}
                            </Text>
                            <Text style={styles.brandCategory} numberOfLines={1}>
                                {sale.brand.category_labels ||
                                    sale.brand.categories?.join(', ') ||
                                    sale.brand.category}
                            </Text>
                        </View>
                        <FavoriteButton
                            brandId={sale.brand.id}
                            brandName={sale.brand.name}
                            isFavorited={sale.brand.is_favorited}
                            variant="pill"
                        />
                    </View>

                    <Text style={styles.title}>{sale.discount_text ?? 'Special offer'}</Text>

                    {sale.end_date ? (
                        <View style={styles.countdownCard}>
                            <View>
                                <Text style={styles.countdownLabel}>⚡ SALE ENDS IN</Text>
                                <Text style={styles.countdownDate}>
                                    {new Date(sale.end_date).toLocaleDateString(undefined, {
                                        weekday: 'short',
                                        day: 'numeric',
                                        month: 'short',
                                    })}
                                </Text>
                            </View>
                            {!countdown.expired ? (
                                <View style={styles.countdownCells}>
                                    <CountdownCell value={countdown.days} label="days" />
                                    <CountdownCell value={countdown.hours} label="hrs" />
                                    <CountdownCell value={countdown.minutes} label="min" />
                                </View>
                            ) : (
                                <Text style={styles.endedText}>Ended</Text>
                            )}
                        </View>
                    ) : null}

                    <View style={styles.infoGrid}>
                        <InfoCell
                            label="Discount"
                            value={
                                sale.discount_pct_max
                                    ? `Up to ${sale.discount_pct_max}% off`
                                    : (sale.discount_text ?? 'See details')
                            }
                            accent
                        />
                        <InfoCell
                            label="Where"
                            value={
                                sale.locations.length === 0
                                    ? 'In-store + online'
                                    : sale.locations.some((loc) => loc.scope === 'nationwide')
                                      ? 'Nationwide'
                                      : `${sale.locations.length} location${sale.locations.length === 1 ? '' : 's'}`
                            }
                        />
                        {sale.distance_km !== undefined ? (
                            <InfoCell
                                label="Nearest store"
                                value={`${sale.distance_km.toFixed(1)} km away`}
                            />
                        ) : null}
                    </View>

                    {sale.locations.length > 0 ? (
                        <View style={styles.locations}>
                            <Text style={styles.locationsTitle}>📍 Available at</Text>
                            {sale.locations.map((location) => (
                                <View key={location.id} style={styles.locationRow}>
                                    <View style={styles.locationIcon}>
                                        <Text style={styles.locationIconText}>◎</Text>
                                    </View>
                                    <Text style={styles.locationText} numberOfLines={1}>
                                        {formatLocationLabel(
                                            location.scope,
                                            location.city?.name,
                                            location.branch?.area,
                                        )}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    ) : null}

                    {relatedSales.length > 0 ? (
                        <View style={styles.relatedSection}>
                            <Text style={styles.relatedTitle}>You might also like</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.relatedRow}
                            >
                                {relatedSales.map((relatedSale) => (
                                    <View key={relatedSale.id} style={styles.relatedCardWrap}>
                                        <SaleCard
                                            sale={relatedSale}
                                            layout="compact"
                                            onPress={() => router.push(`/sale/${relatedSale.id}`)}
                                        />
                                    </View>
                                ))}
                            </ScrollView>
                        </View>
                    ) : null}

                    {sale.brand.website_url ? (
                        <Pressable
                            style={styles.visitButton}
                            onPress={() => Linking.openURL(sale.brand.website_url!)}
                        >
                            <Text style={styles.visitButtonText}>Visit {sale.brand.name}</Text>
                        </Pressable>
                    ) : null}
                </View>
            </ScrollView>

            <View style={[styles.stickyBar, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
                <ReminderButton saleId={sale.id} isSaved={Boolean(sale.is_saved)} />
                <Pressable
                    style={[styles.shopButton, !hasShopLink && styles.shopButtonDisabled]}
                    disabled={!hasShopLink}
                    onPress={async () => {
                        if (!hasShopLink) {
                            return;
                        }

                        const url = await getShopSaleUrl(sale.id);
                        Linking.openURL(url);
                    }}
                >
                    <Text style={styles.shopButtonText}>Shop this sale ↗</Text>
                </Pressable>
            </View>
        </View>
    );
}

function CountdownCell({ value, label }: { value: number; label: string }) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.countdownCell}>
            <Text style={styles.countdownValue}>{String(value).padStart(2, '0')}</Text>
            <Text style={styles.countdownUnit}>{label}</Text>
        </View>
    );
}

function InfoCell({
    label,
    value,
    accent = false,
}: {
    label: string;
    value: string;
    accent?: boolean;
}) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.infoCell}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={[styles.infoValue, accent && styles.infoValueAccent]} numberOfLines={2}>
                {value}
            </Text>
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.ink,
    },
    content: {
        flexGrow: 1,
    },
    backLink: {
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
    },
    backLinkText: {
        color: colors.limeTxt,
        fontSize: 14,
        fontWeight: '600',
    },
    hero: {
        minHeight: 280,
        backgroundColor: colors.card2,
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        overflow: 'hidden',
    },
    heroDefault: {
        backgroundColor: colors.card2,
    },
    heroContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        width: '100%',
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.lg,
        zIndex: 1,
    },
    heroOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 2,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
    },
    heroActions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    heroIconText: {
        color: colors.textMuted,
        fontSize: 28,
        lineHeight: 30,
        fontWeight: '300',
        marginTop: -2,
    },
    shareIcon: {
        color: colors.white,
        fontSize: 18,
        fontWeight: '700',
    },
    relatedSection: {
        gap: spacing.sm,
    },
    relatedTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
        fontFamily: fonts.headingBold,
    },
    relatedRow: {
        gap: spacing.md,
        paddingRight: spacing.lg,
    },
    relatedCardWrap: {
        width: 256,
    },
    shopButtonDisabled: {
        opacity: 0.5,
    },
    heroPercentWrap: {
        zIndex: 1,
    },
    heroPercent: {
        color: colors.white,
        fontSize: 72,
        fontWeight: '900',
        textShadowColor: 'rgba(0,0,0,0.4)',
        textShadowOffset: { width: 0, height: 8 },
        textShadowRadius: 20,
    },
    heroPercentSymbol: {
        fontSize: 28,
        fontWeight: '900',
    },
    sheet: {
        marginTop: -28,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        backgroundColor: colors.ink,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
        paddingBottom: spacing.xxl,
        gap: spacing.lg,
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    logo: {
        width: 44,
        height: 44,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    logoFallback: {
        width: 44,
        height: 44,
        borderRadius: radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoFallbackText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: '700',
    },
    brandMeta: {
        flex: 1,
        minWidth: 0,
    },
    brandName: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
    },
    brandCategory: {
        fontSize: 12,
        color: colors.textMuted,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text,
        lineHeight: 28,
    },
    countdownCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: 'rgba(255, 177, 48, 0.3)',
        backgroundColor: 'rgba(255, 177, 48, 0.1)',
        borderRadius: radius.lg,
        paddingHorizontal: spacing.lg,
        paddingVertical: 14,
    },
    countdownLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.amber,
    },
    countdownDate: {
        marginTop: 2,
        fontSize: 11,
        color: colors.textMuted,
    },
    countdownCells: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    countdownCell: {
        alignItems: 'center',
    },
    countdownValue: {
        minWidth: 44,
        borderRadius: radius.md,
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        overflow: 'hidden',
        textAlign: 'center',
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        fontVariant: ['tabular-nums'],
    },
    countdownUnit: {
        marginTop: 4,
        fontSize: 9,
        fontWeight: '600',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    endedText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textMuted,
    },
    infoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    infoCell: {
        width: '48%',
        flexGrow: 1,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        borderRadius: radius.lg,
        padding: spacing.md,
        gap: 4,
    },
    infoLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    infoValueAccent: {
        color: colors.limeTxt,
    },
    locations: {
        gap: spacing.md,
    },
    locationsTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        borderRadius: radius.lg,
        paddingHorizontal: spacing.lg,
        paddingVertical: 14,
    },
    locationIcon: {
        width: 36,
        height: 36,
        borderRadius: radius.md,
        backgroundColor: 'rgba(62, 230, 255, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationIconText: {
        color: colors.cyan,
        fontSize: 14,
        fontWeight: '700',
    },
    locationText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    visitButton: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        paddingVertical: 14,
        alignItems: 'center',
    },
    visitButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    stickyBar: {
        position: 'absolute',
        left: spacing.md,
        right: spacing.md,
        bottom: 0,
        flexDirection: 'row',
        gap: 10,
    },
    shopButton: {
        flex: 1,
        height: 54,
        borderRadius: radius.lg,
        backgroundColor: colors.lime,
        alignItems: 'center',
        justifyContent: 'center',
    },
        shopButtonText: {
            fontSize: 15,
            fontWeight: '700',
            color: colors.onPrimary,
        },
    });
}
