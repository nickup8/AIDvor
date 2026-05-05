# VPN Connectivity & Network Access Configuration Guide

## Overview

This document provides a comprehensive guide to configuring AIDvor for reliable operation when accessed through VPN tunnels. The main issues addressed are:

1. **IPv6 DNS Resolution Conflicts** - VPNs often block IPv6 routing
2. **CSRF Token Validation** - Proxy headers can interfere with token validation
3. **External Script Blocking** - Ad servers and analytics may be blocked by VPN
4. **Protocol Mismatch** - HTTP/HTTPS inconsistency through proxy chains

---

## ✅ Configuration Checklist

### 1. Vite Development Server (IPv4)

**Status**: ✅ Configured in `vite.config.ts`

The Vite dev server now binds to IPv4 (`127.0.0.1`) instead of IPv6 (`[::1]`):

```typescript
server: {
    host: '127.0.0.1',
    hmr: {
        host: '127.0.0.1',
        protocol: 'ws',
    },
}
```

**Verification**:
```bash
npm run dev
# Expected output:
# ➜  Local:   http://127.0.0.1:5173/
# ➜  press h to show help
```

### 2. Laravel Proxy Middleware

**Status**: ✅ Configured in `bootstrap/app.php` and `app/Http/Middleware/TrustProxies.php`

The application now:
- Trusts all proxies (`*`)
- Properly reads forwarded headers:
  - `X-Forwarded-For` - Real client IP
  - `X-Forwarded-Host` - Original hostname
  - `X-Forwarded-Proto` - HTTP/HTTPS protocol
  - `X-Forwarded-AWS-ELB` - AWS ELB headers

**Verification**:
```bash
php artisan tinker
>>> \Illuminate\Support\Facades\Request::ip()
# Should show your real IP, not proxy IP
```

### 3. Environment Configuration

**Status**: ✅ Updated `.env.example`

**Required settings in your `.env`**:
```env
APP_URL=http://127.0.0.1
APP_ENV=local
APP_DEBUG=true
VITE_APP_NAME=AIDvor
SESSION_DRIVER=database
```

**For VPN Access**:
- Use `http://` unless your VPN terminates at HTTPS
- Keep `127.0.0.1` to avoid DNS routing issues
- Do NOT use `localhost` (hostname resolution can fail through VPN)

### 4. Frontend API Resilience

**Status**: ✅ Implemented in `resources/js/lib/api-client.ts`

New API client with:
- Automatic retry logic with exponential backoff
- CSRF token handling
- Request timeout protection
- Proper error messages for VPN-related failures

**Usage**:
```typescript
import { apiPost, apiGet } from '@/lib/api-client';

// Make API calls with automatic error handling
const response = await apiPost('/api/users', { email: 'test@example.com' });
if (response.success) {
    console.log('User created:', response.data);
} else {
    console.error('Error:', response.error);
}
```

### 5. External Script Loading

**Status**: ✅ Implemented in `resources/js/lib/script-loader.ts`

Safe script loader for:
- Yandex RTB ads
- Analytics scripts
- Third-party widgets

**Features**:
- Timeout protection (10s default)
- Error containment (doesn't crash UI)
- Retry logic
- Status tracking

**Usage**:
```typescript
import { loadScript } from '@/lib/script-loader';

// Load Yandex RTB safely
const loaded = await loadScript('https://an.yandex.ru/system/context.js', {
    timeout: 5000,
    onError: (error) => console.log('Ad script failed (non-critical):', error)
});
```

---

## 🔍 Verification Steps

### Step 1: Start Development Server
```bash
npm run dev
```

**Expected Output**:
```
  VITE v5.x.x  build 0.xxxx

  ➜  Local:   http://127.0.0.1:5173/
  ➜  press h to show help
```

**✅ Pass**: Dev server is accessible at `http://127.0.0.1:5173`
**❌ Fail**: If it shows `[::1]` instead, check `vite.config.ts`

### Step 2: Access Application
Open your browser and navigate to:
```
http://127.0.0.1/
```

**✅ Pass**: Page loads without `ERR_NETWORK_ACCESS_DENIED`
**❌ Fail**: Check if VPN DNS is interfering; try disabling/reconnecting

### Step 3: Check Hot Module Replacement (HMR)

Edit a React component and save:
```typescript
// resources/js/components/app-shell.tsx
// Change any text or styling
```

**✅ Pass**: Page updates in browser without full reload
**❌ Fail**: Check browser console for HMR connection errors

### Step 4: Test API Communication

Open browser console and run:
```javascript
// Test with the new API client
import { apiGet } from '/resources/js/lib/api-client.ts';
const response = await apiGet('/api/user');
console.log(response);
```

**✅ Pass**: `response.success === true`
**❌ Fail**: Check Laravel logs for CSRF/proxy issues

### Step 5: Verify CSRF Protection

Test form submission:
```bash
# In Laravel Tinker:
php artisan tinker
>>> session()->put('_token', 'test-token')
>>> \Illuminate\Support\Facades\Session::get('_token')
```

**✅ Pass**: Session token is properly stored
**❌ Fail**: Check `SESSION_DRIVER=database` in `.env`

### Step 6: Monitor Network Headers

Open browser DevTools → Network tab and:
1. Trigger an API request
2. Check Response Headers for:
   - `Set-Cookie` with proper session cookie
   - No `X-Frame-Options` conflicts

**✅ Pass**: Headers are correct, no CORS errors
**❌ Fail**: VPN may be adding/removing headers; check network logs

---

## 🛠️ Troubleshooting

### Issue: ERR_NETWORK_ACCESS_DENIED on `[::1]`

**Solution**:
```bash
# Verify vite.config.ts has IPv4 configuration
grep -n "127.0.0.1" vite.config.ts
# Should show:
#  host: '127.0.0.1',
```

### Issue: 419 Page Expired (CSRF Error)

**Cause**: Proxy middleware not properly configured

**Solution**:
1. Check `bootstrap/app.php` includes:
```php
$middleware->trustProxies(at: '*');
```

2. Verify middleware order - should be before session middleware

3. Check headers in DevTools:
   - Request should include `X-CSRF-Token`
   - Response should include `Set-Cookie`

### Issue: Audio Player Stops When VPN Toggles

**Solution**: Wrap audio requests in try-catch:
```typescript
async function playAudio(url: string) {
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
        const blob = await response.blob();
        const audio = new Audio(URL.createObjectURL(blob));
        audio.play();
    } catch (error) {
        console.error('Audio playback failed:', error);
        // Gracefully degrade - show user message instead of crashing
    }
}
```

### Issue: Slow Network Response

**Solution**: Adjust API client timeout:
```typescript
import { apiGet } from '@/lib/api-client';

const response = await apiGet('/slow-endpoint', {
    timeout: 60000 // 60 seconds instead of default 30
});
```

### Issue: External Scripts (Yandex RTB) Not Loading

**Solution**: Already handled! The script loader has:
- 10-second timeout
- Error containment
- Non-blocking loading

Check browser console for details:
```javascript
import { getAllScriptStatus } from '@/lib/script-loader';
console.log(getAllScriptStatus());
```

---

## 📋 Production Deployment

When deploying to production (through VPN proxy):

### 1. Update APP_URL
```env
APP_URL=https://your-domain.com  # Use your actual domain
```

### 2. Enable HTTPS (Recommended)
Ensure your reverse proxy/load balancer:
- Terminates HTTPS
- Sends `X-Forwarded-Proto: https` header

### 3. Configure Session Domain
```env
SESSION_DOMAIN=your-domain.com
```

### 4. Verify Proxy Headers
```bash
curl -H "X-Forwarded-Proto: https" https://your-domain.com/api/user
```

---

## 📊 Monitoring & Debugging

### Enable Request Logging
```env
LOG_LEVEL=debug
```

### Check Middleware Stack
```bash
php artisan route:list --middleware
```

### View Proxy Configuration
```bash
php artisan tinker
>>> config('trustedproxy.proxies')
```

### Monitor Script Loading
```javascript
// In browser console
import { getAllScriptStatus } from '@/lib/script-loader';
console.table(getAllScriptStatus());
```

---

## 🔐 Security Notes

⚠️ **Important**: The configuration uses:
- `$proxies = '*'` - Trusts all proxies (okay for local/VPN dev, risky in production)

**For Production**:
```php
// Only trust specific proxy IPs
protected $proxies = [
    '192.168.1.1',    // Your load balancer
    '10.0.0.0/8',     // Your VPN gateway
];
```

---

## 📚 Additional Resources

- [Laravel Proxy Configuration](https://laravel.com/docs/11.x/requests#configuring-trusted-proxies)
- [Vite Server Options](https://vitejs.dev/config/server-options.html)
- [HTTP Security Headers](https://owasp.org/www-project-secure-headers/)
- [CSRF Protection](https://laravel.com/docs/11.x/csrf)

---

## ✨ Quick Start

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Install dependencies
npm install
composer install

# 3. Generate app key
php artisan key:generate

# 4. Run migrations
php artisan migrate

# 5. Start dev server
npm run dev

# 6. In another terminal, start Laravel
php artisan serve
```

**You should now access the app at** `http://127.0.0.1/` ✅
