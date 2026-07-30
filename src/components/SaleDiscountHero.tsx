import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DiscountTier } from '@/utils/discountTier';
import { useTheme } from '@/theme/ThemeContext';
import { radius, type AppColors } from '@/theme';

interface SaleDiscountHeroProps {
    discountPctMax: number | null;
    tier: DiscountTier | null;
    layout?: 'compact' | 'detail';
    variant?: 'boxed' | 'overlay';
}

export function SaleDiscountHero({
    discountPctMax,
    tier,
    layout = 'compact',
    variant = 'boxed',
}: SaleDiscountHeroProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const isOverlay = variant === 'overlay';
    const isDetail = layout === 'detail';
    const isTileLayout = layout === 'compact' || isDetail;
    const size = isTileLayout ? 96 : 64;

    const number = isTileLayout ? styles.numberTile : styles.number;
    const percent = isTileLayout ? styles.percentTile : styles.percent;
    const offLabel = isTileLayout ? styles.offLabelTile : styles.offLabel;

    if (!discountPctMax) {
        return (
            <View
                style={[
                    styles.hero,
                    isOverlay ? styles.heroOverlay : styles.heroDefault,
                    { width: size, height: size },
                ]}
            >
                <Text style={[isTileLayout ? styles.saleLabelTile : styles.saleLabel, isOverlay && styles.textWhite]}>
                    SALE
                </Text>
            </View>
        );
    }

    const heat = tier ? colors.heat[tier] : null;

    return (
        <View
            style={[
                styles.hero,
                isOverlay
                    ? [styles.heroOverlay, heat ? { backgroundColor: heat.fill } : null]
                    : heat
                      ? { backgroundColor: heat.fill }
                      : styles.heroDefault,
                { width: size, height: size },
            ]}
        >
            <Text style={[number, isOverlay && styles.textWhite]}>
                {discountPctMax}
                <Text style={[percent, isOverlay && styles.textWhite]}>%</Text>
            </Text>
            <Text style={[offLabel, isOverlay ? styles.textWhiteMuted : styles.textMuted]}>
                OFF
            </Text>
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        hero: {
            borderRadius: radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
        },
        heroDefault: {
            backgroundColor: 'rgba(201, 255, 46, 0.1)',
        },
        heroOverlay: {
            backgroundColor: 'rgba(10, 10, 16, 0.75)',
        },
        saleLabel: {
            fontSize: 18,
            fontWeight: '900',
            color: colors.text,
        },
        saleLabelTile: {
            fontSize: 20,
            fontWeight: '900',
            color: colors.text,
        },
        number: {
            fontSize: 22,
            fontWeight: '900',
            color: colors.text,
            lineHeight: 24,
        },
        numberTile: {
            fontSize: 30,
            fontWeight: '900',
            color: colors.text,
            lineHeight: 32,
        },
        percent: {
            fontSize: 14,
            fontWeight: '900',
        },
        percentTile: {
            fontSize: 20,
            fontWeight: '900',
        },
        offLabel: {
            fontSize: 8,
            fontWeight: '700',
            letterSpacing: 0.5,
            marginTop: 1,
        },
        offLabelTile: {
            fontSize: 9,
            fontWeight: '700',
            letterSpacing: 0.5,
            marginTop: 1,
            textTransform: 'uppercase',
        },
        textWhite: {
            color: colors.white,
        },
        textWhiteMuted: {
            color: 'rgba(255,255,255,0.9)',
        },
        textMuted: {
            color: colors.textMuted,
        },
    });
}
