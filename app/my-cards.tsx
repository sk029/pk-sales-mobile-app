import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardRelationshipButtons } from '@/components/CardRelationshipButtons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, LoadingGrid } from '@/components/States';
import { useAuth } from '@/auth/AuthContext';
import { useBankCardsQuery, useBanksQuery, useMyCardsQuery, useWatchlistCardsQuery } from '@/hooks/useApi';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, type AppColors } from '@/theme';

type Tab = 'owned' | 'following';

export default function MyCardsScreen() {
    const router = useRouter();
    const auth = useAuth();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const [tab, setTab] = useState<Tab>('owned');
    const [bankId, setBankId] = useState<number | null>(null);

    const ownedQuery = useMyCardsQuery(auth.isAuthenticated);
    const watchlistQuery = useWatchlistCardsQuery(auth.isAuthenticated);
    const banksQuery = useBanksQuery();
    const bankCardsQuery = useBankCardsQuery(bankId ?? undefined);

    const ownedCards = ownedQuery.data ?? [];
    const watchlistCards = watchlistQuery.data ?? [];
    const activeCards = tab === 'owned' ? ownedCards : watchlistCards;
    const isLoading = tab === 'owned' ? ownedQuery.isLoading : watchlistQuery.isLoading;

    if (!auth.isAuthenticated) {
        return (
            <SafeAreaView style={styles.safe} edges={['top']}>
                <ScrollView contentContainerStyle={styles.content}>
                    <Pressable onPress={() => router.back()}>
                        <Text style={styles.backLink}>← Back</Text>
                    </Pressable>
                    <EmptyState
                        title="Sign in to manage your cards"
                        description="Add cards you own for personalized discounts, or follow cards you want to track."
                    />
                    <Pressable style={styles.primaryButton} onPress={() => router.push('/login')}>
                        <Text style={styles.primaryButtonText}>Sign in</Text>
                    </Pressable>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <Pressable onPress={() => router.back()}>
                    <Text style={styles.backLink}>← Back</Text>
                </Pressable>

                <ScreenHeader
                    title="My cards"
                    subtitle="Cards you own and cards you follow"
                />

                <View style={styles.tabs}>
                    <TabButton
                        active={tab === 'owned'}
                        onPress={() => setTab('owned')}
                        label={`My cards (${ownedCards.length})`}
                        styles={styles}
                    />
                    <TabButton
                        active={tab === 'following'}
                        onPress={() => setTab('following')}
                        label={`Following (${watchlistCards.length})`}
                        styles={styles}
                    />
                </View>

                {isLoading ? <LoadingGrid /> : null}

                {!isLoading && activeCards.length === 0 ? (
                    <EmptyState
                        title={tab === 'owned' ? 'No cards added yet' : 'No cards on your watchlist'}
                        description={
                            tab === 'owned'
                                ? 'Add the bank cards you physically own to see personalized discounts while browsing.'
                                : 'Follow cards you are considering or want to monitor for new deals.'
                        }
                    />
                ) : null}

                {activeCards.map((card) => (
                    <View key={card.id} style={styles.cardRow}>
                        <View style={styles.cardMeta}>
                            <Text style={styles.cardName}>{card.name}</Text>
                            <Text style={styles.cardBank}>
                                {card.bank?.short_code} · {card.card_kind_label} · {card.network_label}
                            </Text>
                        </View>
                        <CardRelationshipButtons
                            cardId={card.id}
                            cardName={card.name}
                            isFollowed={card.is_followed}
                            isOwned={card.is_owned}
                        />
                    </View>
                ))}

                <View style={styles.addSection}>
                    <Text style={styles.addTitle}>Add a card</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bankScroll}>
                        {(banksQuery.data ?? []).map((bank) => (
                            <Pressable
                                key={bank.id}
                                style={[styles.bankChip, bankId === bank.id && styles.bankChipActive]}
                                onPress={() => setBankId(bank.id)}
                            >
                                <Text
                                    style={[
                                        styles.bankChipText,
                                        bankId === bank.id && styles.bankChipTextActive,
                                    ]}
                                >
                                    {bank.short_code}
                                </Text>
                            </Pressable>
                        ))}
                    </ScrollView>

                    {bankId ? (
                        <View style={styles.availableCards}>
                            {(bankCardsQuery.data ?? []).map((card) => (
                                <View key={card.id} style={styles.cardRow}>
                                    <View style={styles.cardMeta}>
                                        <Text style={styles.cardName}>{card.name}</Text>
                                        <Text style={styles.cardBank}>{card.card_kind_label}</Text>
                                    </View>
                                    <CardRelationshipButtons
                                        cardId={card.id}
                                        cardName={card.name}
                                        isFollowed={card.is_followed}
                                        isOwned={card.is_owned}
                                    />
                                </View>
                            ))}
                        </View>
                    ) : null}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function TabButton({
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
        <Pressable style={[styles.tab, active && styles.tabActive]} onPress={onPress}>
            <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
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
            paddingBottom: spacing.xxl * 2,
            gap: spacing.lg,
        },
        backLink: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.limeTxt,
        },
        tabs: {
            flexDirection: 'row',
            gap: spacing.sm,
        },
        tab: {
            flex: 1,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            paddingVertical: 10,
            alignItems: 'center',
        },
        tabActive: {
            backgroundColor: colors.text,
            borderColor: colors.text,
        },
        tabText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.textMuted,
        },
        tabTextActive: {
            color: colors.ink,
        },
        cardRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: spacing.md,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            padding: spacing.lg,
        },
        cardMeta: {
            flex: 1,
            minWidth: 0,
        },
        cardName: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        cardBank: {
            fontSize: 12,
            color: colors.textMuted,
            marginTop: 2,
        },
        addSection: {
            gap: spacing.md,
            marginTop: spacing.lg,
        },
        addTitle: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
        },
        bankScroll: {
            flexGrow: 0,
        },
        bankChip: {
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            paddingHorizontal: 14,
            paddingVertical: 8,
            marginRight: spacing.sm,
        },
        bankChipActive: {
            backgroundColor: colors.lime,
            borderColor: colors.lime,
        },
        bankChipText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.textMuted,
        },
        bankChipTextActive: {
            color: colors.limeInk,
        },
        availableCards: {
            gap: spacing.sm,
        },
        primaryButton: {
            backgroundColor: colors.lime,
            borderRadius: radius.md,
            paddingVertical: spacing.lg,
            alignItems: 'center',
        },
        primaryButtonText: {
            color: colors.onPrimary,
            fontSize: 14,
            fontWeight: '700',
        },
    });
}
