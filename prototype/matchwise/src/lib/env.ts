export const GROK_MODEL = "grok-4.7";
export const XAI_BASE_URL = "https://api.x.ai/v1";

export function hasClerk() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
  );
}

export function hasGrok() {
  return Boolean(process.env.XAI_API_KEY?.trim());
}

export function connectionStatus() {
  return {
    clerk: false,
    grok: hasGrok(),
    signIn: "email",
    model: GROK_MODEL,
  };
}
