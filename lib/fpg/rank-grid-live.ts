/**
 * Live Google lookups for the Maps rank grid. Server only: GOOGLE_MAPS_API_KEY never reaches the browser.
 *
 * One Text Search finds the business (id and location). Then each grid point runs the customer's search with a
 * location bias around that point and asks only for place ids, which keeps each point on Google's cheapest
 * Text Search tier. This approximates what someone searching near that point sees; Google's own results also
 * depend on the searcher's device, history and the exact spot, so treat a grid as a trend, not a guarantee.
 */
import {
  gridPoints,
  rankOf,
  RANK_GRID_DEPTH,
  stepMeters,
  summarizeGrid,
  type GridCell,
  type LatLng,
  type RankGridInput,
  type RankGridResult,
} from './rank-grid';

export class RankGridError extends Error {
  constructor(
    message: string,
    readonly status = 502,
  ) {
    super(message);
  }
}

const ENDPOINT = 'https://places.googleapis.com/v1/places:searchText';

function mapsKey() {
  const key = process.env.GOOGLE_MAPS_API_KEY?.trim();
  if (!key) throw new RankGridError('The rank grid is not switched on yet. No search was sent.', 503);
  return key;
}

function scrub(message: string) {
  return message.replace(/key=[^&\s]+/gi, 'key=redacted').slice(0, 300);
}

async function textSearch(apiKey: string, body: Record<string, unknown>, fieldMask: string) {
  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': fieldMask },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12_000),
      cache: 'no-store',
    });
  } catch {
    throw new RankGridError('Google could not be reached. Try again in a minute.');
  }
  const payload = (await response.json().catch(() => ({}))) as {
    places?: Array<{ id?: string; displayName?: { text?: string }; formattedAddress?: string; location?: { latitude?: number; longitude?: number } }>;
    error?: { message?: string };
  };
  if (!response.ok) throw new RankGridError(scrub(payload.error?.message || `Google search failed (${response.status}).`), response.status === 429 ? 429 : 502);
  return payload.places ?? [];
}

async function findTarget(apiKey: string, input: RankGridInput) {
  const places = await textSearch(
    apiKey,
    { textQuery: `${input.business} ${input.town}`, pageSize: 1 },
    'places.id,places.displayName,places.formattedAddress,places.location',
  );
  const place = places[0];
  const lat = place?.location?.latitude;
  const lng = place?.location?.longitude;
  if (!place?.id || typeof lat !== 'number' || typeof lng !== 'number') {
    throw new RankGridError('Google did not find that business. Use the name exactly as it shows on Google Maps.', 404);
  }
  return { id: place.id, name: place.displayName?.text || input.business, address: place.formattedAddress || '', location: { lat, lng } as LatLng };
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      out[index] = await fn(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

export async function runRankGrid(input: RankGridInput): Promise<RankGridResult> {
  const apiKey = mapsKey();
  const target = await findTarget(apiKey, input);
  const radius = Math.max(500, Math.round(stepMeters(input.size, input.radiusMiles)));
  const points = gridPoints(target.location, input.size, input.radiusMiles);
  const cells: GridCell[] = await mapLimit(points, 5, async (point) => {
    const places = await textSearch(
      apiKey,
      {
        textQuery: input.keyword,
        pageSize: RANK_GRID_DEPTH,
        locationBias: { circle: { center: { latitude: point.lat, longitude: point.lng }, radius } },
      },
      'places.id',
    );
    return { ...point, rank: rankOf(places.map((p) => p.id ?? ''), target.id) };
  });
  return {
    input,
    target: { name: target.name, address: target.address, location: target.location },
    cells,
    summary: summarizeGrid(cells),
    checkedAt: new Date().toISOString(),
  };
}
