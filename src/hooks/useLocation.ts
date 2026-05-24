import { useState, useEffect, useRef } from 'react';
import * as ExpoLocation from 'expo-location';
import { Coordinate } from '../types';

// Default to UMD campus center when location is unavailable
const UMD_CENTER: Coordinate = { latitude: 38.9869, longitude: -76.9426 };

interface LocationState {
  coordinate: Coordinate | null;
  error: string | null;
  loading: boolean;
  permissionGranted: boolean;
}

export function useLocation() {
  const [state, setState] = useState<LocationState>({
    coordinate: null,
    error: null,
    loading: true,
    permissionGranted: false,
  });

  const subRef = useRef<ExpoLocation.LocationSubscription | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      if (!mounted) return;

      if (status !== 'granted') {
        setState({
          coordinate: UMD_CENTER,
          error: 'Location permission denied. Showing campus center.',
          loading: false,
          permissionGranted: false,
        });
        return;
      }

      // Get a fast initial fix
      try {
        const loc = await ExpoLocation.getCurrentPositionAsync({
          accuracy: ExpoLocation.Accuracy.Balanced,
        });
        if (mounted) {
          setState({
            coordinate: {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            },
            error: null,
            loading: false,
            permissionGranted: true,
          });
        }
      } catch {
        if (mounted) {
          setState((s) => ({
            ...s,
            coordinate: UMD_CENTER,
            loading: false,
            permissionGranted: true,
          }));
        }
      }

      // Watch for updates
      subRef.current = await ExpoLocation.watchPositionAsync(
        { accuracy: ExpoLocation.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 5 },
        (loc) => {
          if (mounted) {
            setState((s) => ({
              ...s,
              coordinate: {
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude,
              },
            }));
          }
        }
      );
    })();

    return () => {
      mounted = false;
      subRef.current?.remove();
    };
  }, []);

  return state;
}
