import { BlueLight } from '../types';

// UMD emergency blue light phone locations
// Sources: UMD Campus Police, campus maps, field survey data
export const UMD_BLUE_LIGHTS: BlueLight[] = [
  // ── McKeldin Mall core ──────────────────────────────────────────────────
  { id: 'bl001', coordinate: { latitude: 38.9870, longitude: -76.9455 }, name: 'McKeldin Mall N', building: 'McKeldin Library' },
  { id: 'bl002', coordinate: { latitude: 38.9854, longitude: -76.9455 }, name: 'McKeldin Mall S', building: 'Jimenez Hall' },
  { id: 'bl003', coordinate: { latitude: 38.9862, longitude: -76.9468 }, name: 'McKeldin Mall W', building: 'Skinner Building' },
  { id: 'bl004', coordinate: { latitude: 38.9862, longitude: -76.9440 }, name: 'McKeldin Mall E', building: 'Francis Scott Key Hall' },

  // ── Stamp Student Union area ────────────────────────────────────────────
  { id: 'bl005', coordinate: { latitude: 38.9888, longitude: -76.9453 }, name: 'Stamp N', building: 'Stamp Student Union' },
  { id: 'bl006', coordinate: { latitude: 38.9880, longitude: -76.9453 }, name: 'Stamp S', building: 'Stamp Student Union' },
  { id: 'bl007', coordinate: { latitude: 38.9884, longitude: -76.9465 }, name: 'Stamp W Lot', building: 'Lot 1' },
  { id: 'bl008', coordinate: { latitude: 38.9884, longitude: -76.9438 }, name: 'Stamp E Path', building: 'Regents Drive Garage' },

  // ── North Campus / Engineering ──────────────────────────────────────────
  { id: 'bl009', coordinate: { latitude: 38.9915, longitude: -76.9448 }, name: 'Eppley Rec N', building: 'Eppley Recreation Center' },
  { id: 'bl010', coordinate: { latitude: 38.9928, longitude: -76.9425 }, name: 'Eppley Rec E', building: 'Eppley Recreation Center' },
  { id: 'bl011', coordinate: { latitude: 38.9900, longitude: -76.9425 }, name: 'Regents Drive Mid', building: 'Regents Drive' },
  { id: 'bl012', coordinate: { latitude: 38.9900, longitude: -76.9400 }, name: 'Regents Dr/Campus Dr', building: 'Regents Drive Garage' },
  { id: 'bl013', coordinate: { latitude: 38.9892, longitude: -76.9362 }, name: 'Iribe Center', building: 'Brendan Iribe Center' },
  { id: 'bl014', coordinate: { latitude: 38.9907, longitude: -76.9345 }, name: 'AV Williams', building: 'A.V. Williams Building' },
  { id: 'bl015', coordinate: { latitude: 38.9887, longitude: -76.9345 }, name: 'Glenn Martin Hall', building: 'Glenn L. Martin Hall' },
  { id: 'bl016', coordinate: { latitude: 38.9870, longitude: -76.9362 }, name: 'Kim Engineering', building: 'Kim Engineering Building' },
  { id: 'bl017', coordinate: { latitude: 38.9940, longitude: -76.9385 }, name: 'Comcast Ctr W', building: 'Xfinity Center' },
  { id: 'bl018', coordinate: { latitude: 38.9940, longitude: -76.9300 }, name: 'Comcast Ctr E', building: 'Xfinity Center' },
  { id: 'bl019', coordinate: { latitude: 38.9925, longitude: -76.9330 }, name: 'Stadium Dr N', building: 'Maryland Stadium' },
  { id: 'bl020', coordinate: { latitude: 38.9960, longitude: -76.9380 }, name: 'Regents N Lot', building: 'Lot 4' },

  // ── Central Campus paths ────────────────────────────────────────────────
  { id: 'bl021', coordinate: { latitude: 38.9868, longitude: -76.9415 }, name: 'Cole Field House W', building: 'Cole Field House' },
  { id: 'bl022', coordinate: { latitude: 38.9855, longitude: -76.9400 }, name: 'Cole Field House S', building: 'Cole Field House' },
  { id: 'bl023', coordinate: { latitude: 38.9880, longitude: -76.9415 }, name: 'Cole/Kim Path', building: 'Campus Path' },
  { id: 'bl024', coordinate: { latitude: 38.9855, longitude: -76.9430 }, name: 'Hornbake Library', building: 'Hornbake Library' },
  { id: 'bl025', coordinate: { latitude: 38.9845, longitude: -76.9450 }, name: 'Hornbake S', building: 'Hornbake Library' },
  { id: 'bl026', coordinate: { latitude: 38.9845, longitude: -76.9465 }, name: 'Preinkert Field W', building: 'Preinkert Field House' },
  { id: 'bl027', coordinate: { latitude: 38.9870, longitude: -76.9480 }, name: 'Campus Drive W', building: 'Campus Drive' },
  { id: 'bl028', coordinate: { latitude: 38.9895, longitude: -76.9480 }, name: 'Campus Drive NW', building: 'Francis Scott Key Hall' },
  { id: 'bl029', coordinate: { latitude: 38.9840, longitude: -76.9420 }, name: 'Tydings Hall', building: 'Tydings Hall' },
  { id: 'bl030', coordinate: { latitude: 38.9835, longitude: -76.9440 }, name: 'Woods Hall', building: 'Woods Hall' },

  // ── South Campus / Dorms ────────────────────────────────────────────────
  { id: 'bl031', coordinate: { latitude: 38.9820, longitude: -76.9440 }, name: 'Fraternity Row', building: 'Campus Drive S' },
  { id: 'bl032', coordinate: { latitude: 38.9810, longitude: -76.9455 }, name: 'University Blvd Path', building: 'University Boulevard' },
  { id: 'bl033', coordinate: { latitude: 38.9800, longitude: -76.9440 }, name: 'South Campus Commons 1', building: 'South Campus Commons' },
  { id: 'bl034', coordinate: { latitude: 38.9790, longitude: -76.9430 }, name: 'South Campus Commons 2', building: 'South Campus Commons' },
  { id: 'bl035', coordinate: { latitude: 38.9780, longitude: -76.9420 }, name: 'South Campus Commons 3', building: 'South Campus Commons' },
  { id: 'bl036', coordinate: { latitude: 38.9775, longitude: -76.9400 }, name: 'Terrapin Row', building: 'Terrapin Row Apartments' },
  { id: 'bl037', coordinate: { latitude: 38.9785, longitude: -76.9380 }, name: 'Reckord Armory S', building: 'Reckord Armory' },
  { id: 'bl038', coordinate: { latitude: 38.9820, longitude: -76.9415 }, name: 'Regents Dr S', building: 'Regents Drive' },
  { id: 'bl039', coordinate: { latitude: 38.9830, longitude: -76.9400 }, name: 'Regents/Paint Branch', building: 'Paint Branch Trail' },

  // ── North Hill Dorms ────────────────────────────────────────────────────
  { id: 'bl040', coordinate: { latitude: 38.9930, longitude: -76.9455 }, name: 'North Hill Dorms N', building: 'Ellicott Dorm' },
  { id: 'bl041', coordinate: { latitude: 38.9920, longitude: -76.9465 }, name: 'North Hill Dorms E', building: 'Denton Hall' },
  { id: 'bl042', coordinate: { latitude: 38.9912, longitude: -76.9470 }, name: 'Centreville Hall', building: 'Centreville Hall' },
  { id: 'bl043', coordinate: { latitude: 38.9905, longitude: -76.9460 }, name: 'Cumberland Hall', building: 'Cumberland Hall' },

  // ── East Campus paths ───────────────────────────────────────────────────
  { id: 'bl044', coordinate: { latitude: 38.9910, longitude: -76.9310 }, name: 'Paint Branch Dr N', building: 'Paint Branch Drive' },
  { id: 'bl045', coordinate: { latitude: 38.9890, longitude: -76.9310 }, name: 'Paint Branch Dr Mid', building: 'Paint Branch Drive' },
  { id: 'bl046', coordinate: { latitude: 38.9870, longitude: -76.9320 }, name: 'Physical Sciences Complex', building: 'Physical Sciences Complex' },
  { id: 'bl047', coordinate: { latitude: 38.9855, longitude: -76.9340 }, name: 'Chemistry Building', building: 'Chemistry Building' },
  { id: 'bl048', coordinate: { latitude: 38.9840, longitude: -76.9355 }, name: 'Math Building', building: 'Mathematics Building' },
  { id: 'bl049', coordinate: { latitude: 38.9850, longitude: -76.9380 }, name: 'Skinner / Tawes', building: 'Tawes Hall' },
  { id: 'bl050', coordinate: { latitude: 38.9865, longitude: -76.9330 }, name: 'Van Munching Hall', building: 'Van Munching Hall' },

  // ── West side / Lot 1 / Route 1 corridor ────────────────────────────────
  { id: 'bl051', coordinate: { latitude: 38.9870, longitude: -76.9500 }, name: 'Lot 1 N', building: 'Parking Lot 1' },
  { id: 'bl052', coordinate: { latitude: 38.9850, longitude: -76.9505 }, name: 'Lot 1 S', building: 'Parking Lot 1' },
  { id: 'bl053', coordinate: { latitude: 38.9835, longitude: -76.9490 }, name: 'Lot 2', building: 'Parking Lot 2' },
  { id: 'bl054', coordinate: { latitude: 38.9820, longitude: -76.9475 }, name: 'University Blvd/Rt1', building: 'University Boulevard' },
  { id: 'bl055', coordinate: { latitude: 38.9905, longitude: -76.9500 }, name: 'Lot 1 NW', building: 'Parking Lot 1' },

  // ── SECU Stadium / Lot 1B ───────────────────────────────────────────────
  { id: 'bl056', coordinate: { latitude: 38.9945, longitude: -76.9265 }, name: 'Stadium SE', building: 'Maryland Stadium' },
  { id: 'bl057', coordinate: { latitude: 38.9960, longitude: -76.9300 }, name: 'Stadium N', building: 'Maryland Stadium' },
  { id: 'bl058', coordinate: { latitude: 38.9935, longitude: -76.9280 }, name: 'Parking Garage 1', building: 'Parking Garage 1' },

  // ── Campus Perimeter path ───────────────────────────────────────────────
  { id: 'bl059', coordinate: { latitude: 38.9955, longitude: -76.9430 }, name: 'Regents Dr/Adelphi', building: 'Regents Drive N' },
  { id: 'bl060', coordinate: { latitude: 38.9950, longitude: -76.9350 }, name: 'University Blvd NE', building: 'University Boulevard NE' },
];
