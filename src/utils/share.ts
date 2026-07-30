import { Share } from 'react-native';
import { recordAnalyticsEvent } from '@/api/endpoints';
import { getWebBaseUrl } from '@/utils/mediaUrl';

interface SaleShareInput {
    id: number;
    discount_text: string | null;
    discount_pct_max: number | null;
    brand: {
        name: string;
    };
}

export function getSaleShareUrl(saleId: number): string {
    const base = getWebBaseUrl();

    return `${base}/sales/${saleId}`;
}

export function getSaleShareContent(sale: SaleShareInput): { title: string; text: string } {
    const title = `${sale.brand.name} — ${sale.discount_text ?? 'Sale'}`;
    const text = sale.discount_pct_max
        ? `Up to ${sale.discount_pct_max}% off at ${sale.brand.name}`
        : `Check out this deal at ${sale.brand.name}`;

    return { title, text };
}

export async function shareContent(options: {
    title: string;
    text: string;
    url?: string;
}): Promise<boolean> {
    const url = options.url ?? getWebBaseUrl();
    const message = url ? `${options.text}\n${url}` : options.text;

    const result = await Share.share({
        title: options.title,
        message,
    });

    return result.action !== Share.dismissedAction;
}

export async function shareSale(sale: SaleShareInput): Promise<void> {
    const { title, text } = getSaleShareContent(sale);
    const url = getSaleShareUrl(sale.id);
    const shared = await shareContent({ title, text, url });

    if (shared) {
        recordAnalyticsEvent({ event_type: 'sale_share', sale_id: sale.id }).catch(() => {});
    }
}

interface CardOfferShareInput {
    id: number;
    discount_text: string;
    discount_percent: number | null;
    brand: { name: string } | null;
}

export function getCardOfferShareUrl(offerId: number): string {
    const base = getWebBaseUrl();

    return `${base}/card-offers/${offerId}`;
}

export function getCardOfferShareContent(offer: CardOfferShareInput): { title: string; text: string } {
    const brandName = offer.brand?.name ?? 'Brand';
    const title = `${brandName} — ${offer.discount_text}`;
    const text = offer.discount_percent
        ? `${offer.discount_percent}% off at ${brandName} with your card`
        : `Card discount at ${brandName}`;

    return { title, text };
}

export async function shareCardOffer(offer: CardOfferShareInput): Promise<void> {
    const { title, text } = getCardOfferShareContent(offer);
    const url = getCardOfferShareUrl(offer.id);
    const shared = await shareContent({ title, text, url });

    if (shared) {
        recordAnalyticsEvent({ event_type: 'sale_share', card_offer_id: offer.id }).catch(() => {});
    }
}
