import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
    createSaleIconButtonStyles,
    saleIconButtonColor,
    type SaleIconButtonSize,
} from '@/components/saleIconButtonStyles';
import { useSaleSaveToggle } from '@/hooks/useSavedSale';
import { useTheme } from '@/theme/ThemeContext';

interface SaveButtonProps {
    saleId: number;
    isSaved?: boolean;
    size?: SaleIconButtonSize;
}

export function SaveButton({ saleId, isSaved = false, size = 'md' }: SaveButtonProps) {
    const router = useRouter();
    const { colors } = useTheme();
    const { toggle, isPending, isAuthenticated } = useSaleSaveToggle(saleId);
    const [active, setActive] = useState(isSaved);
    const styles = useMemo(
        () => createSaleIconButtonStyles(colors, size, active),
        [colors, size, active],
    );
    const iconColor = saleIconButtonColor(colors, active);

    useEffect(() => {
        setActive(isSaved);
    }, [isSaved]);

    const handlePress = async () => {
        if (!isAuthenticated) {
            router.push('/login');

            return;
        }

        const wasSaved = active;

        try {
            setActive(!wasSaved);
            await toggle(wasSaved);
        } catch {
            setActive(isSaved);
        }
    };

    return (
        <Pressable
            accessibilityLabel={active ? 'Remove from saved deals' : 'Save this deal'}
            onPress={handlePress}
            disabled={isPending}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
            {isPending ? (
                <ActivityIndicator size="small" color={iconColor} />
            ) : (
                <BookmarkIcon filled={active} color={iconColor} />
            )}
        </Pressable>
    );
}

function BookmarkIcon({ filled, color }: { filled: boolean; color: string }) {
    return (
        <Svg width={17} height={17} viewBox="0 0 24 24" fill={filled ? color : 'none'}>
            <Path
                d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.2-7 4.2V4.5a1 1 0 0 1 1-1Z"
                stroke={color}
                strokeWidth={2}
                strokeLinejoin="round"
            />
        </Svg>
    );
}
