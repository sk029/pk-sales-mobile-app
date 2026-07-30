import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSaleSaveToggle } from '@/hooks/useSavedSale';
import { useTheme } from '@/theme/ThemeContext';
import { radius, type AppColors } from '@/theme';

interface ReminderButtonProps {
    saleId: number;
    isSaved?: boolean;
}

/**
 * Matches PWA ReminderButton: toggles saved sale as the reminder.
 * Native push (FCM/APNs) is not wired yet — save still drives end-of-sale alerts server-side.
 */
export function ReminderButton({ saleId, isSaved = false }: ReminderButtonProps) {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const save = useSaleSaveToggle(saleId);
    const [active, setActive] = useState(isSaved);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        setActive(isSaved);
    }, [isSaved]);

    const handlePress = async () => {
        if (!save.isAuthenticated) {
            Alert.alert('Sign in required', 'Sign in to set a reminder for this sale.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign in', onPress: () => router.push('/login') },
            ]);

            return;
        }

        if (busy || save.isPending) {
            return;
        }

        setBusy(true);

        try {
            if (active) {
                await save.toggle(true);
                setActive(false);
                Alert.alert('Reminder removed');

                return;
            }

            await save.toggle(false);
            setActive(true);
            Alert.alert('Reminder set', "We'll alert you before this sale ends.");
        } catch {
            Alert.alert('Could not update reminder', 'Please try again.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <Pressable
            accessibilityLabel={active ? 'Remove reminder' : 'Get reminder'}
            onPress={handlePress}
            disabled={busy || save.isPending}
            style={[styles.button, (busy || save.isPending) && styles.disabled]}
        >
            {busy || save.isPending ? (
                <ActivityIndicator size="small" color={active ? colors.lime : colors.text} />
            ) : (
                <BellIcon filled={active} color={active ? colors.lime : colors.text} />
            )}
        </Pressable>
    );
}

function BellIcon({ filled, color }: { filled: boolean; color: string }) {
    return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill={filled ? color : 'none'}>
            <Path
                d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"
                stroke={color}
                strokeWidth={1.8}
                strokeLinecap="round"
            />
            <Path d="M13.7 21a2 2 0 0 1-3.4 0" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        button: {
            width: 54,
            height: 54,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
        },
        disabled: {
            opacity: 0.6,
        },
    });
}
