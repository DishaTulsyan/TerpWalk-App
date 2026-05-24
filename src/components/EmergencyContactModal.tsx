import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as Contacts from 'expo-contacts';
import { MaterialIcons } from '@expo/vector-icons';
import { EmergencyContact } from '../types';
import { getEmergencyContact, setEmergencyContact, clearEmergencyContact } from '../services/storage';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (contact: EmergencyContact | null) => void;
}

export default function EmergencyContactModal({ visible, onClose, onSave }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [existing, setExisting] = useState<EmergencyContact | null>(null);

  useEffect(() => {
    if (visible) {
      getEmergencyContact().then((c) => {
        if (c) {
          setExisting(c);
          setName(c.name);
          setPhone(c.phone);
        }
      });
    }
  }, [visible]);

  async function pickFromContacts() {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Cannot access contacts.');
      return;
    }
    // On expo, we just open a text prompt since expo-contacts doesn't have a native picker
    Alert.alert(
      'Import Contact',
      'Enter the phone number of your emergency contact.',
      [{ text: 'OK' }]
    );
  }

  async function handleSave() {
    const trimName = name.trim();
    const trimPhone = phone.replace(/\D/g, '');
    if (!trimName) { Alert.alert('Name required'); return; }
    if (trimPhone.length < 7) { Alert.alert('Enter a valid phone number'); return; }
    const contact: EmergencyContact = { name: trimName, phone: trimPhone };
    await setEmergencyContact(contact);
    onSave(contact);
    onClose();
  }

  async function handleRemove() {
    Alert.alert('Remove Contact', 'Remove your emergency contact?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await clearEmergencyContact();
          setName('');
          setPhone('');
          setExisting(null);
          onSave(null);
          onClose();
        },
      },
    ]);
  }

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Emergency Contact</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <MaterialIcons name="close" size={22} color="#666" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            This person will receive your GPS location via SMS when you hit "Share Location."
          </Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Mom, Roommate"
            placeholderTextColor="#444"
            autoCapitalize="words"
          />

          <Text style={styles.label}>Phone Number</Text>
          <View style={styles.phoneRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 (555) 000-0000"
              placeholderTextColor="#444"
              keyboardType="phone-pad"
            />
            <TouchableOpacity style={styles.contactsBtn} onPress={pickFromContacts}>
              <MaterialIcons name="contacts" size={20} color="#888" />
            </TouchableOpacity>
          </View>

          <View style={styles.btnRow}>
            {existing && (
              <TouchableOpacity style={styles.removeBtn} onPress={handleRemove}>
                <MaterialIcons name="delete-outline" size={18} color="#F44336" />
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[styles.saveBtn, { flex: existing ? 2 : 1 }]} onPress={handleSave}>
              <MaterialIcons name="check" size={18} color="#fff" />
              <Text style={styles.saveText}>Save Contact</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  subtitle: { color: '#666', fontSize: 13, lineHeight: 19, marginBottom: 20 },
  label: { color: '#888', fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFF',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 14,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  contactsBtn: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 14,
  },
  btnRow: { flexDirection: 'row', gap: 10 },
  removeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2E1A1A',
    borderRadius: 12,
    paddingVertical: 14,
  },
  removeText: { color: '#F44336', fontSize: 14, fontWeight: '600' },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#E21833',
    borderRadius: 12,
    paddingVertical: 14,
  },
  saveText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
