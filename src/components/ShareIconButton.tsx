import { useMemo, useState } from 'react';
import { Pressable } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { recordAnalyticsEvent } from '@/api/endpoints';
import {
    createSaleIconButtonStyles,
    saleIconButtonColor,
    type SaleIconButtonSize,
} from '@/components/saleIconButtonStyles';
import { useTheme } from '@/theme/ThemeContext';
import { shareContent } from '@/utils/share';

interface ShareIconButtonProps {
    title: string;
    text: string;
    url?: string;
    saleId?: number;
    cardOfferId?: number;
    size?: SaleIconButtonSize;
}

export function ShareIconButton({
    title,
    text,
    url,
    saleId,
    cardOfferId,
    size = 'md',
}: ShareIconButtonProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createSaleIconButtonStyles(colors, size), [colors, size]);
    const iconColor = saleIconButtonColor(colors);
    const [sharing, setSharing] = useState(false);

    const handlePress = async () => {
        setSharing(true);

        try {
            const shared = await shareContent({ title, text, url });

            if (shared && saleId !== undefined) {
                recordAnalyticsEvent({ event_type: 'sale_share', sale_id: saleId }).catch(() => {});
            } else if (shared && cardOfferId !== undefined) {
                recordAnalyticsEvent({ event_type: 'sale_share', card_offer_id: cardOfferId }).catch(
                    () => {},
                );
            }
        } finally {
            setSharing(false);
        }
    };

    return (
        <Pressable
            accessibilityLabel="Share deal"
            disabled={sharing}
            onPress={handlePress}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Path
                    d="m22 2-7 20-4-9-9-4 20-7Z"
                    stroke={iconColor}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <Path
                    d="M22 2 11 13"
                    stroke={iconColor}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
        </Pressable>
    );
}
