import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SaleCard } from '@/components/SaleCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, LoadingGrid } from '@/components/States';
import { useNearbySalesQuery } from '@/hooks/useApi';
import { useGeolocation } from '@/hooks/useGeolocation';
import { colors, radius, spacing } from '@/theme';

export default function NearbyScreen() {
    const router = useRouter();
    const geo = useGeolocation(true);
    const nearbyQuery = useNearbySalesQuery(geo.latitude, geo.longitude);
    const sales = nearbyQuery.data?.pages.flatMap((page) => page.data) ?? [];

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                <ScreenHeader
                    title="Near Me"
                    subtitle="Sales from brands with stores nearby"
                />

                {geo.loading || nearbyQuery.isLoading ? <LoadingGrid /> : null}

                {geo.error ? (
                    <>
                        <EmptyState title="Location needed" description={geo.error} />
                        <Pressable style={styles.primaryButton} onPress={geo.requestLocation}>
                            <Text style={styles.primaryButtonText}>Enable location</Text>
                        </Pressable>
                    </>
                ) : null}

                {!geo.loading && !geo.error && geo.latitude === null ? (
                    <>
                        <EmptyState
                            title="Find deals nearby"
                            description="Allow location access to see sales from brands with stores close to you."
                        />
                        <Pressable style={styles.primaryButton} onPress={geo.requestLocation}>
                            <Text style={styles.primaryButtonText}>Use my location</Text>
                        </Pressable>
                    </>
                ) : null}

                {nearbyQuery.isError ? (
                    <ErrorState
                        message="Could not load nearby sales."
                        onRetry={() => nearbyQuery.refetch()}
                    />
                ) : null}

                {!nearbyQuery.isLoading &&
                !nearbyQuery.isError &&
                geo.latitude !== null &&
                sales.length === 0 ? (
                    <EmptyState
                        title="No nearby deals"
                        description="Try increasing your search radius or check back later."
                    />
                ) : null}

                {sales.map((sale) => (
                    <SaleCard
                        key={sale.id}
                        sale={sale}
                        showDistance
                        onPress={() => router.push(`/sale/${sale.id}`)}
                    />
                ))}

                {nearbyQuery.hasNextPage ? (
                    <Pressable
                        style={styles.secondaryButton}
                        onPress={() => nearbyQuery.fetchNextPage()}
                        disabled={nearbyQuery.isFetchingNextPage}
                    >
                        <Text style={styles.secondaryButtonText}>
                            {nearbyQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
                        </Text>
                    </Pressable>
                ) : null}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: spacing.xl,
        paddingBottom: spacing.xxl * 2,
    },
    primaryButton: {
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '700',
    },
    secondaryButton: {
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
        marginTop: spacing.md,
    },
    secondaryButtonText: {
        color: colors.text,
        fontSize: 14,
        fontWeight: '600',
    },
});
