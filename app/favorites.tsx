import { Redirect } from 'expo-router';

/** Legacy route — Saved tab is the PWA-equivalent hub. */
export default function FavoritesRedirect() {
    return <Redirect href="/saved" />;
}
