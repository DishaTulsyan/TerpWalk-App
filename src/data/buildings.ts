import { SearchResult } from '../types';

export const UMD_BUILDINGS: SearchResult[] = [
  // Academic buildings
  { id: 'b001', name: 'McKeldin Library', coordinate: { latitude: 38.9862, longitude: -76.9455 }, address: 'McKeldin Library, UMD' },
  { id: 'b002', name: 'Stamp Student Union', coordinate: { latitude: 38.9884, longitude: -76.9449 }, address: 'Stamp Student Union, UMD' },
  { id: 'b003', name: 'Jimenez Hall', coordinate: { latitude: 38.9847, longitude: -76.9447 }, address: 'Jimenez Hall, UMD' },
  { id: 'b004', name: 'Hornbake Library', coordinate: { latitude: 38.9850, longitude: -76.9450 }, address: 'Hornbake Library, UMD' },
  { id: 'b005', name: 'Tydings Hall', coordinate: { latitude: 38.9840, longitude: -76.9418 }, address: 'Tydings Hall, UMD' },
  { id: 'b006', name: 'Skinner Building', coordinate: { latitude: 38.9862, longitude: -76.9470 }, address: 'Skinner Building, UMD' },
  { id: 'b007', name: 'Woods Hall', coordinate: { latitude: 38.9833, longitude: -76.9442 }, address: 'Woods Hall, UMD' },
  { id: 'b008', name: 'Francis Scott Key Hall', coordinate: { latitude: 38.9860, longitude: -76.9440 }, address: 'Francis Scott Key Hall, UMD' },
  { id: 'b009', name: 'Tawes Hall', coordinate: { latitude: 38.9849, longitude: -76.9380 }, address: 'Tawes Hall, UMD' },

  // Engineering cluster
  { id: 'b010', name: 'Brendan Iribe Center', coordinate: { latitude: 38.9892, longitude: -76.9362 }, address: 'Brendan Iribe Center for CS, UMD' },
  { id: 'b011', name: 'Kim Engineering Building', coordinate: { latitude: 38.9867, longitude: -76.9361 }, address: 'Kim Engineering Building, UMD' },
  { id: 'b012', name: 'Glenn L. Martin Hall', coordinate: { latitude: 38.9887, longitude: -76.9342 }, address: 'Glenn L. Martin Hall, UMD' },
  { id: 'b013', name: 'A.V. Williams Building', coordinate: { latitude: 38.9907, longitude: -76.9345 }, address: 'A.V. Williams Building, UMD' },
  { id: 'b014', name: 'Chemical and Nuclear Engineering', coordinate: { latitude: 38.9877, longitude: -76.9348 }, address: 'Chemical & Nuclear Engineering, UMD' },

  // Science cluster
  { id: 'b015', name: 'Physical Sciences Complex', coordinate: { latitude: 38.9870, longitude: -76.9321 }, address: 'Physical Sciences Complex, UMD' },
  { id: 'b016', name: 'Chemistry Building', coordinate: { latitude: 38.9857, longitude: -76.9341 }, address: 'Chemistry Building, UMD' },
  { id: 'b017', name: 'Mathematics Building', coordinate: { latitude: 38.9840, longitude: -76.9356 }, address: 'Mathematics Building, UMD' },
  { id: 'b018', name: 'Van Munching Hall', coordinate: { latitude: 38.9865, longitude: -76.9330 }, address: 'Van Munching Hall (Business), UMD' },

  // Recreation & Athletics
  { id: 'b019', name: 'Eppley Recreation Center', coordinate: { latitude: 38.9928, longitude: -76.9425 }, address: 'Eppley Recreation Center, UMD' },
  { id: 'b020', name: 'Cole Field House', coordinate: { latitude: 38.9868, longitude: -76.9386 }, address: 'Cole Field House, UMD' },
  { id: 'b021', name: 'Xfinity Center (Comcast Center)', coordinate: { latitude: 38.9941, longitude: -76.9298 }, address: 'Xfinity Center, UMD' },
  { id: 'b022', name: 'Maryland Stadium', coordinate: { latitude: 38.9953, longitude: -76.9280 }, address: 'Maryland Stadium (SECU), UMD' },

  // Dorms – North
  { id: 'b023', name: 'Ellicott Hall', coordinate: { latitude: 38.9933, longitude: -76.9453 }, address: 'Ellicott Hall, UMD' },
  { id: 'b024', name: 'Denton Hall', coordinate: { latitude: 38.9922, longitude: -76.9462 }, address: 'Denton Hall, UMD' },
  { id: 'b025', name: 'Centreville Hall', coordinate: { latitude: 38.9912, longitude: -76.9471 }, address: 'Centreville Hall, UMD' },
  { id: 'b026', name: 'Cumberland Hall', coordinate: { latitude: 38.9905, longitude: -76.9461 }, address: 'Cumberland Hall, UMD' },
  { id: 'b027', name: 'Hagerstown Hall', coordinate: { latitude: 38.9915, longitude: -76.9450 }, address: 'Hagerstown Hall, UMD' },

  // Dorms – South
  { id: 'b028', name: 'South Campus Commons', coordinate: { latitude: 38.9790, longitude: -76.9430 }, address: 'South Campus Commons, UMD' },
  { id: 'b029', name: 'Terrapin Row', coordinate: { latitude: 38.9775, longitude: -76.9395 }, address: 'Terrapin Row Apartments, UMD' },
  { id: 'b030', name: 'Prince Frederick Hall', coordinate: { latitude: 38.9830, longitude: -76.9455 }, address: 'Prince Frederick Hall, UMD' },

  // Landmarks / transit
  { id: 'b031', name: 'UMD Campus (Main Entrance)', coordinate: { latitude: 38.9820, longitude: -76.9475 }, address: 'Route 1 @ UMD Main Entrance' },
  { id: 'b032', name: 'UMD Metro Station (Shuttle Stop)', coordinate: { latitude: 38.9784, longitude: -76.9416 }, address: 'College Park Metro Shuttle Stop, UMD' },
  { id: 'b033', name: 'Regents Drive Garage', coordinate: { latitude: 38.9900, longitude: -76.9408 }, address: 'Regents Drive Parking Garage, UMD' },
  { id: 'b034', name: 'Chapel Field', coordinate: { latitude: 38.9845, longitude: -76.9430 }, address: 'Chapel Field, UMD' },
  { id: 'b035', name: 'Reckord Armory', coordinate: { latitude: 38.9790, longitude: -76.9383 }, address: 'Reckord Armory, UMD' },
];

export function searchBuildings(query: string): SearchResult[] {
  if (!query || query.trim().length < 2) return [];
  const q = query.toLowerCase();
  return UMD_BUILDINGS.filter(
    (b) =>
      b.name.toLowerCase().includes(q) ||
      (b.address ?? '').toLowerCase().includes(q)
  ).slice(0, 5);
}
