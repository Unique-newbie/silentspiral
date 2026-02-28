/**
 * Silent Spiral — API client for communicating with the FastAPI backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface ApiOptions {
  method?: string;
  body?: any;
  token?: string;
}

async function apiFetch<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "An error occurred" }));
    throw new Error(error.detail || `API Error: ${res.status}`);
  }

  if (res.status === 204) return {} as T;
  return res.json();
}

// ── Auth ──────────────────────────────────────────
export interface User {
  id: number;
  email: string;
  display_name: string | null;
  tier: string;
  wants_advice: boolean;
  emotion_detection_enabled: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export const auth = {
  register: (email: string, password: string, display_name?: string) =>
    apiFetch<AuthResponse>("/auth/register", {
      method: "POST",
      body: { email, password, display_name },
    }),

  login: (email: string, password: string) =>
    apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
    }),

  me: (token: string) =>
    apiFetch<User>("/auth/me", { token }),

  updateProfile: (token: string, updates: {
    display_name?: string;
    wants_advice?: boolean;
    emotion_detection_enabled?: boolean;
  }) =>
    apiFetch<User>("/auth/me", {
      method: "PATCH",
      body: updates,
      token,
    }),

  deleteAccount: (token: string) =>
    apiFetch<{ message: string; deleted: boolean }>("/auth/delete-account", {
      method: "DELETE",
      token,
    }),

  exportData: (token: string) =>
    apiFetch<any>("/auth/export-data", { token }),
};

// ── Journals ──────────────────────────────────────────
export interface EmotionData {
  emotions: Record<string, number>;
  dominant_emotion: string;
  intensity: number;
  confidence_score?: number;
  detection_method?: string;
  is_low_confidence?: boolean;
  caveats?: string[];
  summary?: string;
}

export interface JournalEntry {
  id: number;
  content: string;
  guided_question: string | null;
  word_count: number;
  created_at: string;
  emotion: EmotionData | null;
  crisis_support_shown?: boolean;
}

export interface OfflineEntry {
  id: string;
  content: string;
  guided_question?: string;
  queuedAt: number;
}

export const syncOfflineJournals = async (token: string) => {
  if (typeof window === "undefined" || !navigator.onLine) return;
  const queueStr = localStorage.getItem("offline_journal_queue");
  if (!queueStr) return;

  try {
    const queue: OfflineEntry[] = JSON.parse(queueStr);
    if (queue.length === 0) return;

    for (const entry of queue) {
      await apiFetch<JournalEntry>("/journals/", {
        method: "POST",
        body: { content: entry.content, guided_question: entry.guided_question },
        token,
      });
    }
    localStorage.removeItem("offline_journal_queue");
    console.log(`Synced ${queue.length} offline entries`);
  } catch (err) {
    console.error("Failed to sync offline journals", err);
  }
};

export const journals = {
  create: async (token: string, content: string, guided_question?: string) => {
    if (typeof window !== "undefined" && !navigator.onLine) {
      // Offline fallback
      const currentQueueStr = localStorage.getItem("offline_journal_queue") || "[]";
      const currentQueue = JSON.parse(currentQueueStr);
      const fakeId = Date.now();

      currentQueue.push({
        id: fakeId.toString(),
        content,
        guided_question,
        queuedAt: fakeId,
      });
      localStorage.setItem("offline_journal_queue", JSON.stringify(currentQueue));

      // Return a spoofed successful entry to update UI immediately
      return {
        id: fakeId,
        content,
        guided_question: guided_question || null,
        word_count: content.split(/\s+/).length,
        created_at: new Date().toISOString(),
        emotion: null,
      } as JournalEntry;
    }

    return apiFetch<JournalEntry>("/journals/", {
      method: "POST",
      body: { content, guided_question },
      token,
    });
  },

  list: (token: string, skip = 0, limit = 20) =>
    apiFetch<JournalEntry[]>(`/journals/?skip=${skip}&limit=${limit}`, { token }),

  get: (token: string, id: number) =>
    apiFetch<JournalEntry>(`/journals/${id}`, { token }),

  delete: (token: string, id: number) =>
    apiFetch<void>(`/journals/${id}`, { method: "DELETE", token }),

  onThisDay: (token: string) =>
    apiFetch<JournalEntry[]>("/journals/on-this-day", { token }),
};

// ── Analysis ──────────────────────────────────────────
export interface AnalysisResult {
  emotions: Record<string, number>;
  dominant_emotion: string;
  intensity: number;
  confidence_score: number;
  detection_method: string;
  is_low_confidence: boolean;
  safe_summary: string;
  caveats: string[];
}

export const analysis = {
  analyze: (token: string, text: string) =>
    apiFetch<AnalysisResult>("/analyze/", {
      method: "POST",
      body: { text },
      token,
    }),
};

// ── Insights & Trends ──────────────────────────────────
export interface EmotionTrend {
  period: string;
  total_entries: number;
  average_intensity: number;
  dominant_emotion: string;
  emotion_frequency: Record<string, number>;
  trends: Array<{
    emotion: string;
    direction: "rising" | "falling" | "stable";
    description: string;
  }>;
  behavioral_signals: string[];
  timeline?: Array<{
    date: string;
    intensity: number;
    emotion: string;
  }>;
}

export interface ReflectionPrompt {
  prompt: string;
  context: string | null;
  category: string;
  is_deep?: boolean;
}

export interface ActivityMapResponse {
  heatmap: Record<string, number>;
  current_streak: number;
  longest_streak: number;
  total_days: number;
}

// ── Reflection Summary (replaces "Diagnosis") ─────────────
export interface ReflectionItem {
  title: string;
  body: string;
  type: "uplift" | "observation" | "theme";
}

export interface ReflectionSummaryResponse {
  status: "ready" | "insufficient_data";
  message?: string;
  emotional_summary: {
    most_frequent_emotion: string;
    secondary_emotion: string | null;
    average_intensity: number;
    total_entries_analyzed: number;
    distribution: Record<string, number>;
  } | null;
  reflections: ReflectionItem[];
  disclaimer?: string;
}

export interface SemanticTheme {
  theme_name: string;
  entry_count: number;
  sample_entries: number[];
}

export const insights = {
  trends: (token: string, period: "week" | "month" = "week") =>
    apiFetch<EmotionTrend>(`/insights/trends?period=${period}`, { token }),

  weekly: (token: string) =>
    apiFetch<EmotionTrend>("/insights/trends?period=week", { token }),

  monthly: (token: string) =>
    apiFetch<EmotionTrend>("/insights/trends?period=month", { token }),

  prompts: (token: string) =>
    apiFetch<ReflectionPrompt[]>("/insights/prompts", { token }),

  guidedQuestion: () =>
    apiFetch<{ question: string; is_deep: boolean }>("/insights/guided-question"),

  activityMap: (token: string) =>
    apiFetch<ActivityMapResponse>("/insights/activity-map", { token }),

  reflectionSummary: (token: string) =>
    apiFetch<ReflectionSummaryResponse>("/insights/reflection-summary", { token }),

  semanticThemes: (token: string) =>
    apiFetch<{ themes: SemanticTheme[] }>("/insights/semantic-themes", { token }),
};

// ── Subscriptions & Stripe ─────────────────────────────────
export const stripe = {
  createCheckoutSession: (token: string) =>
    apiFetch<{ url: string }>("/stripe/create-checkout-session", {
      method: "POST",
      token,
    }),
};

// -- Therapist Sharing ---------------------------------
export interface TherapistLinkResponse {
  share_token: string | null;
  is_sharing_active: boolean;
}

export const therapist = {
  generateLink: (token: string, active: boolean) =>
    apiFetch<TherapistLinkResponse>(`/therapist/generate-link?active=${active}`, {
      method: "POST",
      token,
    }),

  getStatus: (token: string) =>
    apiFetch<TherapistLinkResponse>("/therapist/status", { token }),

  getInsights: (shareToken: string) =>
    apiFetch<any>(`/therapist/insights/${shareToken}`),
};

// -- ML Feedback ---------------------------------
export const submitEmotionFeedback = (token: string, entryId: number, isAccurate: boolean) =>
  apiFetch<{ status: string }>(`/insights/feedback/${entryId}?is_accurate=${isAccurate}`, {
    method: "POST",
    token,
  });
