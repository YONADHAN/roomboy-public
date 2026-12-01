// src/lib/api.ts
import { publicEnv } from '@/lib/public-env';

// Base URL of the roomboy-api public endpoints, e.g. https://api.example.com/api/v1/public
// (validated: required and https in production, see public-env.ts).
const API_BASE_URL = publicEnv.apiUrl;

interface ApiRequestOptions extends RequestInit {
    timeout?: number;
    next?: { revalidate?: number | false; tags?: string[] };
}

export class ApiError extends Error {
    public status: number;
    public statusText: string;

    constructor(message: string, status: number, statusText: string) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.statusText = statusText;
    }
}

export const isNotFoundError = (error: unknown): boolean => error instanceof ApiError && error.status === 404;

async function fetchWithTimeout(resource: string, options: ApiRequestOptions = {}): Promise<Response> {
    const { timeout = 8000, ...fetchOptions } = options;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        return await fetch(`${API_BASE_URL}${resource}`, {
            ...fetchOptions,
            signal: controller.signal,
            headers: {
                Accept: 'application/json',
                ...fetchOptions.headers,
            },
        });
    } catch (error) {
        const reason = error instanceof Error && error.name === 'AbortError' ? 'timed out' : 'failed';
        throw new ApiError(`Request to ${resource} ${reason}`, 503, 'Service Unavailable');
    } finally {
        clearTimeout(id);
    }
}

export const api = {
    get: async <T>(endpoint: string, options?: ApiRequestOptions): Promise<T> => {
        const response = await fetchWithTimeout(endpoint, { ...options, method: 'GET' });

        if (!response.ok) {
            let errorMessage = response.statusText || 'An error occurred';
            try {
                const errorData: { message?: string } = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch {
                // Non-JSON error body: keep the status text.
            }
            throw new ApiError(errorMessage, response.status, response.statusText);
        }

        return response.json() as Promise<T>;
    },
};
