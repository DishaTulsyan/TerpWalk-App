import { useState, useEffect, useCallback } from 'react';
import { CommunityPin, Coordinate, PinCategory } from '../types';
import * as storage from '../services/storage';

export function usePins() {
  const [pins, setPins] = useState<CommunityPin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storage.getPins().then((p) => {
      setPins(p);
      setLoading(false);
    });
  }, []);

  const addPin = useCallback(
    async (coordinate: Coordinate, category: PinCategory, description: string) => {
      const pin = await storage.addPin(coordinate, category, description);
      setPins((prev) => [...prev, pin]);
      return pin;
    },
    []
  );

  const upvotePin = useCallback(async (id: string) => {
    await storage.upvotePin(id);
    setPins((prev) =>
      prev.map((p) => (p.id === id ? { ...p, upvotes: p.upvotes + 1 } : p))
    );
  }, []);

  const deletePin = useCallback(async (id: string) => {
    await storage.deletePin(id);
    setPins((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { pins, loading, addPin, upvotePin, deletePin };
}
