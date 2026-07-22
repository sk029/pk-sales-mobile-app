import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { ThumbsUpIcon } from '@/components/ThumbsUpIcon';
import { useSaleLikeToggle } from '@/hooks/useSaleLike';
import { colors } from '@/theme';

const LIKE_ACTIVE = '#e11d48';
const LIKE_INACTIVE = '#64748b';

interface LikeButtonProps {
    saleId: number;
    isLiked?: boolean;
    size?: 'sm' | 'md';
    variant?: 'overlay' | 'inline';
}

export function LikeButton({
    saleId,
    isLiked = false,
    size = 'md',
    variant = 'overlay',
}: LikeButtonProps) {
    const router = useRouter();
    const { toggle, isPending, isAuthenticated } = useSaleLikeToggle(saleId);
    const [active, setActive] = useState(isLiked);

    useEffect(() => {
        setActive(isLiked);
    }, [isLiked]);

    const handlePress = async () => {
        if (!isAuthenticated) {
            router.push('/login');

            return;
        }

        const wasLiked = active;

        try {
            setActive(!wasLiked);
            await toggle(wasLiked);
        } catch {
            setActive(isLiked);
        }
    };

    const dimension = size === 'sm' ? 32 : 36;
    const iconSize = size === 'sm' ? 16 : 18;
    const iconColor = active ? LIKE_ACTIVE : LIKE_INACTIVE;

    return (
        <Pressable
            accessibilityLabel={active ? 'Unlike sale' : 'Like sale'}
            onPress={handlePress}
            disabled={isPending}
            style={({ pressed }) => [
                variant === 'overlay' ? styles.overlayButton : styles.inlineButton,
                active && variant === 'overlay' && styles.overlayButtonActive,
                active && variant === 'inline' && styles.inlineButtonActive,
                pressed && styles.pressed,
                { width: dimension, height: dimension, borderRadius: dimension / 2 },
            ]}
        >
            {isPending ? (
                <ActivityIndicator size="small" color={active ? LIKE_ACTIVE : colors.primary} />
            ) : (
                <ThumbsUpIcon filled={active} size={iconSize} color={iconColor} />
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    overlayButton: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    overlayButtonActive: {
        backgroundColor: '#fff1f2',
    },
    inlineButton: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inlineButtonActive: {
        backgroundColor: '#fff1f2',
        borderColor: '#fecdd3',
    },
    pressed: {
        opacity: 0.85,
    },
});
