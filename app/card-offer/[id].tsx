import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandLogo } from '@/components/BrandLogo';
import { CardRelationshipButtons } from '@/components/CardRelationshipButtons';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ErrorState, LoadingGrid } from '@/components/States';
import { useCardOfferQuery } from '@/hooks/useApi';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, type AppColors } from '@/theme';
import { formatCountdownShort, useCountdown } from '@/utils/countdown';
import { discountTier, tierGradient } from '@/utils/discountTier';
import { brandGradient } from '@/utils/format';
import { shareCardOffer } from '@/utils/share';

export default function CardOfferDetailScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const offerId = Number(id);
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const offerQuery = useCardOfferQuery(offerId);
    const countdown = useCountdown(offerQuery.data?.ends_at ?? null, 'second');

    if (offerQuery.isLoading) {
        return (
            <SafeAreaView style={styles.safe}>
                <LoadingGrid />
            </SafeAreaView>
        );
    }

    if (offerQuery.isError || !offerQuery.data) {
        return (
            <SafeAreaView style={styles.safe}>
                <Pressable onPress={() => router.back()} style={styles.backLink}>
                    <Text style={styles.backLinkText}>← Back to card discounts</Text>
                </Pressable>
                <ErrorState
                    message="This card offer could not be found."
                    onRetry={() => offerQuery.refetch()}
                />
            </SafeAreaView>
        );
    }

    const offer = offerQuery.data;
    const brand = offer.brand;
    const bankCard = offer.bank_card;
    const bank = offer.bank ?? bankCard?.bank;
    const tier = discountTier(offer.discount_percent);
    const gradient = brand
        ? brandGradient(brand.id, brand.theme.primary_color, brand.theme.secondary_color)
        : { colors: ['#8B5CF6', '#FF4D8D'] as [string, string] };
    const heroGradient = tier ? tierGradient(tier) : gradient;

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <LinearGradient
                    colors={heroGradient.colors as [string, string, ...string[]]}
                    locations={heroGradient.locations as [number, number, ...number[]] | undefined}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.hero}
                >
                    <View style={styles.heroTop}>
                        <Pressable style={styles.backButton} onPress={() => router.back()}>
                            <Text style={styles.backButtonText}>←</Text>
                        </Pressable>
                        <View style={styles.heroActions}>
                            <Pressable style={styles.iconButton} onPress={() => shareCardOffer(offer)}>
                                <Text style={styles.iconButtonText}>↗</Text>
                            </Pressable>
                            {bankCard ? (
                                <CardRelationshipButtons
                                    cardId={bankCard.id}
                                    cardName={bankCard.name}
                                    isFollowed={bankCard.is_followed}
                                    isOwned={bankCard.is_owned}
                                />
                            ) : null}
                        </View>
                    </View>

                    {offer.discount_percent ? (
                        <Text style={styles.heroDiscount}>
                            {offer.discount_percent}
                            <Text style={styles.heroPercent}>%</Text>
                        </Text>
                    ) : (
                        <Text style={styles.heroDiscountText}>{offer.discount_text}</Text>
                    )}
                </LinearGradient>

                <View style={styles.body}>
                    {brand ? (
                        <View style={styles.brandRow}>
                            <BrandLogo brand={brand} size="md" />
                            <View style={styles.brandMeta}>
                                <Text style={styles.brandName}>{brand.name}</Text>
                                <Text style={styles.brandCity}>{brand.hq_city}</Text>
                            </View>
                            <FavoriteButton brandId={brand.id} isFavorited={brand.is_favorited} />
                        </View>
                    ) : null}

                    <Text style={styles.discountText}>{offer.discount_text}</Text>

                    {bank && bankCard ? (
                        <View style={styles.bankPill}>
                            <Text style={styles.bankPillText}>
                                {bank.short_code} · {bankCard.name} · {bankCard.card_kind_label}
                            </Text>
                        </View>
                    ) : null}

                    {offer.ends_at ? (
                        <Text style={styles.countdown}>
                            {countdown.expired ? 'Ended' : `Ends ${formatCountdownShort(offer.ends_at)}`}
                        </Text>
                    ) : null}

                    {offer.terms ? (
                        <View style={styles.termsCard}>
                            <Text style={styles.termsTitle}>Terms</Text>
                            <Text style={styles.termsBody}>{offer.terms}</Text>
                        </View>
                    ) : null}

                    {offer.source_url ? (
                        <Pressable
                            style={styles.shopButton}
                            onPress={() => Linking.openURL(offer.source_url!)}
                        >
                            <Text style={styles.shopButtonText}>Shop now →</Text>
                        </Pressable>
                    ) : null}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        safe: {
            flex: 1,
            backgroundColor: colors.background,
        },
        content: {
            paddingBottom: spacing.xxl * 2,
        },
        backLink: {
            padding: spacing.xl,
        },
        backLinkText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.limeTxt,
        },
        hero: {
            minHeight: 260,
            paddingHorizontal: spacing.xl,
            paddingTop: spacing.md,
            paddingBottom: spacing.xxl,
            alignItems: 'center',
            justifyContent: 'center',
        },
        heroTop: {
            position: 'absolute',
            top: spacing.md,
            left: spacing.xl,
            right: spacing.xl,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        backButton: {
            width: 40,
            height: 40,
            borderRadius: radius.md,
            backgroundColor: 'rgba(10, 10, 16, 0.5)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        backButtonText: {
            color: colors.white,
            fontSize: 18,
            fontWeight: '600',
        },
        heroActions: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
        },
        iconButton: {
            width: 40,
            height: 40,
            borderRadius: radius.md,
            backgroundColor: 'rgba(10, 10, 16, 0.5)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        iconButtonText: {
            color: colors.white,
            fontSize: 16,
            fontWeight: '700',
        },
        heroDiscount: {
            fontSize: 72,
            fontWeight: '900',
            color: colors.white,
            textAlign: 'center',
        },
        heroPercent: {
            fontSize: 28,
        },
        heroDiscountText: {
            fontSize: 28,
            fontWeight: '900',
            color: colors.white,
            textAlign: 'center',
            paddingHorizontal: spacing.xl,
        },
        body: {
            marginTop: -spacing.xl,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            backgroundColor: colors.background,
            padding: spacing.xl,
            gap: spacing.lg,
        },
        brandRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
        },
        brandMeta: {
            flex: 1,
        },
        brandName: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.text,
        },
        brandCity: {
            fontSize: 13,
            color: colors.textMuted,
        },
        discountText: {
            fontSize: 18,
            fontWeight: '600',
            color: colors.text,
            lineHeight: 24,
        },
        bankPill: {
            alignSelf: 'flex-start',
            backgroundColor: colors.card2,
            borderRadius: radius.full,
            paddingHorizontal: 12,
            paddingVertical: 6,
        },
        bankPillText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.textMuted,
        },
        countdown: {
            fontSize: 13,
            color: colors.textMuted,
        },
        termsCard: {
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.lg,
            gap: spacing.sm,
        },
        termsTitle: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        termsBody: {
            fontSize: 13,
            color: colors.textMuted,
            lineHeight: 20,
        },
        shopButton: {
            backgroundColor: colors.lime,
            borderRadius: radius.md,
            paddingVertical: spacing.lg,
            alignItems: 'center',
        },
        shopButtonText: {
            fontSize: 15,
            fontWeight: '700',
            color: colors.onPrimary,
        },
    });
}
