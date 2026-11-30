export const ONBOARDING_KEY = "ie-trabajo-onboarding";
export const DEMO_SEEN_KEY = "ie-trabajo-demo-visto";

export function subscribeLocal(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("ie-trabajo-local", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("ie-trabajo-local", onChange);
  };
}

export function readLocal(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeLocal(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
  }
  window.dispatchEvent(new Event("ie-trabajo-local"));
}
