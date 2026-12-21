/**
 * Optional live Google Places review lookup for /radar.
 * OFF unless RADAR_LIVE_REVIEWS=on and GOOGLE_MAPS_API_KEY is set, because Places
 * review fields can bill. Never invents reviews when the lookup is off or fails.
 */
import type { LiveReviewBatch } from '@/lib/fpg/radar';
import { competitorNames } from '@/lib/fpg/radar';

export function radarLiveReviewsEnabled() {
  return process.env.RADAR_LIVE_REVIEWS?.trim().toLowerCase() === 'on' && Boolean(process.env.GOOGLE_MAPS_API_KEY?.trim());
}

export function radarLiveLookupNote(enabled = radarLiveReviewsEnabled()) {
  if (enabled) return 'Live Google review lookup is on. Reviews below come from Google Places when a matching listing is found.';
  if (!process.env.GOOGLE_MAPS_API_KEY?.trim()) {
    return 'Live Google review lookup is off because GOOGLE_MAPS_API_KEY is not set. Paste public review snippets to analyze real customer language.';
  }
  return 'Live Google review lookup is off. Set RADAR_LIVE_REVIEWS=on with GOOGLE_MAPS_API_KEY to read public Google reviews. Until then, paste review snippets.';
}

type PlaceHit = { id: string; name: string; mapsUrl: string | null };

async function searchPlace(query: string, apiKey: string): Promise<PlaceHit | null> {
  const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.googleMapsUri',
    },
    body: JSON.stringify({ textQuery: query.slice(0, 120), pageSize: 1 }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as {
    places?: Array<{ id?: string; displayName?: { text?: string }; googleMapsUri?: string }>;
  };
  const place = payload.places?.[0];
  if (!place?.id) return null;
  return {
    id: place.id,
    name: place.displayName?.text || query,
    mapsUrl: place.googleMapsUri || null,
  };
}

async function placeReviews(place: PlaceHit, about: LiveReviewBatch['about'], apiKey: string): Promise<LiveReviewBatch | null> {
  const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(place.id)}`, {
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'id,displayName,googleMapsUri,reviews',
    },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as {
    displayName?: { text?: string };
    googleMapsUri?: string;
    reviews?: Array<{
      rating?: number;
      text?: { text?: string };
      originalText?: { text?: string };
      authorAttribution?: { displayName?: string };
    }>;
  };
  const reviews = (payload.reviews || [])
    .map((review) => ({
      text: (review.text?.text || review.originalText?.text || '').trim(),
      rating: typeof review.rating === 'number' ? review.rating : null,
      author: review.authorAttribution?.displayName?.trim() || null,
    }))
    .filter((review) => review.text.length >= 12)
    .slice(0, 5);
  if (!reviews.length) return null;
  return {
    placeName: payload.displayName?.text || place.name,
    about,
    mapsUrl: payload.googleMapsUri || place.mapsUrl,
    reviews,
  };
}

export async function fetchRadarLiveReviews(input: {
  business: string;
  trade: string;
  town: string;
  competitors: string;
}): Promise<{
  status: 'off' | 'unavailable' | 'done' | 'error' | 'partial';
  note: string;
  batches: LiveReviewBatch[];
}> {
  if (!radarLiveReviewsEnabled()) {
    return { status: process.env.GOOGLE_MAPS_API_KEY?.trim() ? 'off' : 'unavailable', note: radarLiveLookupNote(false), batches: [] };
  }
  const apiKey = process.env.GOOGLE_MAPS_API_KEY!.trim();
  const queries: Array<{ query: string; about: LiveReviewBatch['about'] }> = [
    { query: `${input.business} ${input.trade} ${input.town}`, about: 'business' },
    ...competitorNames(input.competitors).slice(0, 3).map((name) => ({
      query: `${name} ${input.town}`,
      about: 'competitor' as const,
    })),
  ];
  const batches: LiveReviewBatch[] = [];
  let failures = 0;
  for (const item of queries) {
    try {
      const place = await searchPlace(item.query, apiKey);
      if (!place) {
        failures += 1;
        continue;
      }
      const batch = await placeReviews(place, item.about, apiKey);
      if (batch) batches.push(batch);
      else failures += 1;
    } catch {
      failures += 1;
    }
  }
  if (!batches.length) {
    return {
      status: failures ? 'error' : 'done',
      note: 'Live Google review lookup ran, but no public review text came back. Paste review snippets to continue. This report does not invent reviews.',
      batches: [],
    };
  }
  return {
    status: failures ? 'partial' : 'done',
    note: `Live Google Places lookup returned review text for ${batches.map((batch) => batch.placeName).join(', ')}.`,
    batches,
  };
}
