import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
    createSaleIconButtonStyles,
    saleIconButtonColor,
    type SaleIconButtonSize,
} from '@/components/saleIconButtonStyles';
import { useSaleLikeToggle } from '@/hooks/useSaleLike';
import { useTheme } from '@/theme/ThemeContext';

interface LikeButtonProps {
    saleId: number;
    isLiked?: boolean;
    size?: SaleIconButtonSize;
}

export function LikeButton({ saleId, isLiked = false, size = 'md' }: LikeButtonProps) {
    const router = useRouter();
    const { colors } = useTheme();
    const like = useSaleLikeToggle(saleId);
    const [active, setActive] = useState(isLiked);
    const styles = useMemo(
        () => createSaleIconButtonStyles(colors, size, active),
        [colors, size, active],
    );
    const iconColor = saleIconButtonColor(colors, active);

    useEffect(() => {
        setActive(isLiked);
    }, [isLiked]);

    const handlePress = async () => {
        if (!like.isAuthenticated) {
            router.push('/login');

            return;
        }

        const wasLiked = active;

        try {
            setActive(!wasLiked);
            await like.toggle(wasLiked);
        } catch {
            setActive(isLiked);
        }
    };

    return (
        <Pressable
            accessibilityLabel={active ? 'Unlike sale' : 'Like sale'}
            disabled={like.isPending}
            onPress={handlePress}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
            {like.isPending ? (
                <ActivityIndicator size="small" color={iconColor} />
            ) : (
                <ThumbsUpIcon filled={active} color={iconColor} />
            )}
        </Pressable>
    );
}

function ThumbsUpIcon({ filled, color }: { filled: boolean; color: string }) {
    if (filled) {
        return (
            <Svg width={17} height={17} viewBox="0 0 24 24" fill={color}>
                <Path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
            </Svg>
        );
    }

    return (
        <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
            <Path
                d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
}
