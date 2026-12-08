import { PageId } from '../types';

declare global {
  interface Window {
    dataLayer: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA4_DEFAULT_MEASUREMENT_ID = 'G-XXXXXXXXXX';

const getMeasurementId = (): string => {
  const envId = import.meta.env.VITE_GA4_MEASUREMENT_ID;
  if (typeof envId === 'string' && envId.trim().startsWith('G-')) {
    return envId.trim();
  }
  return GA4_DEFAULT_MEASUREMENT_ID;
};

let initializedEnvId = false;

export const ensureAnalyticsConfigured = (): void => {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer.push(args);
    };
  }

  const envId = import.meta.env.VITE_GA4_MEASUREMENT_ID;
  if (
    !initializedEnvId &&
    typeof envId === 'string' &&
    envId.trim().startsWith('G-') &&
    envId.trim() !== GA4_DEFAULT_MEASUREMENT_ID
  ) {
    initializedEnvId = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(envId.trim())}`;
    document.head.appendChild(script);
    window.gtag('config', envId.trim(), {
      send_page_view: false,
      anonymize_ip: true
    });
  }
};

export const trackPageView = (page: PageId, title: string): void => {
  if (typeof window === 'undefined') return;
  ensureAnalyticsConfigured();
  const pagePath = page === 'home' ? '/' : page === 'insights' ? '/blog' : `/${page}`;

  window.gtag?.('event', 'page_view', {
    send_to: getMeasurementId(),
    page_title: title,
    page_path: pagePath,
    page_location: window.location.href
  });
};

export const trackEvent = (
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void => {
  if (typeof window === 'undefined') return;
  ensureAnalyticsConfigured();

  window.gtag?.('event', eventName, {
    send_to: getMeasurementId(),
    ...params
  });
};
