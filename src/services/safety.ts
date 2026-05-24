import { BlueLight, Coordinate } from '../types';

// Haversine distance in meters
function haversineM(a: Coordinate, b: Coordinate): number {
  const R = 6371000;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

// Sample every ~30 m of shape to keep scoring fast
function sampleShape(coords: Coordinate[], intervalM = 30): Coordinate[] {
  if (coords.length <= 2) return coords;
  const sampled: Coordinate[] = [coords[0]];
  let accumulated = 0;
  for (let i = 1; i < coords.length; i++) {
    accumulated += haversineM(coords[i - 1], coords[i]);
    if (accumulated >= intervalM) {
      sampled.push(coords[i]);
      accumulated = 0;
    }
  }
  sampled.push(coords[coords.length - 1]);
  return sampled;
}

function nearestBlueLightDist(point: Coordinate, lights: BlueLight[]): number {
  let min = Infinity;
  for (const bl of lights) {
    const d = haversineM(point, bl.coordinate);
    if (d < min) min = d;
  }
  return min;
}

// Score 0–100: 100 = every sample point within 50 m of a blue light
// Scores decay linearly; avg ≥ 300 m away → score 0
const IDEAL_DIST_M = 50;
const MAX_DIST_M = 300;
const NEARBY_THRESHOLD_M = 150;

export function calculateSafetyScore(
  shape: Coordinate[],
  lights: BlueLight[]
): { score: number; avgDistanceM: number; nearbyCount: number } {
  const sample = sampleShape(shape, 30);
  const distances = sample.map((pt) => nearestBlueLightDist(pt, lights));
  const avg = distances.reduce((s, d) => s + d, 0) / distances.length;
  const nearbyCount = distances.filter((d) => d <= NEARBY_THRESHOLD_M).length;

  const raw =
    avg <= IDEAL_DIST_M
      ? 100
      : avg >= MAX_DIST_M
      ? 0
      : ((MAX_DIST_M - avg) / (MAX_DIST_M - IDEAL_DIST_M)) * 100;

  return {
    score: Math.round(Math.max(0, Math.min(100, raw))),
    avgDistanceM: Math.round(avg),
    nearbyCount,
  };
}

export function safetyColor(score: number): string {
  if (score >= 70) return '#4CAF50';  // green
  if (score >= 40) return '#FF9800';  // amber
  return '#F44336';                   // red
}

export function safetyLabel(score: number): string {
  if (score >= 70) return 'High Safety';
  if (score >= 40) return 'Moderate';
  return 'Low Safety';
}
