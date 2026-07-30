import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Brand } from '@/api/types';
import { BrandLogo } from '@/components/BrandLogo';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, radius, spacing, type AppColors } from '@/theme';

interface BrandStoryRailProps {
    brands: Brand[];
    onBrandPress: (brandId: string) => void;
    limit?: number;
}

export function BrandStoryRail({ brands, onBrandPress, limit = 12 }: BrandStoryRailProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const ordered = useMemo(() => {
        const live = brands.filter((brand) => (brand.live_sales_count ?? 0) > 0);
        const rest = brands.filter((brand) => !(brand.live_sales_count ?? 0));

        return [...live, ...rest].slice(0, limit);
    }, [brands, limit]);

    if (ordered.length === 0) {
        return null;
    }

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
        >
            {ordered.map((brand) => {
                const isLive = (brand.live_sales_count ?? 0) > 0;

                return (
                    <Pressable
                        key={brand.id}
                        style={styles.item}
                        onPress={() => onBrandPress(brand.id)}
                    >
                        {isLive ? (
                            <LinearGradient
                                colors={['#FF4D8D', '#8B5CF6', '#FF4D8D']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.ringLive}
                            >
                                <View style={styles.ringInner}>
                                    <BrandLogo brand={brand} size="story" />
                                </View>
                            </LinearGradient>
                        ) : (
                            <View style={styles.ringMuted}>
                                <BrandLogo brand={brand} size="story" />
                            </View>
                        )}

                        {isLive ? (
                            <View style={styles.liveBadge}>
                                <Text style={styles.liveBadgeText}>{brand.live_sales_count} LIVE</Text>
                            </View>
                        ) : null}

                        <Text style={styles.name} numberOfLines={1}>
                            {brand.name}
                        </Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        row: {
            gap: spacing.lg,
            paddingVertical: spacing.xs,
            paddingRight: spacing.lg,
        },
        item: {
            width: 68,
            alignItems: 'center',
            gap: 4,
        },
        ringLive: {
            width: 62,
            height: 62,
            borderRadius: 22,
            padding: 2.5,
        },
        ringInner: {
            flex: 1,
            borderRadius: 19,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
        },
        ringMuted: {
            width: 62,
            height: 62,
            borderRadius: 22,
            borderWidth: 2,
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.surface,
        },
        liveBadge: {
            marginTop: -14,
            borderRadius: radius.full,
            borderWidth: 2,
            borderColor: colors.background,
            backgroundColor: colors.pink,
            paddingHorizontal: 6,
            paddingVertical: 2,
        },
        liveBadgeText: {
            fontSize: 8,
            fontWeight: '800',
            color: colors.white,
            letterSpacing: 0.3,
            fontFamily: fonts.sansBold,
        },
        name: {
            maxWidth: 64,
            fontSize: 10.5,
            fontWeight: '500',
            color: colors.textMuted,
            textAlign: 'center',
            fontFamily: fonts.sansMedium,
        },
    });
}
