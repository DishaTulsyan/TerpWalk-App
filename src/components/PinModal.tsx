import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Coordinate, PinCategory, CommunityPin } from '../types';

export const PIN_META: Record<PinCategory, { icon: keyof typeof MaterialIcons.glyphMap; color: string; label: string }> = {
  unsafe:       { icon: 'warning',        color: '#F44336', label: 'Unsafe Spot' },
  broken_light: { icon: 'lightbulb',      color: '#FF9800', label: 'Broken Light' },
  safe:         { icon: 'verified-user',  color: '#4CAF50', label: 'Safe Location' },
};

// ── Add Pin Modal ─────────────────────────────────────────────────────────────

interface AddPinProps {
  coordinate: Coordinate;
  onSubmit: (category: PinCategory, description: string) => void;
  onCancel: () => void;
}

export function AddPinModal({ coordinate, onSubmit, onCancel }: AddPinProps) {
  const [category, setCategory] = useState<PinCategory>('unsafe');
  const [description, setDescription] = useState('');

  return (
    <Modal visible transparent animationType="slide">
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Report a Location</Text>
          <Text style={styles.coords}>
            {coordinate.latitude.toFixed(5)}, {coordinate.longitude.toFixed(5)}
          </Text>

          <Text style={styles.sectionLabel}>What are you reporting?</Text>
          <View style={styles.categoryRow}>
            {(Object.entries(PIN_META) as [PinCategory, typeof PIN_META[PinCategory]][]).map(
              ([key, meta]) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.catBtn, category === key && { borderColor: meta.color, backgroundColor: meta.color + '22' }]}
                  onPress={() => setCategory(key)}
                >
                  <MaterialIcons name={meta.icon} size={22} color={category === key ? meta.color : '#666'} />
                  <Text style={[styles.catLabel, category === key && { color: meta.color }]}>{meta.label}</Text>
                </TouchableOpacity>
              )
            )}
          </View>

          <Text style={styles.sectionLabel}>Details (optional)</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="e.g. Light out near the path, felt watched at night…"
            placeholderTextColor="#444"
            multiline
            maxLength={200}
          />

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: PIN_META[category].color }]}
              onPress={() => onSubmit(category, description)}
            >
              <MaterialIcons name={PIN_META[category].icon} size={18} color="#fff" />
              <Text style={styles.submitText}>Submit Report</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── View Pin Modal ────────────────────────────────────────────────────────────

interface ViewPinProps {
  pin: CommunityPin;
  onUpvote: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function ViewPinModal({ pin, onUpvote, onDelete, onClose }: ViewPinProps) {
  const meta = PIN_META[pin.category];
  const timeAgo = formatAge(pin.timestamp);

  return (
    <Modal visible transparent animationType="fade">
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.viewSheet}>
          <View style={[styles.viewHeader, { borderBottomColor: meta.color + '44' }]}>
            <MaterialIcons name={meta.icon} size={26} color={meta.color} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.viewTitle, { color: meta.color }]}>{meta.label}</Text>
              <Text style={styles.viewTime}>{timeAgo}</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {pin.description ? (
            <Text style={styles.viewDesc}>{pin.description}</Text>
          ) : (
            <Text style={styles.viewDescEmpty}>No description provided.</Text>
          )}

          <View style={styles.viewActions}>
            <TouchableOpacity style={styles.upvoteBtn} onPress={onUpvote}>
              <MaterialIcons name="thumb-up" size={16} color="#4CAF50" />
              <Text style={styles.upvoteText}>{pin.upvotes} helpful</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
              <MaterialIcons name="delete-outline" size={16} color="#F44336" />
              <Text style={styles.deleteText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

function formatAge(timestamp: number): string {
  const mins = Math.floor((Date.now() - timestamp) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#141414',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 36,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: '#333', marginBottom: 16 },
  title: { color: '#FFF', fontSize: 18, fontWeight: '700', marginBottom: 4 },
  coords: { color: '#555', fontSize: 12, marginBottom: 16 },
  sectionLabel: { color: '#888', fontSize: 13, fontWeight: '600', marginBottom: 10 },
  categoryRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  catBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: '#333',
  },
  catLabel: { color: '#666', fontSize: 11, fontWeight: '600', textAlign: 'center' },
  input: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 12,
    color: '#FFF',
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 16,
  },
  btnRow: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#222',
  },
  cancelText: { color: '#888', fontSize: 15, fontWeight: '600' },
  submitBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
  },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  // View pin
  viewSheet: {
    backgroundColor: '#141414',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 36,
    margin: 14,
    borderRadius: 18,
  },
  viewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  viewTitle: { fontSize: 16, fontWeight: '700' },
  viewTime: { color: '#666', fontSize: 12 },
  viewDesc: { color: '#CCC', fontSize: 14, lineHeight: 20, marginBottom: 16 },
  viewDescEmpty: { color: '#555', fontSize: 14, fontStyle: 'italic', marginBottom: 16 },
  viewActions: { flexDirection: 'row', gap: 12 },
  upvoteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1A2E1A',
    borderRadius: 10,
    paddingVertical: 10,
  },
  upvoteText: { color: '#4CAF50', fontSize: 13, fontWeight: '600' },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2E1A1A',
    borderRadius: 10,
    paddingVertical: 10,
  },
  deleteText: { color: '#F44336', fontSize: 13, fontWeight: '600' },
});
