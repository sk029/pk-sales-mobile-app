import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { radius, type AppColors } from '@/theme';
import { brandGradient } from '@/utils/format';
import { resolveMediaUrl } from '@/utils/mediaUrl';

export type BrandLogoVariant = 'dark' | 'light';

type BrandLogoBrand = {
    id: string;
    name: string;
    logo_url?: string | null;
    logo_variant?: BrandLogoVariant | null;
    theme?: {
        primary_color?: string | null;
        secondary_color?: string | null;
    };
};

type BrandLogoSize = 'sm' | 'md' | 'tile' | 'saleCard' | 'story' | 'brandGrid';

interface BrandLogoProps {
    brand: BrandLogoBrand;
    size?: BrandLogoSize;
    style?: StyleProp<ViewStyle>;
}

const sizeMap: Record<Exclude<BrandLogoSize, 'story'>, number> = {
    sm: 48,
    md: 40,
    tile: 96,
    saleCard: 80,
    brandGrid: 72,
};

function resolveLogoVariant(brand: BrandLogoBrand): BrandLogoVariant {
    return brand.logo_variant === 'light' ? 'light' : 'dark';
}

function BrandLogoFallback({
    brand,
    size,
    sizeStyle,
    style,
}: {
    brand: BrandLogoBrand;
    size: BrandLogoSize;
    sizeStyle: object;
    style?: StyleProp<ViewStyle>;
}) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const initials = brand.name.slice(0, 2).toUpperCase();
    const gradient = brandGradient(
        brand.id,
        brand.theme?.primary_color,
        brand.theme?.secondary_color,
    );

    return (
        <LinearGradient
            colors={gradient.colors as [string, string, ...string[]]}
            locations={gradient.locations as [number, number, ...number[]] | undefined}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.fallback, sizeStyle, style]}
        >
            <Text
                style={[
                    styles.fallbackText,
                    (size === 'tile' || size === 'saleCard' || size === 'brandGrid') && styles.fallbackTextLg,
                ]}
            >
                {initials}
            </Text>
        </LinearGradient>
    );
}

export function BrandLogo({ brand, size = 'md', style }: BrandLogoProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const [imageFailed, setImageFailed] = useState(false);
    const dimension = size === 'story' ? undefined : sizeMap[size];
    const resolvedUrl = resolveMediaUrl(brand.logo_url);

    useEffect(() => {
        setImageFailed(false);
    }, [resolvedUrl]);

    const sizeStyle =
        size === 'story'
            ? styles.story
            : { width: dimension, height: dimension };

    if (resolvedUrl && !imageFailed) {
        const variant = resolveLogoVariant(brand);
        const tileStyle = variant === 'light' ? styles.tileLight : styles.tileDark;

        return (
            <View style={[styles.tile, tileStyle, sizeStyle, style]}>
                <Image
                    source={{ uri: resolvedUrl }}
                    style={styles.logoImage}
                    resizeMode="contain"
                    onError={() => setImageFailed(true)}
                />
            </View>
        );
    }

    return <BrandLogoFallback brand={brand} size={size} sizeStyle={sizeStyle} style={style} />;
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        tile: {
            borderRadius: radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            padding: 6,
        },
        story: {
            width: '100%',
            height: '100%',
            borderRadius: 19,
            padding: 4,
        },
        tileDark: {
            backgroundColor: colors.white,
            borderWidth: 1,
            borderColor: 'rgba(0,0,0,0.1)',
        },
        tileLight: {
            backgroundColor: '#1a1a24',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.1)',
        },
        logoImage: {
            width: '100%',
            height: '100%',
        },
        fallback: {
            borderRadius: radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
        },
        fallbackText: {
            color: colors.white,
            fontSize: 11,
            fontWeight: '700',
        },
        fallbackTextLg: {
            fontSize: 16,
        },
    });
}
