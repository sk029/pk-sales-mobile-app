import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useCardRelationship } from '@/hooks/useCardFollow';
import { useTheme } from '@/theme/ThemeContext';
import { radius, type AppColors } from '@/theme';

interface CardRelationshipButtonsProps {
    cardId: number;
    cardName?: string;
    isFollowed?: boolean;
    isOwned?: boolean;
    compact?: boolean;
}

export function CardRelationshipButtons({
    cardId,
    cardName,
    isFollowed = false,
    isOwned = false,
    compact = false,
}: CardRelationshipButtonsProps) {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const relationship = useCardRelationship(cardId, isFollowed, isOwned);
    const [owned, setOwned] = useState(isOwned);
    const [followed, setFollowed] = useState(isFollowed);

    useEffect(() => {
        setOwned(isOwned);
        setFollowed(isFollowed);
    }, [isOwned, isFollowed]);

    if (!relationship.isAuthenticated) {
        return (
            <Pressable style={styles.loginButton} onPress={() => router.push('/login')}>
                <Text style={styles.loginButtonText}>Add card</Text>
            </Pressable>
        );
    }

    async function handleOwn() {
        try {
            if (owned) {
                await relationship.remove();
                setOwned(false);
                setFollowed(false);
                Alert.alert('Removed', 'Card removed from My Cards');
                return;
            }

            await relationship.addOwned();
            setOwned(true);
            setFollowed(true);
            Alert.alert('Added', `Added ${cardName ?? 'card'} to My Cards`);
        } catch {
            // ignore
        }
    }

    async function handleFollow() {
        if (owned) {
            return;
        }

        try {
            if (followed) {
                await relationship.remove();
                setFollowed(false);
                Alert.alert('Removed', 'Card removed from watchlist');
                return;
            }

            await relationship.addFollow();
            setFollowed(true);
            Alert.alert('Following', `Following ${cardName ?? 'card'} for deal alerts`);
        } catch {
            // ignore
        }
    }

    if (owned) {
        return (
            <Pressable
                style={styles.ownedButton}
                onPress={handleOwn}
                disabled={relationship.isPending}
            >
                <Text style={styles.ownedButtonText}>{compact ? 'Your card' : 'Your card ✓'}</Text>
            </Pressable>
        );
    }

    return (
        <View style={styles.row}>
            <Pressable
                style={styles.ownButton}
                onPress={handleOwn}
                disabled={relationship.isPending}
            >
                <Text style={styles.ownButtonText}>I have this</Text>
            </Pressable>
            <Pressable
                style={[styles.followButton, followed && styles.followButtonActive]}
                onPress={handleFollow}
                disabled={relationship.isPending}
            >
                <Text style={[styles.followButtonText, followed && styles.followButtonTextActive]}>
                    {followed ? 'Following' : 'Follow'}
                </Text>
            </Pressable>
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        loginButton: {
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card2,
            paddingHorizontal: 12,
            paddingVertical: 6,
        },
        loginButtonText: {
            fontSize: 11,
            fontWeight: '600',
            color: colors.textMuted,
        },
        ownedButton: {
            borderRadius: radius.full,
            backgroundColor: 'rgba(201, 255, 46, 0.15)',
            paddingHorizontal: 12,
            paddingVertical: 6,
        },
        ownedButtonText: {
            fontSize: 11,
            fontWeight: '600',
            color: colors.limeTxt,
        },
        row: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 6,
        },
        ownButton: {
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: 'rgba(201, 255, 46, 0.4)',
            backgroundColor: 'rgba(201, 255, 46, 0.1)',
            paddingHorizontal: 10,
            paddingVertical: 6,
        },
        ownButtonText: {
            fontSize: 10.5,
            fontWeight: '600',
            color: colors.limeTxt,
        },
        followButton: {
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card2,
            paddingHorizontal: 10,
            paddingVertical: 6,
        },
        followButtonActive: {
            backgroundColor: colors.card2,
        },
        followButtonText: {
            fontSize: 10.5,
            fontWeight: '600',
            color: colors.textMuted,
        },
        followButtonTextActive: {
            color: colors.textMuted,
        },
    });
}
