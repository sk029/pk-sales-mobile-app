import { getWebBaseUrl } from '@/utils/mediaUrl';
import { getOrCreateSessionId } from '@/utils/session';

export async function getShopSaleUrl(saleId: number): Promise<string> {
    const base = getWebBaseUrl();
    const session = await getOrCreateSessionId();

    return `${base}/go/sales/${saleId}?session=${encodeURIComponent(session)}`;
}

export async function getShopCardOfferUrl(offerId: number): Promise<string> {
    const base = getWebBaseUrl();
    const session = await getOrCreateSessionId();

    return `${base}/go/card-offers/${offerId}?session=${encodeURIComponent(session)}`;
}
