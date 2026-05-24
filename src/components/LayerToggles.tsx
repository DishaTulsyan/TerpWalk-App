import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface Props {
  showBlueLights: boolean;
  showPins: boolean;
  onToggleBlueLights: () => void;
  onTogglePins: () => void;
}

export default function LayerToggles({
  showBlueLights,
  showPins,
  onToggleBlueLights,
  onTogglePins,
}: Props) {
  return (
    <View style={styles.container}>
      <Toggle
        active={showBlueLights}
        icon="emergency"
        label="Blue Lights"
        color="#2196F3"
        onPress={onToggleBlueLights}
      />
      <Toggle
        active={showPins}
        icon="push-pin"
        label="Reports"
        color="#FF9800"
        onPress={onTogglePins}
      />
    </View>
  );
}

function Toggle({
  active,
  icon,
  label,
  color,
  onPress,
}: {
  active: boolean;
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.toggle, active && { borderColor: color, backgroundColor: color + '22' }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <MaterialIcons name={icon} size={18} color={active ? color : '#666'} />
      <Text style={[styles.label, active && { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 14,
    top: 160,
    gap: 8,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  label: {
    color: '#666',
    fontSize: 12,
    fontWeight: '600',
  },
});
