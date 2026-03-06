import { MAP_NODES, MapNode } from '@/constants/map-data';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

const ICON_MAP: Record<MapNode['type'], string> = {
  destination: '📍',
  checkpoint: '🚩',
  point: '⚫',
};

const TYPE_LABEL: Record<MapNode['type'], string> = {
  destination: 'Destination',
  checkpoint: 'Checkpoint',
  point: 'Junction',
};

export default function DestinationsScreen() {
  const destinations = MAP_NODES.filter(n => n.type !== 'point');

  const renderItem = ({ item }: { item: MapNode }) => (
    <View style={styles.card}>
      <Text style={styles.icon}>{ICON_MAP[item.type]}</Text>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.type}>{TYPE_LABEL[item.type]}</Text>
        {item.latitude != null && item.longitude != null && (
          <Text style={styles.coords}>
            {item.latitude.toFixed(5)}°N, {item.longitude.toFixed(5)}°E
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Campus Locations</Text>
      <Text style={styles.subtitle}>
        {destinations.length} locations available
      </Text>
      <FlatList
        data={destinations}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    paddingHorizontal: 20,
    marginTop: 4,
    marginBottom: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  icon: {
    fontSize: 28,
    marginRight: 14,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  type: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  coords: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.3)',
    marginTop: 2,
    fontFamily: 'monospace',
  },
});