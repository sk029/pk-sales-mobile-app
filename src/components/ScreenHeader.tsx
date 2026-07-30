import { ReactNode, useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, spacing, type AppColors } from '@/theme';

interface ScreenHeaderProps {
    title: string;
    subtitle?: string;
    action?: ReactNode;
    /** Show BrandSale wordmark above the title (PWA AppShell). Default true. */
    showLogo?: boolean;
}

export function ScreenHeader({ title, subtitle, action, showLogo = true }: ScreenHeaderProps) {
    const { colors, logoSource } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.wrap}>
            {showLogo ? (
                <View style={styles.brandRow}>
                    <Image
                        source={logoSource}
                        style={styles.logo}
                        resizeMode="contain"
                        accessibilityLabel="BrandSale"
                    />
                    {action ? <View style={styles.action}>{action}</View> : null}
                </View>
            ) : null}

            <View style={styles.header}>
                <View style={styles.textWrap}>
                    <Text style={styles.title}>{title}</Text>
                    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
                </View>
                {!showLogo && action ? action : null}
            </View>
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        wrap: {
            marginBottom: spacing.lg,
            gap: spacing.sm,
        },
        brandRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: spacing.md,
            minHeight: 48,
        },
        logo: {
            height: 48,
            width: undefined,
            aspectRatio: 3.2,
            maxWidth: 180,
        },
        action: {
            flexShrink: 0,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: spacing.md,
        },
        textWrap: {
            flex: 1,
            gap: spacing.xs,
        },
        title: {
            fontSize: 24,
            fontWeight: '700',
            color: colors.text,
            fontFamily: fonts.headingBold,
            letterSpacing: -0.3,
        },
        subtitle: {
            fontSize: 14,
            color: colors.textMuted,
            lineHeight: 20,
            fontFamily: fonts.sans,
        },
    });
}
