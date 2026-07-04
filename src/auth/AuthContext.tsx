import * as SecureStore from 'expo-secure-store';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { ApiError, getAuthToken, setAuthToken } from '@/api/client';
import { fetchMe, login as loginRequest, logout as logoutRequest, register as registerRequest } from '@/api/endpoints';
import type { ApiUser } from '@/api/types';

interface AuthContextValue {
    user: ApiUser | null;
    loading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string, passwordConfirmation: string) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USER_STORAGE_KEY = 'pk_sales_user';

async function readStoredUser(): Promise<ApiUser | null> {
    const raw = await SecureStore.getItemAsync(USER_STORAGE_KEY);

    if (!raw) {
        return null;
    }

    try {
        return JSON.parse(raw) as ApiUser;
    } catch {
        return null;
    }
}

async function storeUser(user: ApiUser | null): Promise<void> {
    if (user === null) {
        await SecureStore.deleteItemAsync(USER_STORAGE_KEY);
    } else {
        await SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(user));
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<ApiUser | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        const token = await getAuthToken();

        if (!token) {
            setUser(null);
            await storeUser(null);

            return;
        }

        try {
            const response = await fetchMe();
            setUser(response.data);
            await storeUser(response.data);
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                await setAuthToken(null);
                setUser(null);
                await storeUser(null);
            }
        }
    }, []);

    useEffect(() => {
        readStoredUser()
            .then((stored) => {
                if (stored) {
                    setUser(stored);
                }
            })
            .finally(() => {
                refreshUser().finally(() => setLoading(false));
            });
    }, [refreshUser]);

    const login = useCallback(async (email: string, password: string) => {
        const response = await loginRequest(email, password);
        await setAuthToken(response.token);
        setUser(response.user);
        await storeUser(response.user);
    }, []);

    const register = useCallback(
        async (name: string, email: string, password: string, passwordConfirmation: string) => {
            const response = await registerRequest(name, email, password, passwordConfirmation);
            await setAuthToken(response.token);
            setUser(response.user);
            await storeUser(response.user);
        },
        [],
    );

    const logout = useCallback(async () => {
        try {
            await logoutRequest();
        } catch {
            // Clear local session even if API logout fails.
        }

        await setAuthToken(null);
        setUser(null);
        await storeUser(null);
    }, []);

    const value = useMemo(
        () => ({
            user,
            loading,
            isAuthenticated: user !== null,
            login,
            register,
            logout,
            refreshUser,
        }),
        [user, loading, login, register, logout, refreshUser],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }

    return context;
}
