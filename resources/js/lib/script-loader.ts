/**
 * External Script Loader with Error Handling
 * 
 * This utility safely loads external scripts (ads, analytics, etc.)
 * without crashing the entire UI if the VPN blocks them.
 * 
 * Features:
 * - Timeout protection
 * - Error containment
 * - Loading status tracking
 * - Console notifications for debugging
 */

export interface ScriptLoadOptions {
    id?: string;
    async?: boolean;
    defer?: boolean;
    timeout?: number;
    onLoad?: () => void;
    onError?: (error: Error) => void;
    attributes?: Record<string, string>;
}

interface LoadedScript {
    url: string;
    loaded: boolean;
    error?: Error;
    timestamp: number;
}

const loadedScripts: Map<string, LoadedScript> = new Map();

/**
 * Safely load an external script with timeout and error handling
 * 
 * @param url - Script URL to load
 * @param options - Loading options
 * @returns Promise<boolean> - true if loaded successfully, false if failed
 * 
 * @example
 * // Load Yandex RTB with error handling
 * await loadScript('https://an.yandex.ru/system/context.js', {
 *   timeout: 5000,
 *   onError: (error) => console.log('Ad script failed:', error.message)
 * });
 */
export async function loadScript(
    url: string,
    options: ScriptLoadOptions = {}
): Promise<boolean> {
    const {
        id = url,
        async: isAsync = true,
        defer: isDefer = false,
        timeout = 10000,
        onLoad,
        onError,
        attributes = {},
    } = options;

    // Return cached result if already attempted
    if (loadedScripts.has(id)) {
        const cached = loadedScripts.get(id)!;
        if (cached.loaded) {
            onLoad?.();
            return true;
        }
        if (cached.error) {
            onError?.(cached.error);
            return false;
        }
    }

    return new Promise((resolve) => {
        const timeoutId = setTimeout(() => {
            const error = new Error(`Script loading timeout after ${timeout}ms: ${url}`);
            console.warn('[Script Loader]', error.message);
            loadedScripts.set(id, {
                url,
                loaded: false,
                error,
                timestamp: Date.now(),
            });
            onError?.(error);
            resolve(false);
        }, timeout);

        try {
            // Check if script already exists in DOM
            if (document.getElementById(id)) {
                clearTimeout(timeoutId);
                loadedScripts.set(id, {
                    url,
                    loaded: true,
                    timestamp: Date.now(),
                });
                onLoad?.();
                resolve(true);
                return;
            }

            const script = document.createElement('script');
            script.id = id;
            script.src = url;
            script.async = isAsync;
            script.defer = isDefer;

            // Apply additional attributes
            Object.entries(attributes).forEach(([key, value]) => {
                script.setAttribute(key, value);
            });

            script.onload = () => {
                clearTimeout(timeoutId);
                console.log('[Script Loader] Successfully loaded:', url);
                loadedScripts.set(id, {
                    url,
                    loaded: true,
                    timestamp: Date.now(),
                });
                onLoad?.();
                resolve(true);
            };

            script.onerror = (event) => {
                clearTimeout(timeoutId);
                const error = new Error(
                    `Failed to load script: ${url} (${event instanceof Event ? event.type : 'unknown error'})`
                );
                console.warn('[Script Loader]', error.message);
                loadedScripts.set(id, {
                    url,
                    loaded: false,
                    error,
                    timestamp: Date.now(),
                });
                onError?.(error);
                resolve(false);
            };

            document.head.appendChild(script);
        } catch (error) {
            clearTimeout(timeoutId);
            const err = error instanceof Error ? error : new Error(String(error));
            console.error('[Script Loader] Unexpected error:', err);
            loadedScripts.set(id, {
                url,
                loaded: false,
                error: err,
                timestamp: Date.now(),
            });
            onError?.(err);
            resolve(false);
        }
    });
}

/**
 * Load multiple scripts with error containment
 * 
 * @param urls - Array of script URLs to load
 * @param options - Loading options (applied to all scripts)
 * @returns Promise with results for each script
 * 
 * @example
 * const results = await loadScripts([
 *   'https://an.yandex.ru/system/context.js',
 *   'https://example.com/analytics.js'
 * ]);
 */
export async function loadScripts(
    urls: string[],
    options: ScriptLoadOptions = {}
): Promise<boolean[]> {
    return Promise.all(urls.map((url) => loadScript(url, options)));
}

/**
 * Check if a script is loaded
 */
export function isScriptLoaded(id: string): boolean {
    const cached = loadedScripts.get(id);
    return cached?.loaded === true;
}

/**
 * Get script loading status
 */
export function getScriptStatus(id: string): LoadedScript | undefined {
    return loadedScripts.get(id);
}

/**
 * Clear all cached script records
 */
export function clearScriptCache(): void {
    loadedScripts.clear();
}

/**
 * Get all loaded scripts status
 */
export function getAllScriptStatus(): Record<string, LoadedScript> {
    return Object.fromEntries(loadedScripts);
}
