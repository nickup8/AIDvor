/**
 * API Client for Inertia-based requests
 * 
 * This utility handles all API communication for the application,
 * ensuring proper URL resolution and error handling for VPN environments.
 * 
 * Key Features:
 * - Uses relative URLs by default (bypasses VPN hostname issues)
 * - Properly handles CSRF token from meta tags
 * - Includes request retry logic for transient failures
 * - Logs network errors for debugging
 */

export interface RequestOptions extends RequestInit {
    timeout?: number;
    retries?: number;
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    status: number;
}

/**
 * Get CSRF token from meta tag
 */
function getCsrfToken(): string {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (!token) {
        console.warn('CSRF token not found in document meta tags');
    }
    return token || '';
}

/**
 * Make an API request with automatic retry and timeout handling
 * 
 * @param url - Relative URL (e.g., '/api/users') or full URL
 * @param options - Fetch options and custom settings
 * @returns Promise with API response
 * 
 * @example
 * const response = await apiClient('/api/users', { method: 'POST', body: JSON.stringify(data) });
 */
export async function apiClient<T = any>(
    url: string,
    options: RequestOptions = {}
): Promise<ApiResponse<T>> {
    const {
        timeout = 30000,
        retries = 3,
        headers: customHeaders = {},
        ...fetchOptions
    } = options;

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...customHeaders,
    };

    // Add CSRF token for mutating requests
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes((fetchOptions.method || 'GET').toUpperCase())) {
        headers['X-CSRF-Token'] = getCsrfToken();
    }

    let lastError: Error | null = null;

    // Retry logic for transient failures
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeout);

            const response = await fetch(url, {
                ...fetchOptions,
                headers,
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            // Parse response
            let data: T | null = null;
            try {
                data = await response.json();
            } catch {
                // Response body might not be JSON
                data = null;
            }

            // Handle HTTP errors
            if (!response.ok) {
                // 419 Page Expired - CSRF token issue
                if (response.status === 419) {
                    console.error('CSRF token expired. Consider page refresh.');
                }

                // 429 Too Many Requests - likely due to proxy/VPN rate limiting
                if (response.status === 429 && attempt < retries) {
                    console.warn(`Rate limited (attempt ${attempt + 1}/${retries + 1}). Retrying...`);
                    await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
                    continue;
                }

                return {
                    success: false,
                    error: data?.message || response.statusText || 'Unknown error',
                    status: response.status,
                };
            }

            return {
                success: true,
                data,
                status: response.status,
            };
        } catch (error) {
            lastError = error instanceof Error ? error : new Error(String(error));

            // Don't retry on abort (timeout)
            if (lastError.name === 'AbortError') {
                console.error('Request timeout after', timeout, 'ms');
                return {
                    success: false,
                    error: 'Request timeout - check your internet connection or VPN',
                    status: 0,
                };
            }

            // Log detailed error
            console.error(
                `API request failed (attempt ${attempt + 1}/${retries + 1}):`,
                lastError.message
            );

            // Don't retry on last attempt
            if (attempt === retries) {
                break;
            }

            // Exponential backoff
            await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
        }
    }

    return {
        success: false,
        error: lastError?.message || 'Failed after multiple retries',
        status: 0,
    };
}

/**
 * Make a GET request
 */
export function apiGet<T = any>(url: string, options: RequestOptions = {}) {
    return apiClient<T>(url, { ...options, method: 'GET' });
}

/**
 * Make a POST request
 */
export function apiPost<T = any>(url: string, body?: any, options: RequestOptions = {}) {
    return apiClient<T>(url, {
        ...options,
        method: 'POST',
        body: body ? JSON.stringify(body) : undefined,
    });
}

/**
 * Make a PUT request
 */
export function apiPut<T = any>(url: string, body?: any, options: RequestOptions = {}) {
    return apiClient<T>(url, {
        ...options,
        method: 'PUT',
        body: body ? JSON.stringify(body) : undefined,
    });
}

/**
 * Make a PATCH request
 */
export function apiPatch<T = any>(url: string, body?: any, options: RequestOptions = {}) {
    return apiClient<T>(url, {
        ...options,
        method: 'PATCH',
        body: body ? JSON.stringify(body) : undefined,
    });
}

/**
 * Make a DELETE request
 */
export function apiDelete<T = any>(url: string, options: RequestOptions = {}) {
    return apiClient<T>(url, { ...options, method: 'DELETE' });
}
