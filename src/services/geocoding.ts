import { SearchResult } from '../types';
import { searchBuildings } from '../data/buildings';

// UMD campus bounding box for Nominatim bounded search
const UMD_VIEWBOX = '-76.962,38.972,-76.922,39.001';

export async function searchLocations(query: string): Promise<SearchResult[]> {
  if (!query || query.trim().length < 2) return [];

  // Try Nominatim first with UMD bounds
  const nominatim = await searchNominatim(query);
  if (nominatim.length > 0) {
    // Merge with local building matches, deduplicating
    const local = searchBuildings(query);
    const ids = new Set(nominatim.map((r) => r.id));
    const extra = local.filter((b) => !ids.has(b.id));
    return [...nominatim, ...extra].slice(0, 5);
  }

  // Fallback: local building database fuzzy match
  return searchBuildings(query);
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

async function searchNominatim(query: string): Promise<SearchResult[]> {
  try {
    const url =
      `https://nominatim.openstreetmap.org/search` +
      `?q=${encodeURIComponent(query + ' University of Maryland College Park')}` +
      `&format=json` +
      `&bounded=1` +
      `&viewbox=${UMD_VIEWBOX}` +
      `&limit=5` +
      `&addressdetails=0`;

    const res = await fetch(url, {
      headers: { 'User-Agent': 'RealWalk-UMD-Safety-App/1.0' },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return [];

    const data: NominatimResult[] = await res.json();
    return data.map((item) => ({
      id: `nom_${item.place_id}`,
      name: shortenName(item.display_name),
      coordinate: {
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
      },
      address: item.display_name,
    }));
  } catch {
    return [];
  }
}

function shortenName(displayName: string): string {
  // Nominatim returns long comma-separated names; take the first 2 segments
  const parts = displayName.split(',');
  return parts.slice(0, 2).join(',').trim();
}

export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string> {
  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse` +
      `?lat=${latitude}&lon=${longitude}&format=json`;

    const res = await fetch(url, {
      headers: { 'User-Agent': 'RealWalk-UMD-Safety-App/1.0' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    const data = await res.json();
    return shortenName(data.display_name ?? '');
  } catch {
    return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  }
}
