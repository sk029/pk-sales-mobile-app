import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import type { Branch } from '@/api/types';
import { brandAccentColor } from '@/utils/format';
import { useTheme } from '@/theme/ThemeContext';
import { radius, type AppColors } from '@/theme';

interface NearbyMapProps {
    latitude: number;
    longitude: number;
    branches: Branch[];
    onBranchPress?: (branch: Branch) => void;
}

export function NearbyMap({ latitude, longitude, branches, onBranchPress }: NearbyMapProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const mapped = branches.filter(
        (branch) => branch.lat !== undefined && branch.lng !== undefined,
    );

    return (
        <View style={styles.wrap}>
            <MapView
                style={styles.map}
                provider={PROVIDER_DEFAULT}
                initialRegion={{
                    latitude,
                    longitude,
                    latitudeDelta: 0.08,
                    longitudeDelta: 0.08,
                }}
                showsUserLocation={false}
                showsMyLocationButton={false}
                toolbarEnabled={false}
            >
                <Circle
                    center={{ latitude, longitude }}
                    radius={90}
                    strokeColor={colors.lime}
                    strokeWidth={3}
                    fillColor="rgba(201, 255, 46, 0.35)"
                />
                <Marker
                    coordinate={{ latitude, longitude }}
                    pinColor={colors.lime}
                    title="You are here"
                    tracksViewChanges={false}
                />

                {mapped.map((branch) => (
                    <Marker
                        key={branch.id}
                        coordinate={{ latitude: branch.lat as number, longitude: branch.lng as number }}
                        pinColor={brandAccentColor(branch.brand?.primary_color)}
                        title={branch.brand?.name ?? 'Store'}
                        description={[
                            branch.name,
                            branch.area,
                            branch.distance_km !== undefined
                                ? `${branch.distance_km.toFixed(1)} km away`
                                : null,
                        ]
                            .filter(Boolean)
                            .join(' · ')}
                        onPress={() => onBranchPress?.(branch)}
                        tracksViewChanges={false}
                    />
                ))}
            </MapView>
        </View>
    );
}

export function NearbyMapSkeleton() {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={[styles.wrap, styles.skeleton]}>
            <Text style={styles.skeletonText}>Loading map…</Text>
        </View>
    );
}

function createStyles(colors: AppColors) {
    return StyleSheet.create({
        wrap: {
            height: 340,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            overflow: 'hidden',
            backgroundColor: colors.card,
        },
        map: {
            flex: 1,
        },
        skeleton: {
            alignItems: 'center',
            justifyContent: 'center',
        },
        skeletonText: {
            color: colors.textMuted,
            fontSize: 13,
            fontWeight: '600',
        },
    });
}
