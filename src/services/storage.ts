import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommunityPin, EmergencyContact, PinCategory } from '../types';

const PINS_KEY = '@realwalk:community_pins';
const CONTACT_KEY = '@realwalk:emergency_contact';

// ── Community Pins ────────────────────────────────────────────────────────────

export async function getPins(): Promise<CommunityPin[]> {
  try {
    const raw = await AsyncStorage.getItem(PINS_KEY);
    return raw ? (JSON.parse(raw) as CommunityPin[]) : [];
  } catch {
    return [];
  }
}

export async function addPin(
  coordinate: { latitude: number; longitude: number },
  category: PinCategory,
  description: string
): Promise<CommunityPin> {
  const pins = await getPins();
  const pin: CommunityPin = {
    id: `pin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    coordinate,
    category,
    description: description.trim(),
    upvotes: 0,
    timestamp: Date.now(),
  };
  await AsyncStorage.setItem(PINS_KEY, JSON.stringify([...pins, pin]));
  return pin;
}

export async function upvotePin(id: string): Promise<void> {
  const pins = await getPins();
  const updated = pins.map((p) =>
    p.id === id ? { ...p, upvotes: p.upvotes + 1 } : p
  );
  await AsyncStorage.setItem(PINS_KEY, JSON.stringify(updated));
}

export async function deletePin(id: string): Promise<void> {
  const pins = await getPins();
  await AsyncStorage.setItem(
    PINS_KEY,
    JSON.stringify(pins.filter((p) => p.id !== id))
  );
}

// ── Emergency Contact ─────────────────────────────────────────────────────────

export async function getEmergencyContact(): Promise<EmergencyContact | null> {
  try {
    const raw = await AsyncStorage.getItem(CONTACT_KEY);
    return raw ? (JSON.parse(raw) as EmergencyContact) : null;
  } catch {
    return null;
  }
}

export async function setEmergencyContact(
  contact: EmergencyContact
): Promise<void> {
  await AsyncStorage.setItem(CONTACT_KEY, JSON.stringify(contact));
}

export async function clearEmergencyContact(): Promise<void> {
  await AsyncStorage.removeItem(CONTACT_KEY);
}
