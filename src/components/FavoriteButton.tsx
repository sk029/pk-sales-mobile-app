import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useBrandFavoriteToggle } from '@/hooks/useFavorite';
import { useTheme } from '@/theme/ThemeContext';
import { radius, type AppColors } from '@/theme';

interface FavoriteButtonProps {
    brandId: string;
    brandName?: string;
    isFavorited?: boolean;
    variant?: 'icon' | 'pill';
    surface?: 'glass' | 'card';
}

export function FavoriteButton({
    brandId,
    brandName,
    isFavorited = false,
    variant = 'icon',
    surface = 'glass',
}: FavoriteButtonProps) {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const { toggle, isPending, isAuthenticated } = useBrandFavoriteToggle(brandId);
    const [active, setActive] = useState(isFavorited);

    useEffect(() => {
        setActive(isFavorited);
    }, [isFavorited]);

    const followLabel = brandName
        ? `Follow ${brandName} for sale alerts`
        : 'Follow brand for sale alerts';
    const unfollowLabel = brandName ? `Unfollow ${brandName}` : 'Unfollow brand';

    const handlePress = async () => {
        if (!isAuthenticated) {
            router.push('/login');

            return;
        }

        try {
            const next = !active;
            setActive(next);
            await toggle(active);
        } catch {
            setActive(isFavorited);
        }
    };

    if (variant === 'pill') {
        return (
            <Pressable
                accessibilityLabel={active ? unfollowLabel : followLabel}
                onPress={handlePress}
                disabled={isPending}
                style={[styles.pill, active ? styles.pillActive : styles.pillIdle]}
            >
                {isPending ? (
                    <ActivityIndicator size="small" color={active ? colors.limeInk : colors.text} />
                ) : (
                    <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {active ? 'Following' : '+ Follow'}
                    </Text>
                )}
            </Pressable>
        );
    }

    const iconColor = active ? colors.pink : colors.textMuted;

    return (
        <Pressable
            accessibilityLabel={active ? unfollowLabel : followLabel}
            onPress={handlePress}
            disabled={isPending}
            style={({ pressed }) => [
                styles.iconButton,
                active ? styles.iconButtonActive : styles.iconButtonIdle,
                surface === 'glass' && !active ? styles.iconButtonGlass : null,
                pressed && styles.pressed,
            ]}
        >
            {isPending ? (
                <ActivityIndicator size="small" color={iconColor} />
            ) : (
                <HeartIcon filled={active} color={iconColor} />
            )}
        </Pressable>
    );
}

function HeartIcon({ filled, color }: { filled: boolean; color: string }) {
    return (
        <Svg width={17} height={17} viewBox="0 0 24 24" fill={filled ? color : 'none'}>
            <Path
                d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"
                stroke={color}
                strokeWidth={2}
            />
        </Svg>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        iconButton: {
            width: 36,
            height: 36,
            borderRadius: radius.md,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
        },
        iconButtonIdle: {
            borderColor: colors.border,
            backgroundColor: colors.surface,
        },
        iconButtonActive: {
            borderColor: 'rgba(255, 77, 141, 0.3)',
            backgroundColor: 'rgba(255, 77, 141, 0.1)',
        },
        iconButtonGlass: {
            backgroundColor: colors.overlay,
            borderColor: colors.border,
        },
        pressed: {
            opacity: 0.85,
        },
        pill: {
            borderRadius: radius.full,
            paddingHorizontal: 14,
            paddingVertical: 6,
        },
        pillIdle: {
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: 'transparent',
        },
        pillActive: {
            backgroundColor: colors.lime,
        },
        pillText: {
            fontSize: 12.5,
            fontWeight: '700',
            color: colors.text,
        },
        pillTextActive: {
            color: colors.limeInk,
        },
    });
}
