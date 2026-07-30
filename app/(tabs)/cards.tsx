import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardOfferCard } from '@/components/CardOfferCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import { useCardOffersQuery } from '@/hooks/useApi';
import { defaultCardFilters } from '@/hooks/useCardFilters';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, TAB_BAR_INSET, type AppColors } from '@/theme';

type CardsView = 'all' | 'my' | 'following';

export default function CardsScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const [view, setView] = useState<CardsView>('all');

    const offersQuery = useCardOffersQuery({ ...defaultCardFilters, view });
    const offers = offersQuery.data?.pages.flatMap((page) => page.data) ?? [];

    const emptyDescription =
        view === 'my'
            ? 'Add cards you own in Manage to see personalized offers here.'
            : view === 'following'
              ? 'Follow cards to track deals you are interested in.'
              : 'Card discounts will appear here once added.';

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.content}
                onScroll={({ nativeEvent }) => {
                    const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
                    const nearBottom =
                        layoutMeasurement.height + contentOffset.y >= contentSize.height - 200;

                    if (nearBottom && offersQuery.hasNextPage && !offersQuery.isFetchingNextPage) {
                        offersQuery.fetchNextPage();
                    }
                }}
                scrollEventThrottle={400}
            >
                <ScreenHeader
                    title="Card discounts"
                    subtitle="Fashion brand offers for Pakistani bank cards"
                />

                <View style={styles.viewTabs}>
                    <ViewTab active={view === 'all'} onPress={() => setView('all')} label="All" styles={styles} />
                    <ViewTab active={view === 'my'} onPress={() => setView('my')} label="My cards" styles={styles} />
                    <ViewTab
                        active={view === 'following'}
                        onPress={() => setView('following')}
                        label="Following"
                        styles={styles}
                    />
                </View>

                <View style={styles.searchRow}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search brands or discounts..."
                        placeholderTextColor={colors.textLight}
                        editable={false}
                    />
                    <Pressable style={styles.manageButton} onPress={() => router.push('/my-cards')}>
                        <Text style={styles.manageButtonText}>Manage</Text>
                    </Pressable>
                </View>

                {offersQuery.isLoading ? <LoadingGrid /> : null}

                {offersQuery.isError ? (
                    <ErrorState
                        message="Could not load card discounts."
                        onRetry={() => offersQuery.refetch()}
                    />
                ) : null}

                {!offersQuery.isLoading && !offersQuery.isError && offers.length === 0 ? (
                    <EmptyState title="No card offers found" description={emptyDescription} />
                ) : null}

                {offers.map((offer) => (
                    <CardOfferCard
                        key={offer.id}
                        offer={offer}
                        onPress={() => router.push(`/card-offer/${offer.id}`)}
                    />
                ))}

                {offersQuery.isFetchingNextPage ? <LoadingGrid /> : null}
            </ScrollView>
        </SafeAreaView>
    );
}

function ViewTab({
    active,
    onPress,
    label,
    styles,
}: {
    active: boolean;
    onPress: () => void;
    label: string;
    styles: ReturnType<typeof createStyles>;
}) {
    return (
        <Pressable
            style={[styles.viewTab, active && styles.viewTabActive]}
            onPress={onPress}
        >
            <Text style={[styles.viewTabText, active && styles.viewTabTextActive]}>{label}</Text>
        </Pressable>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        safe: {
            flex: 1,
            backgroundColor: colors.background,
        },
        content: {
            padding: spacing.xl,
            paddingBottom: TAB_BAR_INSET + spacing.xxl,
        },
        viewTabs: {
            flexDirection: 'row',
            gap: spacing.sm,
            marginBottom: spacing.lg,
        },
        viewTab: {
            flex: 1,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            paddingVertical: 10,
            alignItems: 'center',
        },
        viewTabActive: {
            backgroundColor: colors.text,
            borderColor: colors.text,
        },
        viewTabText: {
            fontSize: 12.5,
            fontWeight: '600',
            color: colors.textMuted,
        },
        viewTabTextActive: {
            color: colors.ink,
        },
        searchRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            marginBottom: spacing.lg,
        },
        searchInput: {
            flex: 1,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: spacing.lg,
            paddingVertical: 14,
            fontSize: 14,
            color: colors.text,
        },
        manageButton: {
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            paddingHorizontal: spacing.md,
            paddingVertical: 14,
        },
        manageButtonText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.text,
        },
    });
}
