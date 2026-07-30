import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Sale } from '@/api/types';
import { SaleCard } from '@/components/SaleCard';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, spacing, type AppColors } from '@/theme';

interface HomeHighlightsProps {
    endingSoon: Sale[];
    following: Sale[];
    showFollowing: boolean;
    isLoading?: boolean;
}

export function HomeHighlights({
    endingSoon,
    following,
    showFollowing,
    isLoading = false,
}: HomeHighlightsProps) {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    const hasContent = endingSoon.length > 0 || (showFollowing && following.length > 0);

    if (isLoading && !hasContent) {
        return (
            <View style={styles.loadingWrap}>
                <View style={styles.loadingTitle} />
                <View style={styles.loadingCard} />
            </View>
        );
    }

    if (!hasContent) {
        return null;
    }

    return (
        <View style={styles.wrap}>
            <HighlightCarousel
                title="⚡ Ending soon"
                subtitle="Deals closing in the next few days"
                sales={endingSoon}
                onSalePress={(id) => router.push(`/sale/${id}`)}
            />
            {showFollowing ? (
                <HighlightCarousel
                    title="✨ From brands you follow"
                    subtitle="Latest sales from your favorite brands"
                    sales={following}
                    onSalePress={(id) => router.push(`/sale/${id}`)}
                />
            ) : null}
        </View>
    );
}

function HighlightCarousel({
    title,
    subtitle,
    sales,
    onSalePress,
}: {
    title: string;
    subtitle?: string;
    sales: Sale[];
    onSalePress: (id: number) => void;
}) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    if (sales.length === 0) {
        return null;
    }

    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.row}
            >
                {sales.map((sale) => (
                    <View key={sale.id} style={styles.cardWrap}>
                        <SaleCard
                            sale={sale}
                            layout="compact"
                            onPress={() => onSalePress(sale.id)}
                        />
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        wrap: {
            gap: spacing.xl,
            marginBottom: spacing.lg,
        },
        loadingWrap: {
            gap: spacing.md,
            marginBottom: spacing.lg,
        },
        loadingTitle: {
            width: 128,
            height: 20,
            borderRadius: 8,
            backgroundColor: colors.card,
        },
        loadingCard: {
            height: 256,
            borderRadius: 24,
            backgroundColor: colors.card,
        },
        section: {
            gap: spacing.sm,
        },
        sectionTitle: {
            fontSize: 17,
            fontWeight: '700',
            color: colors.text,
            fontFamily: fonts.headingBold,
        },
        sectionSubtitle: {
            fontSize: 12,
            color: colors.textMuted,
            marginBottom: spacing.sm,
            fontFamily: fonts.sans,
        },
        row: {
            gap: spacing.md,
            paddingRight: spacing.lg,
        },
        cardWrap: {
            width: 256,
        },
    });
}
