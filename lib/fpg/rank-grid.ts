/**
 * Google Maps rank grid: where a business shows up for one search, checked from a grid of points around it.
 * Pure helpers (no network). The live lookup is in rank-grid-live.ts.
 *
 * Written from scratch for Front Porch Growth. The idea of a map-pack "heatmap" is common to many local SEO
 * tools (BennettBlackCode/heatmapseo is one, under AGPL-3.0); no code from heatmapseo or any other tool is used.
 */

export const RANK_GRID_PATH = '/free-tools/maps-rank-grid';
export const RANK_GRID_FREE_SIZE = 3;
export const RANK_GRID_SIZES = [3, 5, 7] as const;
export type RankGridSize = (typeof RANK_GRID_SIZES)[number];
export const RANK_GRID_MAX_RADIUS_MILES = 15;
export const RANK_GRID_MIN_RADIUS_MILES = 0.5;
/** Results Google returns per point; past this a point counts as "not in the top 20". */
export const RANK_GRID_DEPTH = 20;

const MILE_METERS = 1609.344;
const EARTH_METERS = 6_371_000;

export type LatLng = { lat: number; lng: number };
export type GridPoint = LatLng & { row: number; col: number };
export type GridCell = GridPoint & { rank: number | null };

export type RankGridInput = {
  business: string;
  town: string;
  keyword: string;
  size: RankGridSize;
  radiusMiles: number;
};

export type RankGridSummary = {
  points: number;
  found: number;
  top3: number;
  /** Average rank, counting every point where the business was missing as 21. */
  averageRank: number;
  /** Average rank over the points where it was found, or null. */
  averageFoundRank: number | null;
};

export type RankGridResult = {
  input: RankGridInput;
  target: { name: string; address: string; location: LatLng };
  cells: GridCell[];
  summary: RankGridSummary;
  checkedAt: string;
};

function clean(value: unknown, max: number) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Validates the form. Throws with a plain message the page can show. */
export function parseRankGridInput(raw: Record<string, unknown>): RankGridInput {
  const business = clean(raw.business, 120);
  const town = clean(raw.town, 120);
  const keyword = clean(raw.keyword, 80);
  if (business.length < 2) throw new Error('Enter the business name as it appears on Google.');
  if (town.length < 2) throw new Error('Enter the town or address the business is in.');
  if (keyword.length < 2) throw new Error('Enter the search a customer would type, like "roof repair".');
  const sizeNum = Number(raw.size ?? RANK_GRID_FREE_SIZE);
  const size = ((RANK_GRID_SIZES as readonly number[]).includes(sizeNum) ? sizeNum : RANK_GRID_FREE_SIZE) as RankGridSize;
  const radius = Number(raw.radiusMiles ?? 3);
  const radiusMiles = Number.isFinite(radius)
    ? Math.min(RANK_GRID_MAX_RADIUS_MILES, Math.max(RANK_GRID_MIN_RADIUS_MILES, Math.round(radius * 10) / 10))
    : 3;
  return { business, town, keyword, size, radiusMiles };
}

/** Moves a point north/east by meters (good enough at town scale). */
export function offset(center: LatLng, northMeters: number, eastMeters: number): LatLng {
  const lat = center.lat + (northMeters / EARTH_METERS) * (180 / Math.PI);
  const lng = center.lng + (eastMeters / (EARTH_METERS * Math.cos((center.lat * Math.PI) / 180))) * (180 / Math.PI);
  return { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
}

/** size × size points, the business in the middle, the outer ring `radiusMiles` from it (row 0 is north). */
export function gridPoints(center: LatLng, size: RankGridSize, radiusMiles: number): GridPoint[] {
  const half = (size - 1) / 2;
  const step = half === 0 ? 0 : (radiusMiles * MILE_METERS) / half;
  const points: GridPoint[] = [];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      points.push({ row, col, ...offset(center, (half - row) * step, (col - half) * step) });
    }
  }
  return points;
}

/** Distance between neighboring points, used as the search bias radius at each point. */
export function stepMeters(size: RankGridSize, radiusMiles: number) {
  const half = (size - 1) / 2;
  return half === 0 ? radiusMiles * MILE_METERS : (radiusMiles * MILE_METERS) / half;
}

/** 1-based position of `placeId` in the ordered result ids, or null when it is not there. */
export function rankOf(resultIds: string[], placeId: string): number | null {
  const index = resultIds.slice(0, RANK_GRID_DEPTH).indexOf(placeId);
  return index < 0 ? null : index + 1;
}

export function summarizeGrid(cells: Array<{ rank: number | null }>): RankGridSummary {
  const found = cells.filter((c) => c.rank !== null) as Array<{ rank: number }>;
  const total = cells.reduce((sum, c) => sum + (c.rank ?? RANK_GRID_DEPTH + 1), 0);
  return {
    points: cells.length,
    found: found.length,
    top3: found.filter((c) => c.rank <= 3).length,
    averageRank: cells.length ? Math.round((total / cells.length) * 10) / 10 : RANK_GRID_DEPTH + 1,
    averageFoundRank: found.length ? Math.round((found.reduce((s, c) => s + c.rank, 0) / found.length) * 10) / 10 : null,
  };
}

/** Color band for a cell: top 3 green, 4-10 amber, 11-20 orange, missing red. */
export function rankBand(rank: number | null): 'top' | 'mid' | 'low' | 'none' {
  if (rank === null) return 'none';
  if (rank <= 3) return 'top';
  if (rank <= 10) return 'mid';
  return 'low';
}

/** One plain sentence about the grid, for the report header. */
export function gridHeadline(summary: RankGridSummary, keyword: string): string {
  if (summary.found === 0) return `Not in Google's top ${RANK_GRID_DEPTH} for "${keyword}" at any of the ${summary.points} points checked.`;
  return `In the top 3 for "${keyword}" at ${summary.top3} of ${summary.points} points, and in the top ${RANK_GRID_DEPTH} at ${summary.found}.`;
}

/** Escapes text for the printable report. */
export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] as string);
}
