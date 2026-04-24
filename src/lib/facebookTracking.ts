const FACEBOOK_TRACKING_STORAGE_KEY = 'fb_tracking_context';
const FACEBOOK_ATTRIBUTION_STORAGE_KEY = 'fb_attribution_context';
const FACEBOOK_REGISTRATION_EVENT_ID_KEY = 'fb_registration_event_id';

declare global {
    interface Window {
        fbq?: (...args: any[]) => void;
        _fbq?: (...args: any[]) => void;
        __fbPixelInitialized?: boolean;
        __fbPixelId?: string;
    }
}

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
    return match ? decodeURIComponent(match[2]) : null;
}

type FacebookAttribution = {
    fbclid: string | null;
    _fbc: string | null;
    _fbp: string | null;
    fbc: string | null;
    fbp: string | null;
    fbpixel_id: string | null;
    landing_url: string | null;
    captured_at: string | null;
};

function safeGetLocalAttribution(): Partial<FacebookAttribution> {
    if (typeof window === 'undefined') return {};
    try {
        const raw = localStorage.getItem(FACEBOOK_ATTRIBUTION_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function safeSetLocalAttribution(data: FacebookAttribution) {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(FACEBOOK_ATTRIBUTION_STORAGE_KEY, JSON.stringify(data));
    } catch {
        // ignore storage errors
    }
}

function buildFbcFromFbclid(fbclid: string) {
    return `fb.1.${Date.now()}.${fbclid}`;
}

export function getFacebookPixelId(fallbackPixelId?: string | null) {
    if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search || '');
        const dynamicPixelId = params.get('fbpixel_id');
        if (dynamicPixelId) return dynamicPixelId;
    }
    const stored = safeGetLocalAttribution();
    return stored.fbpixel_id || fallbackPixelId || null;
}

export function getFacebookTrackingData(overrideUrl?: string) {
    captureFacebookAttribution();
    const stored = safeGetLocalAttribution();
    return {
        eventSourceUrl: overrideUrl || stored.landing_url || (typeof window !== 'undefined' ? window.location.href : ''),
        fbc: getCookie('_fbc') || stored.fbc || stored._fbc || null,
        fbp: getCookie('_fbp') || stored.fbp || stored._fbp || null,
        fbpixel_id: getFacebookPixelId(),
    };
}

export function getFacebookRegistrationEventId(options: { create?: boolean } = {}) {
    if (typeof window === 'undefined') return null;
    try {
        if (!options.create) {
            return localStorage.getItem(FACEBOOK_REGISTRATION_EVENT_ID_KEY);
        }
        const uuid = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}_${Math.random().toString(16).slice(2)}`;
        const eventId = `reg_${uuid}`;
        localStorage.setItem(FACEBOOK_REGISTRATION_EVENT_ID_KEY, eventId);
        return eventId;
    } catch {
        return null;
    }
}

export function getFacebookRegistrationTrackingData(options: { createEventId?: boolean; overrideUrl?: string } = {}) {
    const eventId = getFacebookRegistrationEventId({ create: Boolean(options.createEventId) });
    return {
        ...getFacebookTrackingData(options.overrideUrl),
        eventId,
        event_id: eventId,
    };
}

export function persistFacebookTrackingData(overrideUrl?: string) {
    if (typeof window === 'undefined') return;
    captureFacebookAttribution(overrideUrl);
    try {
        const payload = JSON.stringify(getFacebookTrackingData(overrideUrl));
        sessionStorage.setItem(FACEBOOK_TRACKING_STORAGE_KEY, payload);
        localStorage.setItem(FACEBOOK_TRACKING_STORAGE_KEY, payload);
    } catch {
        // ignore storage errors
    }
}

export function captureFacebookAttribution(overrideUrl?: string) {
    if (typeof window === 'undefined') return;
    const currentUrl = overrideUrl || window.location.href;
    const params = new URLSearchParams(window.location.search || '');
    const stored = safeGetLocalAttribution();
    const fbclid = params.get('fbclid') || stored.fbclid || null;
    const pixelId = params.get('fbpixel_id') || stored.fbpixel_id || null;
    const cookieFbc = getCookie('_fbc');
    const cookieFbp = getCookie('_fbp');
    const fbc = cookieFbc || stored.fbc || stored._fbc || (fbclid ? buildFbcFromFbclid(fbclid) : null);
    const fbp = cookieFbp || stored.fbp || stored._fbp || null;
    const next: FacebookAttribution = {
        fbclid,
        _fbc: fbc,
        _fbp: fbp,
        fbc,
        fbp,
        fbpixel_id: pixelId,
        landing_url: stored.landing_url || currentUrl,
        captured_at: stored.captured_at || new Date().toISOString(),
    };
    safeSetLocalAttribution(next);
}

export function initFacebookPixel(pixelId?: string | null) {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !pixelId) return;

    if (!window.fbq) {
        const fbq = function (...args: any[]) {
            if ((fbq as any).callMethod) {
                (fbq as any).callMethod.apply(fbq, args);
            } else {
                (fbq as any).queue.push(args);
            }
        } as any;

        if (!window._fbq) window._fbq = fbq;
        fbq.push = fbq;
        fbq.loaded = true;
        fbq.version = '2.0';
        fbq.queue = [];
        window.fbq = fbq;

        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://connect.facebook.net/en_US/fbevents.js';
        const firstScript = document.getElementsByTagName('script')[0];
        if (firstScript?.parentNode) {
            firstScript.parentNode.insertBefore(script, firstScript);
        } else {
            document.head.appendChild(script);
        }
    }

    if (!window.__fbPixelInitialized || window.__fbPixelId !== pixelId) {
        window.fbq?.('init', pixelId);
        window.__fbPixelInitialized = true;
        window.__fbPixelId = pixelId;
    }
}

export function trackFacebookPageView() {
    window.fbq?.('track', 'PageView');
}

export function shouldTrackCompleteRegistration(data: any) {
    return Boolean(
        data && (
            data.isNewUser === true ||
            data.newUser === true ||
            data.registered === true ||
            data.created === true ||
            data.isRegister === true ||
            data.firstLogin === true ||
            data.eventName === 'CompleteRegistration'
        )
    );
}

export function trackFacebookCompleteRegistration(eventId?: string | null, pixelId?: string | null) {
    if (!eventId) return;
    initFacebookPixel(pixelId || getFacebookPixelId());
    window.fbq?.('track', 'CompleteRegistration', {}, { eventID: eventId });
}
