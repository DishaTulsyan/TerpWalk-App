import { Coordinate, Route } from '../types';
import { calculateSafetyScore } from './safety';
import { UMD_BLUE_LIGHTS } from '../data/blueLights';

const VALHALLA_URL = 'https://valhalla1.openstreetmap.de/route';
const MAX_ALTERNATES = 3; // +1 primary = 4 total routes

// Decode Valhalla/Google precision-6 encoded polyline
function decodePolyline(encoded: string): Coordinate[] {
  const factor = 1e6;
  const coords: Coordinate[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let b: number;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    result = 0;
    shift = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    coords.push({ latitude: lat / factor, longitude: lng / factor });
  }

  return coords;
}

interface ValhallaTrip {
  legs: Array<{ shape: string }>;
  summary: { length: number; time: number };
}

interface ValhallaResponse {
  trip?: ValhallaTrip;
  alternates?: Array<{ trip: ValhallaTrip }>;
}

export async function fetchRoutes(
  origin: Coordinate,
  destination: Coordinate
): Promise<Route[]> {
  const body = {
    locations: [
      { lon: origin.longitude, lat: origin.latitude },
      { lon: destination.longitude, lat: destination.latitude },
    ],
    costing: 'pedestrian',
    costing_options: {
      pedestrian: {
        use_ferry: 0,
        use_living_streets: 1,
        use_tracks: 0.5,
        sidewalk_factor: 1.0,
        alley_factor: 0.1,
      },
    },
    alternates: MAX_ALTERNATES,
    directions_options: { units: 'meters' },
  };

  const res = await fetch(VALHALLA_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'RealWalk-UMD-Safety-App/1.0',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) throw new Error(`Valhalla error: ${res.status}`);

  const data: ValhallaResponse = await res.json();

  const trips: ValhallaTrip[] = [];
  if (data.trip) trips.push(data.trip);
  (data.alternates ?? []).forEach((alt) => trips.push(alt.trip));

  const routes: Route[] = trips.map((trip, i) => {
    const shape = trip.legs.flatMap((leg) => decodePolyline(leg.shape));
    const distanceMeters = trip.summary.length;
    const durationSeconds = trip.summary.time;
    const { score, avgDistanceM, nearbyCount } = calculateSafetyScore(shape, UMD_BLUE_LIGHTS);

    return {
      id: `route_${i}`,
      coordinates: shape,
      distanceMeters,
      durationSeconds,
      safetyScore: score,
      avgBlueLightDistanceM: avgDistanceM,
      nearbyBlueLightCount: nearbyCount,
    };
  });

  // Sort safest first
  return routes.sort((a, b) => b.safetyScore - a.safetyScore);
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1609.34).toFixed(1)} mi`;
}

export function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)} h ${mins % 60} min`;
}
