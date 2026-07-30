import { Platform } from 'react-native';
import { apiFetch } from './client';
import { unwrapItem, unwrapList, unwrapPaginated } from './unwrap';
import type {
    AppNotification,
    AuthResponse,
    Bank,
    BankCard,
    Brand,
    Branch,
    CardOffer,
    City,
    MeResponse,
    PaginatedResponse,
    Sale,
} from './types';

export type SalesSort = 'latest' | 'ending_soon' | 'discount' | 'popular';

export interface SalesQuery {
    page?: number;
    per_page?: number;
    brand_id?: string;
    brand_ids?: string[];
    city_id?: number;
    branch_id?: number;
    category?: string;
    search?: string;
    sort?: SalesSort;
    favorited_only?: boolean;
    latitude?: number;
    longitude?: number;
    radius?: number;
}

export type CardOffersSort = 'latest' | 'ending_soon' | 'discount';

export interface BrandsQuery {
    has_card_offers?: boolean;
    bank_id?: number;
    bank_card_id?: number;
    card_kind?: 'credit' | 'debit';
    followed_cards_only?: boolean;
    owned_cards_only?: boolean;
}

export interface CardOffersQuery {
    page?: number;
    per_page?: number;
    bank_id?: number;
    bank_card_id?: number;
    brand_id?: string;
    card_kind?: 'credit' | 'debit';
    category?: string;
    search?: string;
    sort?: CardOffersSort;
    followed_only?: boolean;
    owned_only?: boolean;
}

function deviceName(): string {
    return Platform.OS === 'ios' ? 'expo-ios' : 'expo-android';
}

function buildSalesParams(query: SalesQuery): URLSearchParams {
    const params = new URLSearchParams();

    if (query.page) {
        params.set('page', String(query.page));
    }

    if (query.per_page) {
        params.set('per_page', String(query.per_page));
    }

    if (query.brand_ids?.length) {
        query.brand_ids.forEach((brandId) => {
            params.append('brand_ids[]', brandId);
        });
    } else if (query.brand_id) {
        params.set('brand_id', query.brand_id);
    }

    if (query.city_id) {
        params.set('city_id', String(query.city_id));
    }

    if (query.branch_id) {
        params.set('branch_id', String(query.branch_id));
    }

    if (query.category) {
        params.set('category', query.category);
    }

    if (query.search) {
        params.set('search', query.search);
    }

    if (query.sort && query.sort !== 'latest') {
        params.set('sort', query.sort);
    }

    if (query.favorited_only) {
        params.set('favorited_only', '1');
    }

    if (query.latitude !== undefined) {
        params.set('latitude', String(query.latitude));
    }

    if (query.longitude !== undefined) {
        params.set('longitude', String(query.longitude));
    }

    if (query.radius !== undefined) {
        params.set('radius', String(query.radius));
    }

    return params;
}

function buildBrandsParams(query: BrandsQuery): URLSearchParams {
    const params = new URLSearchParams();

    if (query.has_card_offers) {
        params.set('has_card_offers', '1');
    }

    if (query.bank_id) {
        params.set('bank_id', String(query.bank_id));
    }

    if (query.bank_card_id) {
        params.set('bank_card_id', String(query.bank_card_id));
    }

    if (query.card_kind) {
        params.set('card_kind', query.card_kind);
    }

    if (query.owned_cards_only) {
        params.set('owned_cards_only', '1');
    }

    if (query.followed_cards_only) {
        params.set('followed_cards_only', '1');
    }

    return params;
}

function buildCardOffersParams(query: CardOffersQuery): URLSearchParams {
    const params = new URLSearchParams();

    if (query.page) {
        params.set('page', String(query.page));
    }

    if (query.per_page) {
        params.set('per_page', String(query.per_page));
    }

    if (query.bank_id) {
        params.set('bank_id', String(query.bank_id));
    }

    if (query.bank_card_id) {
        params.set('bank_card_id', String(query.bank_card_id));
    }

    if (query.brand_id) {
        params.set('brand_id', query.brand_id);
    }

    if (query.card_kind) {
        params.set('card_kind', query.card_kind);
    }

    if (query.category) {
        params.set('category', query.category);
    }

    if (query.search) {
        params.set('search', query.search);
    }

    if (query.sort && query.sort !== 'latest') {
        params.set('sort', query.sort);
    }

    if (query.followed_only) {
        params.set('followed_only', '1');
    }

    if (query.owned_only) {
        params.set('owned_only', '1');
    }

    return params;
}

export function fetchSales(query: SalesQuery = {}): Promise<PaginatedResponse<Sale>> {
    const params = buildSalesParams(query);
    const suffix = params.toString() ? `?${params.toString()}` : '';

    return apiFetch<unknown>(`/sales${suffix}`).then((response) => unwrapPaginated<Sale>(response, 'sales list'));
}

export function fetchSale(id: number): Promise<Sale> {
    return apiFetch<unknown>(`/sales/${id}`).then((response) => unwrapItem<Sale>(response, 'sale'));
}

export function fetchDealOfTheDay(): Promise<Sale | null> {
    return apiFetch<unknown>('/sales/deal-of-the-day').then((response) => {
        const item = unwrapItem<Sale | null>(response, 'deal of the day');
        return item ?? null;
    });
}

export function fetchNearbySales(
    latitude: number,
    longitude: number,
    radius = 15,
    query: Omit<SalesQuery, 'latitude' | 'longitude' | 'radius'> = {},
): Promise<PaginatedResponse<Sale>> {
    const params = buildSalesParams({
        ...query,
        latitude,
        longitude,
        radius,
    });

    return apiFetch<unknown>(`/sales/nearby?${params.toString()}`).then((response) =>
        unwrapPaginated<Sale>(response, 'nearby sales'),
    );
}

export function fetchBrands(query: BrandsQuery = {}): Promise<Brand[]> {
    const params = buildBrandsParams(query);
    const suffix = params.toString() ? `?${params.toString()}` : '';

    return apiFetch<unknown>(`/brands${suffix}`).then((response) => unwrapList<Brand>(response, 'brands'));
}

export function fetchBanks(): Promise<Bank[]> {
    return apiFetch<unknown>('/banks').then((response) => unwrapList<Bank>(response, 'banks'));
}

export function fetchBankCards(bankId?: number, cardKind?: 'credit' | 'debit'): Promise<BankCard[]> {
    const params = new URLSearchParams();

    if (bankId) {
        params.set('bank_id', String(bankId));
    }

    if (cardKind) {
        params.set('card_kind', cardKind);
    }

    const suffix = params.toString() ? `?${params.toString()}` : '';

    return apiFetch<unknown>(`/bank-cards${suffix}`).then((response) =>
        unwrapList<BankCard>(response, 'bank cards'),
    );
}

export function fetchCardOffers(query: CardOffersQuery = {}): Promise<PaginatedResponse<CardOffer>> {
    const params = buildCardOffersParams(query);
    const suffix = params.toString() ? `?${params.toString()}` : '';

    return apiFetch<unknown>(`/card-offers${suffix}`).then((response) =>
        unwrapPaginated<CardOffer>(response, 'card offers'),
    );
}

export function fetchCardOffer(id: number): Promise<CardOffer> {
    return apiFetch<unknown>(`/card-offers/${id}`).then((response) =>
        unwrapItem<CardOffer>(response, 'card offer'),
    );
}

export function fetchCardFollows(options: {
    page?: number;
    perPage?: number;
    owned?: boolean;
} = {}): Promise<PaginatedResponse<BankCard>> {
    const params = new URLSearchParams({
        page: String(options.page ?? 1),
        per_page: String(options.perPage ?? 15),
    });

    if (options.owned === true) {
        params.set('owned', '1');
    } else if (options.owned === false) {
        params.set('owned', '0');
    }

    return apiFetch<unknown>(`/card-follows?${params.toString()}`, {}, true).then((response) =>
        unwrapPaginated<BankCard>(response, 'card follows'),
    );
}

export function followCard(
    cardId: number,
    options: { isOwned?: boolean } = {},
): Promise<{ message: string; is_followed: boolean; is_owned: boolean }> {
    return apiFetch<{ message: string; is_followed: boolean; is_owned: boolean }>(
        `/card-follows/${cardId}`,
        {
            method: 'POST',
            body: JSON.stringify({ is_owned: options.isOwned ?? false }),
        },
        true,
    );
}

export function updateCardOwnership(
    cardId: number,
    isOwned: boolean,
): Promise<{ message: string; is_followed: boolean; is_owned: boolean }> {
    return apiFetch<{ message: string; is_followed: boolean; is_owned: boolean }>(
        `/card-follows/${cardId}`,
        {
            method: 'PATCH',
            body: JSON.stringify({ is_owned: isOwned }),
        },
        true,
    );
}

export function unfollowCard(cardId: number): Promise<{ message: string; is_followed: boolean; is_owned: boolean }> {
    return apiFetch<{ message: string; is_followed: boolean; is_owned: boolean }>(
        `/card-follows/${cardId}`,
        { method: 'DELETE' },
        true,
    );
}

export function fetchCities(): Promise<City[]> {
    return apiFetch<unknown>('/cities').then((response) => unwrapList<City>(response, 'cities'));
}

export function fetchBranches(brandIds: string[] = [], cityId?: number): Promise<Branch[]> {
    const params = new URLSearchParams();

    brandIds.forEach((brandId) => {
        params.append('brand_ids[]', brandId);
    });

    if (cityId) {
        params.set('city_id', String(cityId));
    }

    const suffix = params.toString() ? `?${params.toString()}` : '';

    return apiFetch<unknown>(`/branches${suffix}`).then((response) => unwrapList<Branch>(response, 'branches'));
}

export function fetchNearbyBranches(
    latitude: number,
    longitude: number,
    radius = 15,
    brandIds: string[] = [],
): Promise<Branch[]> {
    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        radius: String(radius),
    });

    brandIds.forEach((brandId) => {
        params.append('brand_ids[]', brandId);
    });

    return apiFetch<unknown>(`/branches/nearby?${params.toString()}`).then((response) =>
        unwrapList<Branch>(response, 'nearby branches'),
    );
}

export function fetchCategories(): Promise<string[]> {
    return apiFetch<unknown>('/categories').then((response) => unwrapList<string>(response, 'categories'));
}

export function login(email: string, password: string): Promise<AuthResponse> {
    return apiFetch<AuthResponse>(
        '/login',
        {
            method: 'POST',
            body: JSON.stringify({
                email,
                password,
                device_name: deviceName(),
            }),
        },
        false,
    );
}

export function register(
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string,
): Promise<AuthResponse> {
    return apiFetch<AuthResponse>(
        '/register',
        {
            method: 'POST',
            body: JSON.stringify({
                name,
                email,
                password,
                password_confirmation: passwordConfirmation,
                device_name: deviceName(),
            }),
        },
        false,
    );
}

export function fetchMe(): Promise<MeResponse> {
    return apiFetch<MeResponse>('/me', {}, true);
}

export function logout(): Promise<{ message: string }> {
    return apiFetch<{ message: string }>(
        '/logout',
        {
            method: 'POST',
        },
        true,
    );
}

export function fetchFavorites(page = 1, perPage = 15): Promise<PaginatedResponse<Brand>> {
    const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    });

    return apiFetch<unknown>(`/favorites?${params.toString()}`, {}, true).then((response) =>
        unwrapPaginated<Brand>(response, 'favorites'),
    );
}

export function addFavorite(brandId: string): Promise<{ message: string; is_favorited: boolean }> {
    return apiFetch<{ message: string; is_favorited: boolean }>(
        `/favorites/${brandId}`,
        { method: 'POST' },
        true,
    );
}

export function removeFavorite(brandId: string): Promise<{ message: string; is_favorited: boolean }> {
    return apiFetch<{ message: string; is_favorited: boolean }>(
        `/favorites/${brandId}`,
        { method: 'DELETE' },
        true,
    );
}

export function fetchSavedSales(page = 1, perPage = 15): Promise<PaginatedResponse<Sale>> {
    const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    });

    return apiFetch<unknown>(`/saved-sales?${params.toString()}`, {}, true).then((response) =>
        unwrapPaginated<Sale>(response, 'saved sales'),
    );
}

export function saveSale(saleId: number): Promise<{ message: string; is_saved: boolean }> {
    return apiFetch<{ message: string; is_saved: boolean }>(
        `/saved-sales/${saleId}`,
        { method: 'POST' },
        true,
    );
}

export function unsaveSale(saleId: number): Promise<{ message: string; is_saved: boolean }> {
    return apiFetch<{ message: string; is_saved: boolean }>(
        `/saved-sales/${saleId}`,
        { method: 'DELETE' },
        true,
    );
}

export function likeSale(saleId: number): Promise<{ message: string; is_liked: boolean }> {
    return apiFetch<{ message: string; is_liked: boolean }>(
        `/sales/${saleId}/like`,
        { method: 'POST' },
        true,
    );
}

export function unlikeSale(saleId: number): Promise<{ message: string; is_liked: boolean }> {
    return apiFetch<{ message: string; is_liked: boolean }>(
        `/sales/${saleId}/like`,
        { method: 'DELETE' },
        true,
    );
}

export function recordAnalyticsEvent(payload: {
    event_type: 'sale_share';
    sale_id?: number;
    card_offer_id?: number;
}): Promise<{ message: string }> {
    return apiFetch<{ message: string }>(
        '/analytics/events',
        {
            method: 'POST',
            body: JSON.stringify(payload),
        },
        false,
    );
}

export function fetchNotifications(page = 1, perPage = 20): Promise<PaginatedResponse<AppNotification>> {
    const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    });

    return apiFetch<unknown>(`/notifications?${params.toString()}`, {}, true).then((response) =>
        unwrapPaginated<AppNotification>(response, 'notifications'),
    );
}

export function fetchUnreadNotificationCount(): Promise<{ unread_count: number }> {
    return apiFetch<{ unread_count: number }>('/notifications/unread-count', {}, true);
}

export function markNotificationRead(id: string): Promise<{ message: string }> {
    return apiFetch<{ message: string }>(`/notifications/${id}/read`, { method: 'POST' }, true);
}

export function markAllNotificationsRead(): Promise<{ message: string }> {
    return apiFetch<{ message: string }>('/notifications/read-all', { method: 'POST' }, true);
}
