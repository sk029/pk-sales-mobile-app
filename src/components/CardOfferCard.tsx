import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CardOffer } from '@/api/types';
import { BrandLogo } from '@/components/BrandLogo';
import { CardRelationshipButtons } from '@/components/CardRelationshipButtons';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, type AppColors } from '@/theme';
import { brandGradient } from '@/utils/format';

interface CardOfferCardProps {
    offer: CardOffer;
    onPress?: () => void;
}

export function CardOfferCard({ offer, onPress }: CardOfferCardProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const brand = offer.brand;
    const bankCard = offer.bank_card;
    const bank = offer.bank ?? bankCard?.bank;
    const gradient = brand
        ? brandGradient(brand.id, brand.theme.primary_color, brand.theme.secondary_color)
        : { colors: ['#8B5CF6', '#FF4D8D'] as [string, string] };

    return (
        <View style={styles.card}>
            <Pressable onPress={onPress}>
                <LinearGradient
                    colors={gradient.colors as [string, string, ...string[]]}
                    locations={gradient.locations as [number, number, ...number[]] | undefined}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.hero}
                >
                    <Text style={styles.discountHero}>
                        {offer.discount_percent ? (
                            <>
                                {offer.discount_percent}
                                <Text style={styles.discountPercent}>%</Text>
                            </>
                        ) : (
                            offer.discount_text
                        )}
                    </Text>
                    <Text style={styles.discountSub}>{offer.discount_text}</Text>
                </LinearGradient>
            </Pressable>

            {bankCard ? (
                <View style={styles.followWrap}>
                    <CardRelationshipButtons
                        cardId={bankCard.id}
                        cardName={bankCard.name}
                        isFollowed={bankCard.is_followed}
                        isOwned={bankCard.is_owned}
                        compact
                    />
                </View>
            ) : null}

            <Pressable onPress={onPress} style={styles.body}>
                <View style={styles.brandRow}>
                    {brand ? <BrandLogo brand={brand} size="md" /> : null}
                    <View style={styles.brandMeta}>
                        <Text style={styles.brandName} numberOfLines={1}>
                            {brand?.name ?? 'Brand'}
                        </Text>
                        <Text style={styles.brandCity} numberOfLines={1}>
                            {brand?.hq_city}
                        </Text>
                    </View>
                </View>

                {bank && bankCard ? (
                    <View style={styles.bankPill}>
                        <Text style={styles.bankPillText}>
                            {bank.short_code} · {bankCard.name} · {bankCard.card_kind_label}
                        </Text>
                    </View>
                ) : null}

                {offer.ends_at ? (
                    <Text style={styles.validUntil}>Valid until {offer.ends_at}</Text>
                ) : null}
            </Pressable>
        </View>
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
        hero: {
            height: 140,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: spacing.lg,
        },
        discountHero: {
            fontSize: 40,
            fontWeight: '900',
            color: 'rgba(255,255,255,0.95)',
            textAlign: 'center',
        },
        discountPercent: {
            fontSize: 20,
        },
        discountSub: {
            marginTop: 4,
            fontSize: 12,
            fontWeight: '600',
            color: 'rgba(255,255,255,0.85)',
            textAlign: 'center',
        },
        followWrap: {
            position: 'absolute',
            top: spacing.md,
            right: spacing.md,
            zIndex: 2,
        },
        body: {
            padding: spacing.lg,
            gap: spacing.sm,
        },
        brandRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
        },
        brandMeta: {
            flex: 1,
            minWidth: 0,
        },
        brandName: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
        },
        brandCity: {
            fontSize: 12,
            color: colors.textMuted,
        },
        bankPill: {
            alignSelf: 'flex-start',
            backgroundColor: colors.card2,
            borderRadius: radius.full,
            paddingHorizontal: 12,
            paddingVertical: 4,
        },
        bankPillText: {
            fontSize: 11,
            fontWeight: '600',
            color: colors.textMuted,
        },
        validUntil: {
            fontSize: 12,
            color: colors.textLight,
        },
    });
}
