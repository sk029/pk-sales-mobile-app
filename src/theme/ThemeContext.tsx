import {
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { Appearance, type ImageSourcePropType } from 'react-native';
import { type AppColors, type ThemeMode, THEME_STORAGE_KEY, palettes } from './tokens';

const logoDark = require('../../assets/branding/brandsale-logo.png');
const logoLight = require('../../assets/branding/brandsale-logo-light.png');

export type ThemePreference = 'system' | ThemeMode;

function getSystemTheme(): ThemeMode {
    return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

function resolveTheme(preference: ThemePreference, systemTheme: ThemeMode): ThemeMode {
    return preference === 'system' ? systemTheme : preference;
}

function parseStoredPreference(stored: string | null): ThemePreference {
    if (stored === 'system' || stored === 'light' || stored === 'dark') {
        return stored;
    }

    return 'system';
}

interface ThemeContextValue {
    theme: ThemeMode;
    preference: ThemePreference;
    colors: AppColors;
    ready: boolean;
    fontsReady: boolean;
    logoSource: ImageSourcePropType;
    setPreference: (preference: ThemePreference) => void;
    /** @deprecated Use setPreference instead */
    setTheme: (theme: ThemeMode) => void;
    /** @deprecated Use setPreference instead */
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [preference, setPreferenceState] = useState<ThemePreference>('system');
    const [systemTheme, setSystemTheme] = useState<ThemeMode>(() => getSystemTheme());
    const [ready, setReady] = useState(false);

    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_500Medium,
        Inter_600SemiBold,
        Inter_700Bold,
        SpaceGrotesk_600SemiBold,
        SpaceGrotesk_700Bold,
    });

    const theme = resolveTheme(preference, systemTheme);

    useEffect(() => {
        AsyncStorage.getItem(THEME_STORAGE_KEY)
            .then((stored) => {
                setPreferenceState(parseStoredPreference(stored));
            })
            .catch(() => {
                setPreferenceState('system');
            })
            .finally(() => setReady(true));
    }, []);

    useEffect(() => {
        const subscription = Appearance.addChangeListener(({ colorScheme }) => {
            setSystemTheme(colorScheme === 'dark' ? 'dark' : 'light');
        });

        return () => subscription.remove();
    }, []);

    useEffect(() => {
        if (!ready) {
            return;
        }

        AsyncStorage.setItem(THEME_STORAGE_KEY, preference).catch(() => {
            // Ignore persistence failures.
        });
    }, [preference, ready]);

    const setPreference = useCallback((next: ThemePreference) => {
        setPreferenceState(next);
    }, []);

    const setTheme = useCallback((next: ThemeMode) => {
        setPreferenceState(next);
    }, []);

    const toggleTheme = useCallback(() => {
        setPreferenceState((current) => {
            const resolved = resolveTheme(current, systemTheme);

            return resolved === 'light' ? 'dark' : 'light';
        });
    }, [systemTheme]);

    const value = useMemo<ThemeContextValue>(
        () => ({
            theme,
            preference,
            colors: palettes[theme],
            ready,
            fontsReady: fontsLoaded,
            logoSource: theme === 'light' ? logoLight : logoDark,
            setPreference,
            setTheme,
            toggleTheme,
        }),
        [theme, preference, ready, fontsLoaded, setPreference, setTheme, toggleTheme],
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }

    return context;
}
