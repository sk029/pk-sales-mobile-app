import { Platform } from 'react-native';
import { apiFetch } from './client';
import { unwrapItem, unwrapList, unwrapPaginated } from './unwrap';
import type {
    AuthResponse,
    Brand,
    Branch,
    City,
    MeResponse,
    PaginatedResponse,
    Sale,
} from './types';

export type SalesSort = 'latest' | 'ending_soon' | 'discount';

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

export function fetchSales(query: SalesQuery = {}): Promise<PaginatedResponse<Sale>> {
    const params = buildSalesParams(query);
    const suffix = params.toString() ? `?${params.toString()}` : '';

    return apiFetch<unknown>(`/sales${suffix}`).then((response) => unwrapPaginated<Sale>(response, 'sales list'));
}

export function fetchSale(id: number): Promise<Sale> {
    return apiFetch<unknown>(`/sales/${id}`).then((response) => unwrapItem<Sale>(response, 'sale'));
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

export function fetchBrands(): Promise<Brand[]> {
    return apiFetch<unknown>('/brands').then((response) => unwrapList<Brand>(response, 'brands'));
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
