import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_STORAGE_KEY = 'brandsale_session_id';

let cachedSessionId: string | null = null;

function generateUuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
        const random = (Math.random() * 16) | 0;
        const value = char === 'x' ? random : (random & 0x3) | 0x8;

        return value.toString(16);
    });
}

export async function getOrCreateSessionId(): Promise<string> {
    if (cachedSessionId) {
        return cachedSessionId;
    }

    try {
        const existing = await AsyncStorage.getItem(SESSION_STORAGE_KEY);

        if (existing) {
            cachedSessionId = existing;

            return existing;
        }
    } catch {
        // Fall through to generate a new session id.
    }

    const sessionId = generateUuid();
    cachedSessionId = sessionId;

    AsyncStorage.setItem(SESSION_STORAGE_KEY, sessionId).catch(() => {
        // Ignore persistence failures.
    });

    return sessionId;
}
