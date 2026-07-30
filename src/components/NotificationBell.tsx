import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useAuth } from '@/auth/AuthContext';
import { useUnreadNotificationCountQuery } from '@/hooks/useApi';
import { useTheme } from '@/theme/ThemeContext';
import { radius, type AppColors } from '@/theme';

export function NotificationBell() {
    const router = useRouter();
    const auth = useAuth();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const unreadQuery = useUnreadNotificationCountQuery(auth.isAuthenticated);

    if (!auth.isAuthenticated) {
        return null;
    }

    const unreadCount = unreadQuery.data ?? 0;

    return (
        <Pressable
            style={styles.button}
            onPress={() => router.push('/saved')}
            accessibilityLabel={unreadCount > 0 ? `${unreadCount} unread alerts` : 'Alerts'}
        >
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path
                    d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"
                    stroke={colors.text}
                    strokeWidth={2}
                    strokeLinecap="round"
                />
                <Path
                    d="M13.7 21a2 2 0 0 1-3.4 0"
                    stroke={colors.text}
                    strokeWidth={2}
                    strokeLinecap="round"
                />
            </Svg>
            {unreadCount > 0 ? <View style={styles.dot} /> : null}
        </Pressable>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        button: {
            width: 36,
            height: 36,
            borderRadius: radius.md,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
        },
        dot: {
            position: 'absolute',
            top: 6,
            right: 6,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.pink,
            borderWidth: 2,
            borderColor: colors.background,
        },
    });
}
