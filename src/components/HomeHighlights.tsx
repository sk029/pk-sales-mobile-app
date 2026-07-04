import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Sale } from '@/api/types';
import { SaleCard } from '@/components/SaleCard';
import { colors, spacing } from '@/theme';

interface HomeHighlightsProps {
    endingSoon: Sale[];
    following: Sale[];
    showFollowing: boolean;
}

export function HomeHighlights({ endingSoon, following, showFollowing }: HomeHighlightsProps) {
    const router = useRouter();

    if (endingSoon.length === 0 && (!showFollowing || following.length === 0)) {
        return null;
    }

    return (
        <View style={styles.wrap}>
            {endingSoon.length > 0 ? (
                <HighlightSection
                    title="Ending soon"
                    sales={endingSoon}
                    onSalePress={(id) => router.push(`/sale/${id}`)}
                />
            ) : null}
            {showFollowing && following.length > 0 ? (
                <HighlightSection
                    title="From brands you follow"
                    sales={following}
                    onSalePress={(id) => router.push(`/sale/${id}`)}
                />
            ) : null}
        </View>
    );
}

function HighlightSection({
    title,
    sales,
    onSalePress,
}: {
    title: string;
    sales: Sale[];
    onSalePress: (id: number) => void;
}) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                {sales.map((sale) => (
                    <View key={sale.id} style={styles.cardWrap}>
                        <SaleCard sale={sale} onPress={() => onSalePress(sale.id)} />
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        gap: spacing.xl,
        marginBottom: spacing.lg,
    },
    section: {
        gap: spacing.md,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
    },
    row: {
        gap: spacing.md,
        paddingRight: spacing.lg,
    },
    cardWrap: {
        width: 280,
    },
});
