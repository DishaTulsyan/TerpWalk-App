import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT, LongPressEvent } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

import { UMD_BLUE_LIGHTS } from '../data/blueLights';
import { fetchRoutes } from '../services/routing';
import { getEmergencyContact } from '../services/storage';
import { safetyColor } from '../services/safety';
import { useLocation } from '../hooks/useLocation';
import { usePins } from '../hooks/usePins';

import LayerToggles from '../components/LayerToggles';
import SearchPanel from '../components/SearchPanel';
import RouteCards from '../components/RouteCards';
import { AddPinModal, ViewPinModal, PIN_META } from '../components/PinModal';
import EmergencySheet from '../components/EmergencySheet';
import EmergencyContactModal from '../components/EmergencyContactModal';

import { Route, SearchResult, Coordinate, CommunityPin, EmergencyContact } from '../types';

const UMD_REGION = {
  latitude: 38.9869,
  longitude: -76.9426,
  latitudeDelta: 0.025,
  longitudeDelta: 0.025,
};

const ROUTE_COLORS = ['#E21833', '#FFD200', '#2196F3', '#9C27B0'];

const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a2e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8a8a9a' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#c0a060' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#c0a060' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1e2f1e' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#4a7a4a' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2d3748' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1a2030' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#7a8090' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#4a4a5a' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#1a1a2e' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#2a3050' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0a1628' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3a5070' }] },
];

type ActivePanel = 'search' | 'routes' | 'emergency' | 'none';

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const { coordinate: userLocation, permissionGranted } = useLocation();
  const { pins, addPin, upvotePin, deletePin } = usePins();

  // Layer visibility
  const [showBlueLights, setShowBlueLights] = useState(true);
  const [showPins, setShowPins] = useState(true);

  // Routes state
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(false);

  // UI panels
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');

  // Pin modals
  const [addPinCoordinate, setAddPinCoordinate] = useState<Coordinate | null>(null);
  const [viewingPin, setViewingPin] = useState<CommunityPin | null>(null);

  // Emergency contact
  const [emergencyContact, setEmergencyContactState] = useState<EmergencyContact | null>(null);
  const [showContactModal, setShowContactModal] = useState(false);

  // Recenter pulse animation
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    getEmergencyContact().then(setEmergencyContactState);
  }, []);

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? routes[0] ?? null;

  // ── Route planning ──────────────────────────────────────────────────────────

  async function handleFindRoutes(origin: SearchResult, destination: SearchResult) {
    setActivePanel('none');
    setIsLoadingRoutes(true);
    setRoutes([]);
    setSelectedRouteId(null);

    const resolvedOrigin =
      origin.id === '__my_location__' && userLocation
        ? { ...origin, coordinate: userLocation }
        : origin;

    try {
      const found = await fetchRoutes(resolvedOrigin.coordinate, destination.coordinate);
      if (found.length === 0) {
        Alert.alert('No routes found', 'Try a different destination or check your connection.');
        return;
      }
      setRoutes(found);
      setSelectedRouteId(found[0].id);
      setActivePanel('routes');

      // Fit map to the safest route
      const coords = found[0].coordinates;
      if (coords.length > 0) {
        mapRef.current?.fitToCoordinates(coords, {
          edgePadding: { top: 120, right: 40, bottom: 280, left: 40 },
          animated: true,
        });
      }
    } catch (err) {
      Alert.alert(
        'Routing Failed',
        'Could not fetch routes. Make sure you have an internet connection.',
      );
    } finally {
      setIsLoadingRoutes(false);
    }
  }

  // ── Map interactions ────────────────────────────────────────────────────────

  function handleLongPress(e: LongPressEvent) {
    const coord = e.nativeEvent.coordinate;
    setAddPinCoordinate(coord);
  }

  async function handleAddPin(category: Parameters<typeof addPin>[1], description: string) {
    if (!addPinCoordinate) return;
    await addPin(addPinCoordinate, category, description);
    setAddPinCoordinate(null);
  }

  // ── Recenter ────────────────────────────────────────────────────────────────

  function recenter() {
    if (!userLocation) return;
    mapRef.current?.animateToRegion({
      ...userLocation,
      latitudeDelta: 0.008,
      longitudeDelta: 0.008,
    }, 500);
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.3, duration: 150, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
  }

  const topPad = insets.top + 10;

  return (
    <View style={styles.container}>
      {/* ── Map ── */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        provider={PROVIDER_DEFAULT}
        initialRegion={UMD_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
        customMapStyle={DARK_MAP_STYLE}
        onLongPress={handleLongPress}
      >
        {/* Route polylines (unselected, behind) */}
        {routes.map((route, idx) => {
          const isSelected = route.id === selectedRouteId;
          if (isSelected) return null;
          return (
            <Polyline
              key={route.id}
              coordinates={route.coordinates}
              strokeColor={ROUTE_COLORS[idx % ROUTE_COLORS.length] + '55'}
              strokeWidth={4}
              tappable
              onPress={() => setSelectedRouteId(route.id)}
            />
          );
        })}

        {/* Selected route (on top) */}
        {selectedRoute && (
          <Polyline
            key={`${selectedRoute.id}_selected`}
            coordinates={selectedRoute.coordinates}
            strokeColor={safetyColor(selectedRoute.safetyScore)}
            strokeWidth={6}
            lineDashPattern={undefined}
          />
        )}

        {/* Blue light markers */}
        {showBlueLights &&
          UMD_BLUE_LIGHTS.map((bl) => (
            <Marker
              key={bl.id}
              coordinate={bl.coordinate}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges={false}
            >
              <View style={styles.blueLightMarker}>
                <MaterialIcons name="emergency" size={10} color="#fff" />
              </View>
            </Marker>
          ))}

        {/* Community pins */}
        {showPins &&
          pins.map((pin) => {
            const meta = PIN_META[pin.category];
            return (
              <Marker
                key={pin.id}
                coordinate={pin.coordinate}
                anchor={{ x: 0.5, y: 1 }}
                tracksViewChanges={false}
                onPress={() => setViewingPin(pin)}
              >
                <View style={[styles.pinMarker, { backgroundColor: meta.color }]}>
                  <MaterialIcons name={meta.icon} size={14} color="#fff" />
                </View>
              </Marker>
            );
          })}
      </MapView>

      {/* ── Top bar ── */}
      <View style={[styles.topBar, { top: topPad }]}>
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => setActivePanel('search')}
          activeOpacity={0.85}
        >
          <MaterialIcons name="search" size={20} color="#888" />
          <Text style={styles.searchPlaceholder}>
            {routes.length > 0 ? 'Search new destination…' : 'Where are you going?'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.contactBtn}
          onPress={() => setShowContactModal(true)}
        >
          <MaterialIcons
            name={emergencyContact ? 'person' : 'person-add'}
            size={22}
            color={emergencyContact ? '#4CAF50' : '#888'}
          />
        </TouchableOpacity>
      </View>

      {/* ── Layer toggles ── */}
      <LayerToggles
        showBlueLights={showBlueLights}
        showPins={showPins}
        onToggleBlueLights={() => setShowBlueLights((v) => !v)}
        onTogglePins={() => setShowPins((v) => !v)}
      />

      {/* ── Loading indicator ── */}
      {isLoadingRoutes && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#E21833" />
            <Text style={styles.loadingText}>Finding safe routes…</Text>
          </View>
        </View>
      )}

      {/* ── Bottom FABs ── */}
      {activePanel !== 'routes' && (
        <View style={[styles.fabRow, { bottom: insets.bottom + 24 }]}>
          {/* Report */}
          <TouchableOpacity
            style={styles.reportFab}
            onPress={() => Alert.alert('Add Report', 'Long-press on the map where you want to report a location.')}
          >
            <MaterialIcons name="add-location-alt" size={22} color="#FF9800" />
            <Text style={styles.fabLabel}>Report</Text>
          </TouchableOpacity>

          {/* Recenter */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity style={styles.recenterFab} onPress={recenter}>
              <MaterialIcons name="my-location" size={24} color="#FFF" />
            </TouchableOpacity>
          </Animated.View>

          {/* Emergency */}
          <TouchableOpacity
            style={styles.emergencyFab}
            onPress={() => setActivePanel('emergency')}
          >
            <MaterialIcons name="emergency" size={22} color="#fff" />
            <Text style={styles.emergencyFabLabel}>SOS</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Route cards bottom sheet ── */}
      {activePanel === 'routes' && routes.length > 0 && (
        <RouteCards
          routes={routes}
          selectedId={selectedRouteId}
          onSelect={(id) => {
            setSelectedRouteId(id);
            const r = routes.find((r) => r.id === id);
            if (r) {
              mapRef.current?.fitToCoordinates(r.coordinates, {
                edgePadding: { top: 120, right: 40, bottom: 300, left: 40 },
                animated: true,
              });
            }
          }}
          onClose={() => {
            setActivePanel('none');
            setRoutes([]);
            setSelectedRouteId(null);
          }}
        />
      )}

      {/* ── SOS bottom sheet ── */}
      {activePanel === 'emergency' && (
        <EmergencySheet
          userLocation={userLocation}
          contact={emergencyContact}
          onEditContact={() => setShowContactModal(true)}
          onClose={() => setActivePanel('none')}
        />
      )}

      {/* ── Search panel (full overlay) ── */}
      {activePanel === 'search' && (
        <SearchPanel
          userLocation={userLocation}
          onClose={() => setActivePanel('none')}
          onSubmit={handleFindRoutes}
        />
      )}

      {/* ── Add pin modal ── */}
      {addPinCoordinate && (
        <AddPinModal
          coordinate={addPinCoordinate}
          onSubmit={handleAddPin}
          onCancel={() => setAddPinCoordinate(null)}
        />
      )}

      {/* ── View pin modal ── */}
      {viewingPin && (
        <ViewPinModal
          pin={viewingPin}
          onUpvote={() => { upvotePin(viewingPin.id); setViewingPin(null); }}
          onDelete={() => { deletePin(viewingPin.id); setViewingPin(null); }}
          onClose={() => setViewingPin(null)}
        />
      )}

      {/* ── Emergency contact modal ── */}
      <EmergencyContactModal
        visible={showContactModal}
        onClose={() => setShowContactModal(false)}
        onSave={(c) => setEmergencyContactState(c)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F' },

  // Top bar
  topBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 6,
  },
  searchPlaceholder: { color: '#666', fontSize: 15 },
  contactBtn: {
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 6,
  },

  // Blue light markers
  blueLightMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1565C0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#42A5F5',
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },

  // Community pin markers
  pinMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 4,
  },

  // Loading
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  loadingCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  loadingText: { color: '#CCC', fontSize: 14, fontWeight: '600' },

  // FABs
  fabRow: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reportFab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1A1200',
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#FF980044',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  fabLabel: { color: '#FF9800', fontSize: 14, fontWeight: '700' },
  recenterFab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  emergencyFab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#8B0000',
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E21833',
    shadowColor: '#E21833',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  emergencyFabLabel: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
});
