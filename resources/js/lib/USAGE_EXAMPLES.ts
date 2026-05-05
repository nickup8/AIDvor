/**
 * Frontend Utilities - Usage Examples
 * 
 * This file demonstrates how to use the new API client and script loader
 * in your React components for VPN-resilient applications.
 */

// ============================================================================
// API CLIENT EXAMPLES
// ============================================================================

/**
 * Example 1: Simple GET Request
 */
export async function fetchUserProfile() {
    import { apiGet } from '@/lib/api-client';
    
    const response = await apiGet('/api/user/profile');
    
    if (response.success) {
        console.log('User profile:', response.data);
        return response.data;
    } else {
        console.error('Failed to fetch profile:', response.error);
        // Show user-friendly error message
        showNotification(response.error || 'Failed to load profile');
    }
}

/**
 * Example 2: POST Request with Data
 */
export async function updateUserSettings(settings: Record<string, any>) {
    import { apiPost } from '@/lib/api-client';
    
    const response = await apiPost('/api/user/settings', settings, {
        timeout: 15000, // Increased timeout for large requests
    });
    
    if (response.success) {
        showNotification('Settings updated successfully');
        return response.data;
    } else {
        showNotification(`Error: ${response.error}`, 'error');
    }
}

/**
 * Example 3: Handling Different Status Codes
 */
export async function createNewItem(itemData: any) {
    import { apiPost } from '@/lib/api-client';
    
    const response = await apiPost('/api/items', itemData);
    
    if (response.success) {
        return response.data;
    } else if (response.status === 419) {
        // CSRF token expired - refresh and retry
        window.location.reload();
    } else if (response.status === 429) {
        // Rate limited - show user a "try again later" message
        showNotification('Too many requests. Please wait a moment and try again.', 'warning');
    } else if (response.status === 0) {
        // Network error (timeout, connection lost)
        showNotification('Network error. Please check your internet connection.', 'error');
    } else {
        showNotification(`Error: ${response.error}`, 'error');
    }
}

/**
 * Example 4: DELETE Request with Confirmation
 */
export async function deleteItem(itemId: string) {
    import { apiDelete } from '@/lib/api-client';
    
    // Confirm before deletion
    if (!window.confirm('Are you sure you want to delete this item?')) {
        return;
    }
    
    const response = await apiDelete(`/api/items/${itemId}`);
    
    if (response.success) {
        showNotification('Item deleted successfully');
        return true;
    } else {
        showNotification(`Failed to delete: ${response.error}`, 'error');
        return false;
    }
}

/**
 * Example 5: Retry Logic in React Component
 */
import React, { useState, useEffect } from 'react';

export function UserDataComponent() {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    
    import { apiGet } from '@/lib/api-client';
    
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            
            // apiClient already has built-in retry logic
            const response = await apiGet('/api/user/data', {
                timeout: 30000,
                // Retry 3 times (default) for network resilience
            });
            
            if (response.success) {
                setData(response.data);
                setError(null);
            } else {
                setError(response.error);
                setData(null);
            }
            
            setIsLoading(false);
        };
        
        fetchData();
    }, []);
    
    if (isLoading) return <div>Loading...</div>;
    if (error) return <div className="error">Error: {error}</div>;
    return <div className="content">{JSON.stringify(data)}</div>;
}

// ============================================================================
// EXTERNAL SCRIPT LOADER EXAMPLES
// ============================================================================

/**
 * Example 1: Load Yandex RTB with Error Handling
 */
export async function loadYandexRTB() {
    import { loadScript } from '@/lib/script-loader';
    
    const loaded = await loadScript(
        'https://an.yandex.ru/system/context.js',
        {
            id: 'yandex-rtb',
            timeout: 5000,
            onLoad: () => {
                console.log('Yandex RTB loaded successfully');
                // Trigger ad rendering if RTB provides a function
                if (window.Ya?.Context?.AdvManager) {
                    window.Ya.Context.AdvManager.render({
                        blockId: 'your-block-id',
                        renderTo: 'yandex-ad-container',
                    });
                }
            },
            onError: (error) => {
                console.warn('Yandex RTB failed to load (non-critical):', error.message);
                // Gracefully degrade - don't show ads, but don't crash
            },
        }
    );
    
    return loaded;
}

/**
 * Example 2: Load Analytics Script
 */
export async function loadAnalytics() {
    import { loadScript } from '@/lib/script-loader';
    
    await loadScript(
        'https://cdn.example.com/analytics.js',
        {
            id: 'analytics-lib',
            async: true,
            timeout: 10000,
            onLoad: () => {
                // Analytics loaded, can now track events
                if (window.analytics) {
                    window.analytics.page();
                }
            },
            onError: (error) => {
                // Continue app operation even if analytics fails
                console.error('Analytics failed to load:', error);
            },
        }
    );
}

/**
 * Example 3: Load Multiple Third-Party Scripts
 */
export async function loadThirdPartyScripts() {
    import { loadScripts } from '@/lib/script-loader';
    
    const scripts = [
        'https://cdn.example.com/widget.js',
        'https://an.yandex.ru/system/context.js',
        'https://platform.twitter.com/widgets.js',
    ];
    
    const results = await loadScripts(scripts, {
        timeout: 5000,
        onError: (error) => {
            console.warn('Third-party script failed:', error.message);
        },
    });
    
    // results[0] = true/false for widget.js
    // results[1] = true/false for Yandex RTB
    // results[2] = true/false for Twitter widgets
    
    console.log('Script load results:', {
        widget: results[0],
        yandex: results[1],
        twitter: results[2],
    });
    
    return results;
}

/**
 * Example 4: React Component with Conditional Ad Loading
 */
import React, { useEffect, useState } from 'react';

export function AdContainer({ adBlockId }: { adBlockId: string }) {
    const [adLoaded, setAdLoaded] = useState(false);
    import { loadScript, isScriptLoaded } from '@/lib/script-loader';
    
    useEffect(() => {
        async function loadAd() {
            // Check if Yandex RTB is already loaded
            if (isScriptLoaded('yandex-rtb')) {
                setAdLoaded(true);
                return;
            }
            
            // Otherwise, load it
            const loaded = await loadScript(
                'https://an.yandex.ru/system/context.js',
                {
                    id: 'yandex-rtb',
                    timeout: 5000,
                    onLoad: () => setAdLoaded(true),
                    onError: () => {
                        // Ad loading failed, but page continues
                        console.warn('Ad script failed');
                    },
                }
            );
        }
        
        loadAd();
    }, []);
    
    return (
        <div id={`ad-${adBlockId}`} className="ad-container">
            {adLoaded ? (
                <div className="ad-placeholder">Ad will load here</div>
            ) : (
                <div className="ad-placeholder--loading">Loading ads...</div>
            )}
        </div>
    );
}

/**
 * Example 5: Check Script Status in DevTools
 */
export function debugScripts() {
    import { getAllScriptStatus } from '@/lib/script-loader';
    
    const status = getAllScriptStatus();
    console.table(status);
    
    // Output example:
    // ┌─────────────────────┬──────────┬──────────┬────────────────────┬───────────────┐
    // │ (index)             │ url      │ loaded   │ error              │ timestamp     │
    // ├─────────────────────┼──────────┼──────────┼────────────────────┼───────────────┤
    // │ yandex-rtb          │ https... │ false    │ 'timeout'          │ 1715000000000 │
    // │ analytics-lib       │ https... │ true     │ undefined          │ 1715000001000 │
    // └─────────────────────┴──────────┴──────────┴────────────────────┴───────────────┘
}

// ============================================================================
// REAL-WORLD SCENARIO: AUDIO PLAYER WITH VPN RESILIENCE
// ============================================================================

/**
 * Audio Player Component That Handles VPN Disconnections
 */
import React, { useRef, useState, useEffect } from 'react';

interface AudioPlayerProps {
    audioUrl: string;
    title: string;
    onError?: (error: Error) => void;
}

export function VPNResilientAudioPlayer({
    audioUrl,
    title,
    onError,
}: AudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [isRetrying, setIsRetrying] = useState(false);
    
    const handlePlayError = async (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
        const audio = e.currentTarget;
        const errorMessage = `Audio error: ${audio.error?.message || 'Unknown'}`;
        
        console.warn('[Audio Player]', errorMessage);
        setError(errorMessage);
        setIsPlaying(false);
        onError?.(new Error(errorMessage));
        
        // Attempt to retry after delay
        if (!isRetrying) {
            setIsRetrying(true);
            setTimeout(() => {
                if (audio) {
                    audio.load();
                    setIsRetrying(false);
                }
            }, 3000);
        }
    };
    
    const handleTogglePlay = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current
                    .play()
                    .catch((err) => {
                        setError(`Playback failed: ${err.message}`);
                        onError?.(err);
                    });
            }
            setIsPlaying(!isPlaying);
        }
    };
    
    return (
        <div className="audio-player">
            <h3>{title}</h3>
            <audio
                ref={audioRef}
                src={audioUrl}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={handlePlayError}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            />
            
            <div className="controls">
                <button onClick={handleTogglePlay} disabled={isRetrying}>
                    {isRetrying ? 'Retrying...' : isPlaying ? 'Pause' : 'Play'}
                </button>
                
                <span>
                    {Math.floor(currentTime)}s / {Math.floor(duration)}s
                </span>
            </div>
            
            {error && (
                <div className="error-message">
                    {error}
                    {isRetrying && ' (retrying...)'}
                </div>
            )}
        </div>
    );
}

// ============================================================================
// USAGE IN YOUR APP
// ============================================================================

/**
 * How to use in your main app:
 * 
 * 1. Import the API client in your pages/components:
 *    import { apiGet, apiPost } from '@/lib/api-client';
 * 
 * 2. Load external scripts on app initialization:
 *    - In app.tsx: loadScripts() for analytics, ads, etc.
 * 
 * 3. Wrap audio/media streams:
 *    - Use VPNResilientAudioPlayer component
 * 
 * 4. Monitor errors in production:
 *    - Log to error tracking service (Sentry, etc.)
 *    - Check getAllScriptStatus() to debug missing scripts
 */
