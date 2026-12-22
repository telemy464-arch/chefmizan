export interface StudioSession {
  verified: boolean;
  label: string;
  signedInAt: string;
}

const SESSION_KEY = "chefmizan_studio_session_v1";

export function getStudioSession(): StudioSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudioSession;
    return parsed?.verified ? parsed : null;
  } catch {
    return null;
  }
}

export function setStudioSession(label?: string): StudioSession {
  const session: StudioSession = {
    verified: true,
    label: (label || "").trim() || "Verified Creator",
    signedInAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore storage errors
    }
  }
  return session;
}

export function clearStudioSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}
