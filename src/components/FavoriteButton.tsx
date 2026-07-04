import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useBrandFavoriteToggle } from '@/hooks/useFavorite';
import { colors, radius } from '@/theme';

interface FavoriteButtonProps {
    brandId: string;
    brandName: string;
    isFavorited?: boolean;
    size?: 'sm' | 'md';
}

export function FavoriteButton({
    brandId,
    brandName,
    isFavorited = false,
    size = 'md',
}: FavoriteButtonProps) {
    const router = useRouter();
    const { toggle, isPending, isAuthenticated } = useBrandFavoriteToggle(brandId);
    const [active, setActive] = useState(isFavorited);

    useEffect(() => {
        setActive(isFavorited);
    }, [isFavorited]);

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

    const dimension = size === 'sm' ? 32 : 36;

    return (
        <Pressable
            accessibilityLabel={active ? `Unfollow ${brandName}` : `Follow ${brandName}`}
            onPress={handlePress}
            disabled={isPending}
            style={[
                styles.button,
                { width: dimension, height: dimension, borderRadius: dimension / 2 },
            ]}
        >
            {isPending ? (
                <ActivityIndicator size="small" color={colors.primary} />
            ) : (
                <Text style={[styles.icon, active && styles.iconActive]}>{active ? '♥' : '♡'}</Text>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    icon: {
        fontSize: 18,
        color: colors.textMuted,
    },
    iconActive: {
        color: '#e11d48',
    },
});
