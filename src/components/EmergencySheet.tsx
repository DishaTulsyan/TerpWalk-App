import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import * as SMS from 'expo-sms';
import { MaterialIcons } from '@expo/vector-icons';
import { Coordinate, EmergencyContact } from '../types';

const UMD_POLICE = '3014053333';

interface Props {
  userLocation: Coordinate | null;
  contact: EmergencyContact | null;
  onEditContact: () => void;
  onClose: () => void;
}

export default function EmergencySheet({ userLocation, contact, onEditContact, onClose }: Props) {
  const [sharingSMS, setSharingSMS] = useState(false);

  async function call911() {
    await Linking.openURL('tel:911');
  }

  async function callCampusPolice() {
    await Linking.openURL(`tel:${UMD_POLICE}`);
  }

  async function shareLocation() {
    if (!contact) {
      Alert.alert('No Emergency Contact', 'Please set an emergency contact first.', [
        { text: 'Set Contact', onPress: () => { onClose(); onEditContact(); } },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }

    const isAvailable = await SMS.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert('SMS Unavailable', 'Your device cannot send SMS messages.');
      return;
    }

    setSharingSMS(true);
    try {
      const loc = userLocation;
      const mapUrl = loc
        ? `https://maps.google.com/?q=${loc.latitude.toFixed(6)},${loc.longitude.toFixed(6)}`
        : 'Location unavailable';

      const message =
        `🚨 RealWalk Safety Alert\n\n` +
        `I'm walking on UMD campus and sharing my location with you.\n\n` +
        `📍 My location: ${mapUrl}\n\n` +
        `— Sent via RealWalk Campus Safety App`;

      await SMS.sendSMSAsync([contact.phone], message);
    } finally {
      setSharingSMS(false);
    }
  }

  return (
    <Modal visible transparent animationType="slide">
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <MaterialIcons name="emergency" size={22} color="#E21833" />
              <Text style={styles.title}>Emergency</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <MaterialIcons name="close" size={22} color="#666" />
            </TouchableOpacity>
          </View>

          {/* 911 */}
          <TouchableOpacity style={[styles.actionBtn, styles.emergencyBtn]} onPress={call911}>
            <MaterialIcons name="local-police" size={28} color="#fff" />
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>Call 911</Text>
              <Text style={styles.actionSub}>Emergency Services</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color="#fff" />
          </TouchableOpacity>

          {/* UMD Police */}
          <TouchableOpacity style={[styles.actionBtn, styles.policeBtn]} onPress={callCampusPolice}>
            <MaterialIcons name="security" size={26} color="#E21833" />
            <View style={styles.actionText}>
              <Text style={[styles.actionTitle, { color: '#FFF' }]}>UMD Campus Police</Text>
              <Text style={styles.actionSub}>(301) 405-3333</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color="#666" />
          </TouchableOpacity>

          {/* Share location */}
          <TouchableOpacity style={[styles.actionBtn, styles.shareBtn]} onPress={shareLocation} disabled={sharingSMS}>
            {sharingSMS ? (
              <ActivityIndicator size="small" color="#FFD200" />
            ) : (
              <MaterialIcons name="share-location" size={26} color="#FFD200" />
            )}
            <View style={styles.actionText}>
              <Text style={[styles.actionTitle, { color: '#FFF' }]}>Share My Location</Text>
              <Text style={styles.actionSub}>
                {contact ? `Text ${contact.name}` : 'Set up emergency contact →'}
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color="#666" />
          </TouchableOpacity>

          {/* Contact info / edit */}
          {contact ? (
            <View style={styles.contactRow}>
              <MaterialIcons name="person" size={16} color="#666" />
              <Text style={styles.contactText}>Emergency contact: {contact.name} · {contact.phone}</Text>
              <TouchableOpacity onPress={() => { onClose(); onEditContact(); }}>
                <Text style={styles.editLink}>Edit</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.noContactRow} onPress={() => { onClose(); onEditContact(); }}>
              <MaterialIcons name="person-add" size={16} color="#888" />
              <Text style={styles.noContactText}>Add an emergency contact</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    backgroundColor: '#141414',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 36,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: '#333', marginBottom: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
  },
  emergencyBtn: { backgroundColor: '#8B0000', borderColor: '#E21833' },
  policeBtn: { backgroundColor: '#1A1A1A', borderColor: '#333' },
  shareBtn: { backgroundColor: '#1A1500', borderColor: '#FFD20033' },
  actionText: { flex: 1, gap: 2 },
  actionTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  actionSub: { fontSize: 12, color: '#AAA' },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, paddingHorizontal: 4 },
  contactText: { flex: 1, color: '#666', fontSize: 12 },
  editLink: { color: '#E21833', fontSize: 12, fontWeight: '600' },
  noContactRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, paddingVertical: 8 },
  noContactText: { color: '#888', fontSize: 13 },
});
