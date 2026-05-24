import React from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Route } from '../types';
import { formatDistance, formatDuration } from '../services/routing';
import { safetyColor, safetyLabel } from '../services/safety';

interface Props {
  routes: Route[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export default function RouteCards({ routes, selectedId, onSelect, onClose }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.handle} />
      <View style={styles.header}>
        <Text style={styles.title}>{routes.length} Route{routes.length !== 1 ? 's' : ''} Found</Text>
        <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <MaterialIcons name="close" size={22} color="#AAA" />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {routes.map((route, index) => (
          <RouteCard
            key={route.id}
            route={route}
            index={index}
            isSelected={route.id === selectedId}
            isSafest={index === 0}
            onPress={() => onSelect(route.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function RouteCard({
  route,
  index,
  isSelected,
  isSafest,
  onPress,
}: {
  route: Route;
  index: number;
  isSelected: boolean;
  isSafest: boolean;
  onPress: () => void;
}) {
  const color = safetyColor(route.safetyScore);
  return (
    <TouchableOpacity
      style={[styles.card, isSelected && styles.cardSelected, { borderColor: isSelected ? color : '#333' }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {isSafest && (
        <View style={[styles.badge, { backgroundColor: color }]}>
          <MaterialIcons name="verified-user" size={10} color="#fff" />
          <Text style={styles.badgeText}>Safest</Text>
        </View>
      )}

      {/* Safety score ring */}
      <View style={styles.scoreRow}>
        <View style={[styles.scoreBadge, { backgroundColor: color + '22', borderColor: color }]}>
          <Text style={[styles.scoreNum, { color }]}>{route.safetyScore}</Text>
          <Text style={[styles.scoreMax, { color }]}>/100</Text>
        </View>
        <View style={styles.scoreLabels}>
          <Text style={[styles.safetyLabel, { color }]}>{safetyLabel(route.safetyScore)}</Text>
          <Text style={styles.routeNum}>Route {index + 1}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <Stat icon="directions-walk" value={formatDistance(route.distanceMeters)} />
        <Stat icon="schedule" value={formatDuration(route.durationSeconds)} />
        <Stat icon="emergency" value={`${route.nearbyBlueLightCount} lights`} color="#2196F3" />
      </View>

      <Text style={styles.avgDist}>
        Avg {route.avgBlueLightDistanceM} m to nearest blue light
      </Text>
    </TouchableOpacity>
  );
}

function Stat({
  icon,
  value,
  color = '#AAA',
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  value: string;
  color?: string;
}) {
  return (
    <View style={styles.stat}>
      <MaterialIcons name={icon} size={14} color={color} />
      <Text style={[styles.statText, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#141414',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 20,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#444',
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  title: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  scroll: { paddingHorizontal: 14, gap: 10, paddingBottom: 6 },
  card: {
    width: 200,
    backgroundColor: '#1E1E1E',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#333',
  },
  cardSelected: {
    backgroundColor: '#222',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 8,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  scoreNum: { fontSize: 22, fontWeight: '800' },
  scoreMax: { fontSize: 11, fontWeight: '600' },
  scoreLabels: { gap: 2 },
  safetyLabel: { fontSize: 13, fontWeight: '700' },
  routeNum: { color: '#666', fontSize: 11 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 6 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statText: { fontSize: 12, fontWeight: '500' },
  avgDist: { color: '#555', fontSize: 10, marginTop: 2 },
});
