import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

interface GeolocationState {
    latitude: number | null;
    longitude: number | null;
    loading: boolean;
    error: string | null;
    requestLocation: () => Promise<{ latitude: number; longitude: number } | null>;
}

export function useGeolocation(autoRequest = false): GeolocationState {
    const [latitude, setLatitude] = useState<number | null>(null);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [loading, setLoading] = useState(autoRequest);
    const [error, setError] = useState<string | null>(null);

    const requestLocation = useCallback(async (): Promise<{ latitude: number; longitude: number } | null> => {
        setLoading(true);
        setError(null);

        try {
            const { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== 'granted') {
                setError('Location permission was denied. Enable it in settings to see nearby deals.');
                setLatitude(null);
                setLongitude(null);

                return null;
            }

            const position = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            setLatitude(position.coords.latitude);
            setLongitude(position.coords.longitude);

            return {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            };
        } catch {
            setError('Could not get your location. Please try again.');
            setLatitude(null);
            setLongitude(null);

            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (autoRequest) {
            requestLocation();
        }
    }, [autoRequest, requestLocation]);

    return {
        latitude,
        longitude,
        loading,
        error,
        requestLocation,
    };
}
