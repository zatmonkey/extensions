import { getPreferenceValues } from "@raycast/api";

const BASE_URL = "https://newsflash.sh";

/** Category vocabulary served by the Newsflash API. */
export const CATEGORIES = [
  "crypto",
  "tradfi",
  "business",
  "tech",
  "politics",
  "world",
  "science",
  "health",
  "energy",
  "sports",
] as const;

export interface NewsEvent {
  id: number;
  canonical_title: string;
  summary: string | null;
  category: string;
  first_seen_at: string;
  last_seen_at: string;
  article_count: number;
  source_count: number;
  sources: string[];
  corroboration: number;
  confidence: number;
  /** Only present on semantic search results. */
  relevance?: number;
}

export interface EventArticle {
  source: string;
  title: string;
  url: string;
  summary: string | null;
  published_at: string;
}

export interface EventDetail extends NewsEvent {
  articles: EventArticle[];
}

interface EventsResponse {
  count: number;
  events: NewsEvent[];
}

function headers(): Record<string, string> {
  const { apiKey } = getPreferenceValues<Preferences>();
  const h: Record<string, string> = { Accept: "application/json" };
  if (apiKey) h.Authorization = `Bearer ${apiKey}`;
  return h;
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, { headers: headers(), signal });
  if (!res.ok) {
    let message = `Newsflash API error (HTTP ${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // keep the generic message
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

/**
 * Search events. Uses semantic search when a query is given, falling back to
 * keyword matching if the deployment has semantic search disabled (HTTP 503).
 */
export async function searchEvents(query: string, signal?: AbortSignal): Promise<NewsEvent[]> {
  const q = query.trim();
  if (!q) {
    const { events } = await request<EventsResponse>("/api/events?limit=25", signal);
    return events;
  }
  const encoded = encodeURIComponent(q);
  try {
    const { events } = await request<EventsResponse>(`/api/events?q=${encoded}&semantic=1&limit=25`, signal);
    return events;
  } catch (error) {
    if (error instanceof Error && error.message.includes("semantic search is not configured")) {
      const { events } = await request<EventsResponse>(`/api/events?q=${encoded}&limit=25`, signal);
      return events;
    }
    throw error;
  }
}

/** Top stories: most-corroborated recent events (corroboration >= 2), optionally per category. */
export async function topStories(category: string | undefined, signal?: AbortSignal): Promise<NewsEvent[]> {
  const params = new URLSearchParams({ limit: "100" });
  if (category) params.set("category", category);
  const { events } = await request<EventsResponse>(`/api/events?${params.toString()}`, signal);
  return events.filter((event) => event.corroboration >= 2).sort((a, b) => b.corroboration - a.corroboration);
}

/** A single event with its corroborating articles. */
export function getEventDetail(id: number, signal?: AbortSignal): Promise<EventDetail> {
  return request<EventDetail>(`/api/events/${id}`, signal);
}

/** Shareable API link for an event. */
export function eventLink(id: number): string {
  return `${BASE_URL}/api/events/${id}`;
}

export function confidenceLabel(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}
