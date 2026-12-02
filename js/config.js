/**
 * 10. Sınıf Coğrafya — 2. Ünite: Mekânsal Bilgi Teknolojileri
 * Yapılandırma ve Google E-Tablolar (Apps Script Web App) Bağlantısı
 */
export const APP_CONFIG = {
  DEFAULT_APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwTqIVYNIe5XI0mhmK4TQ7O3dW6jHlTPhAxQF8o0Vz1GyTP0IekkEkBedJNa-bhbKk/exec",
  SPREADSHEET_URL: "https://docs.google.com/spreadsheets/d/16RtbP6acal86Of717HHWDF0hiLLulChIGc9awjeZkbs/edit",
  STORAGE_KEY: "mbt10_unite2_state_v1",
  WEBHOOK_STORAGE_KEY: "mbt10_unite2_webhook_url_v2"
};

export function getActiveWebhookUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("sheet") || params.get("webhook");
    if (fromQuery && fromQuery.startsWith("https://")) {
      localStorage.setItem(APP_CONFIG.WEBHOOK_STORAGE_KEY, fromQuery);
      return fromQuery;
    }
    const saved = localStorage.getItem(APP_CONFIG.WEBHOOK_STORAGE_KEY);
    if (saved && saved.startsWith("https://")) return saved;
  } catch (_) {}
  return APP_CONFIG.DEFAULT_APPS_SCRIPT_URL || "";
}

export function setActiveWebhookUrl(url) {
  const clean = (url || "").trim();
  try {
    if (clean) localStorage.setItem(APP_CONFIG.WEBHOOK_STORAGE_KEY, clean);
    else localStorage.removeItem(APP_CONFIG.WEBHOOK_STORAGE_KEY);
  } catch (_) {}
  return clean;
}
