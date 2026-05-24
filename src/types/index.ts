export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface BlueLight {
  id: string;
  coordinate: Coordinate;
  name: string;
  building?: string;
}

export interface Route {
  id: string;
  coordinates: Coordinate[];
  distanceMeters: number;
  durationSeconds: number;
  safetyScore: number;       // 0–100
  avgBlueLightDistanceM: number;
  nearbyBlueLightCount: number;
}

export type PinCategory = 'unsafe' | 'broken_light' | 'safe';

export interface CommunityPin {
  id: string;
  coordinate: Coordinate;
  category: PinCategory;
  description: string;
  upvotes: number;
  timestamp: number;
}

export interface SearchResult {
  id: string;
  name: string;
  coordinate: Coordinate;
  address?: string;
}

export interface EmergencyContact {
  name: string;
  phone: string;
}
