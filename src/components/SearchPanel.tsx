import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SearchResult, Coordinate } from '../types';
import { searchLocations } from '../services/geocoding';

interface Props {
  userLocation: Coordinate | null;
  onClose: () => void;
  onSubmit: (origin: SearchResult, destination: SearchResult) => void;
}

const MY_LOCATION: SearchResult = {
  id: '__my_location__',
  name: 'My Location',
  coordinate: { latitude: 0, longitude: 0 },
};

export default function SearchPanel({ userLocation, onClose, onSubmit }: Props) {
  const [originText, setOriginText] = useState('My Location');
  const [destText, setDestText] = useState('');
  const [origin, setOrigin] = useState<SearchResult | null>(MY_LOCATION);
  const [destination, setDestination] = useState<SearchResult | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchingField, setSearchingField] = useState<'origin' | 'dest' | null>(null);
  const [loadingResults, setLoadingResults] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleOriginFocus() {
    setSearchingField('origin');
    if (originText === 'My Location') {
      setOriginText('');
      setOrigin(null);
    }
  }

  function handleDestFocus() {
    setSearchingField('dest');
  }

  function search(text: string, field: 'origin' | 'dest') {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!text.trim()) { setResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setLoadingResults(true);
      const r = await searchLocations(text);
      setResults(r);
      setLoadingResults(false);
    }, 350);
  }

  function selectResult(result: SearchResult) {
    Keyboard.dismiss();
    if (searchingField === 'origin') {
      setOrigin(result);
      setOriginText(result.name);
    } else {
      setDestination(result);
      setDestText(result.name);
    }
    setResults([]);
    setSearchingField(null);
  }

  function handleSubmit() {
    const o = origin?.id === '__my_location__'
      ? { ...MY_LOCATION, coordinate: userLocation ?? MY_LOCATION.coordinate }
      : origin;
    if (!o || !destination) return;
    Keyboard.dismiss();
    onSubmit(o, destination);
  }

  const canSubmit = (origin !== null) && destination !== null;

  return (
    <View style={styles.overlay}>
      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Plan Your Route</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <MaterialIcons name="close" size={22} color="#AAA" />
          </TouchableOpacity>
        </View>

        {/* Origin field */}
        <View style={styles.fieldRow}>
          <View style={[styles.dot, { backgroundColor: '#4CAF50' }]} />
          <TextInput
            style={styles.input}
            value={originText}
            onChangeText={(t) => { setOriginText(t); setOrigin(null); search(t, 'origin'); }}
            onFocus={handleOriginFocus}
            placeholder="Starting point"
            placeholderTextColor="#555"
            returnKeyType="next"
          />
          {originText.length > 0 && (
            <TouchableOpacity onPress={() => { setOriginText(''); setOrigin(null); }}>
              <MaterialIcons name="cancel" size={16} color="#555" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.dotLine} />

        {/* Destination field */}
        <View style={styles.fieldRow}>
          <View style={[styles.dot, { backgroundColor: '#E21833' }]} />
          <TextInput
            style={styles.input}
            value={destText}
            onChangeText={(t) => { setDestText(t); setDestination(null); search(t, 'dest'); }}
            onFocus={handleDestFocus}
            placeholder="Where are you going?"
            placeholderTextColor="#555"
            returnKeyType="search"
            autoFocus
          />
          {destText.length > 0 && (
            <TouchableOpacity onPress={() => { setDestText(''); setDestination(null); }}>
              <MaterialIcons name="cancel" size={16} color="#555" />
            </TouchableOpacity>
          )}
        </View>

        {/* Results */}
        {loadingResults && (
          <ActivityIndicator size="small" color="#E21833" style={{ marginTop: 12 }} />
        )}
        {results.length > 0 && (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            style={styles.resultsList}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.resultItem} onPress={() => selectResult(item)}>
                <MaterialIcons name="place" size={18} color="#888" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultName}>{item.name}</Text>
                  {item.address && (
                    <Text style={styles.resultAddr} numberOfLines={1}>{item.address}</Text>
                  )}
                </View>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}

        {/* My Location shortcut when origin is being searched */}
        {searchingField === 'origin' && userLocation && (
          <TouchableOpacity
            style={styles.myLocBtn}
            onPress={() => {
              setOrigin(MY_LOCATION);
              setOriginText('My Location');
              setResults([]);
              setSearchingField(null);
            }}
          >
            <MaterialIcons name="my-location" size={18} color="#4CAF50" />
            <Text style={styles.myLocText}>Use My Current Location</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.goBtn, !canSubmit && styles.goBtnDisabled]}
          onPress={handleSubmit}
          disabled={!canSubmit}
        >
          <MaterialIcons name="verified-user" size={18} color="#fff" />
          <Text style={styles.goBtnText}>Find Safe Routes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  panel: {
    backgroundColor: '#141414',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 36,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  panelTitle: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotLine: {
    width: 1,
    height: 12,
    backgroundColor: '#444',
    marginLeft: 15,
    marginVertical: 3,
  },
  input: { flex: 1, color: '#FFF', fontSize: 15 },
  resultsList: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    marginTop: 8,
    maxHeight: 240,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  resultName: { color: '#FFF', fontSize: 14, fontWeight: '500' },
  resultAddr: { color: '#666', fontSize: 12, marginTop: 2 },
  separator: { height: 1, backgroundColor: '#252525', marginHorizontal: 14 },
  myLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 4,
    marginTop: 4,
  },
  myLocText: { color: '#4CAF50', fontSize: 14, fontWeight: '600' },
  goBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E21833',
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 16,
  },
  goBtnDisabled: { backgroundColor: '#4A0A10' },
  goBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
