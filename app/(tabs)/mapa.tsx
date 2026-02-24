import React, { useState, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Pressable, Platform } from 'react-native';
import MapView, { Marker, Callout, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { MicorrizaRecord } from '../../src/data/types';
import { useDataset } from '../../src/context/DatasetContext';
import { THEME, FAMILY_COLORS_SCI, HABITAT_COLORS_SCI } from '../../src/utils/theme';
import { countByField } from '../../src/utils/aggregations';

const FAMILY_LIST = Object.keys(FAMILY_COLORS_SCI);
const HABITATS = ['Todos', 'Bosque', 'Cultivo', 'Pastizal'];

const INITIAL_REGION = {
  latitude: -20,
  longitude: -58,
  latitudeDelta: 60,
  longitudeDelta: 45,
};

export default function MapaScreen() {
  const { records: dataset } = useDataset();
  const { width, height } = useWindowDimensions();
  const mapRef = useRef<MapView>(null);

  const [selectedFamily, setSelectedFamily] = useState<string | null>(null);
  const [selectedHabitat, setSelectedHabitat] = useState<string>('Todos');

  const filteredData = useMemo(() => {
    let data = dataset;
    if (selectedFamily) data = data.filter((r) => r.Familia_Objetivo === selectedFamily);
    if (selectedHabitat !== 'Todos') data = data.filter((r) => r.Habitat === selectedHabitat);
    return data;
  }, [selectedFamily, selectedHabitat]);

  const sampleRate = useMemo(() => Math.max(1, Math.ceil(filteredData.length / 500)), [filteredData.length]);
  const points = useMemo(() => {
    return filteredData.filter((_, i) => i % sampleRate === 0);
  }, [filteredData, sampleRate]);

  const familyStats = useMemo(() => countByField(filteredData, 'Familia_Objetivo'), [filteredData]);

  const resetMap = () => {
    mapRef.current?.animateToRegion(INITIAL_REGION, 500);
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={INITIAL_REGION}
        mapType="standard"
      >
        {points.map((r, i) => (
          <Marker
            key={i}
            coordinate={{ latitude: r.Latitud, longitude: r.Longitud }}
            pinColor={FAMILY_COLORS_SCI[r.Familia_Objetivo] || '#999'}
            tracksViewChanges={false}
          >
            <Callout style={styles.callout}>
              <View style={styles.calloutContent}>
                <Text style={styles.calloutSpecies}>{r.Especie}</Text>
                <Text style={styles.calloutFamily}>{r.Familia_Objetivo}</Text>
                <View style={styles.calloutDivider} />
                <View style={styles.calloutRow}>
                  <Text style={styles.calloutLabel}>Habitat</Text>
                  <Text style={styles.calloutValue}>{r.Habitat}</Text>
                </View>
                <View style={styles.calloutRow}>
                  <Text style={styles.calloutLabel}>Altitud</Text>
                  <Text style={styles.calloutValue}>{Math.round(r.Altitud)}m</Text>
                </View>
                <View style={styles.calloutRow}>
                  <Text style={styles.calloutLabel}>pH Suelo</Text>
                  <Text style={styles.calloutValue}>{r.Suelo_pH.toFixed(1)}</Text>
                </View>
                <View style={styles.calloutRow}>
                  <Text style={styles.calloutLabel}>Espora</Text>
                  <Text style={styles.calloutValue}>{Math.round(r.Espora_Diametro_um)} um</Text>
                </View>
                <View style={styles.calloutRow}>
                  <Text style={styles.calloutLabel}>Color</Text>
                  <Text style={styles.calloutValue}>{r.Espora_Color}</Text>
                </View>
                <View style={styles.calloutRow}>
                  <Text style={styles.calloutLabel}>Textura</Text>
                  <Text style={styles.calloutValue}>{r.Suelo_Textura}</Text>
                </View>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Overlay controls */}
      <View style={styles.overlay}>
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>FAMILIA</Text>
          <View style={styles.filters}>
            <FilterChip
              label="Todos"
              active={!selectedFamily}
              color={THEME.textSecondary}
              onPress={() => setSelectedFamily(null)}
            />
            {FAMILY_LIST.map((f) => (
              <FilterChip
                key={f}
                label={f.substring(0, 7)}
                active={selectedFamily === f}
                color={FAMILY_COLORS_SCI[f]}
                onPress={() => setSelectedFamily(selectedFamily === f ? null : f)}
              />
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>HABITAT</Text>
          <View style={styles.filters}>
            {HABITATS.map((h) => (
              <FilterChip
                key={h}
                label={h}
                active={selectedHabitat === h}
                color={h === 'Todos' ? THEME.textSecondary : HABITAT_COLORS_SCI[h] || THEME.textSecondary}
                onPress={() => setSelectedHabitat(h)}
              />
            ))}
          </View>
        </View>
      </View>

      {/* Bottom info bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomStats}>
          <Text style={styles.bottomCount}>
            {points.length} puntos
            {sampleRate > 1 ? ` (de ${filteredData.length})` : ` de ${filteredData.length}`}
          </Text>
          <View style={styles.legendRow}>
            {FAMILY_LIST.map((f) => {
              const count = familyStats.find((s) => s.label === f)?.value || 0;
              if (count === 0) return null;
              return (
                <View key={f} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: FAMILY_COLORS_SCI[f] }]} />
                  <Text style={styles.legendText}>{count}</Text>
                </View>
              );
            })}
          </View>
        </View>
        <Pressable style={styles.resetBtn} onPress={resetMap}>
          <Text style={styles.resetBtnText}>Centrar</Text>
        </Pressable>
      </View>
    </View>
  );
}

function FilterChip({
  label,
  active,
  color,
  onPress,
}: {
  label: string;
  active: boolean;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[
        styles.chip,
        { borderColor: color },
        active && { backgroundColor: color, borderColor: color },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.chipText,
          { color: active ? '#fff' : color },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: THEME.radius.md,
    padding: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  filterSection: {
    marginBottom: 4,
  },
  filterTitle: {
    fontSize: THEME.fontSize.xs,
    fontWeight: '700',
    color: THEME.textMuted,
    letterSpacing: 1,
    marginBottom: 4,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: THEME.fontSize.xs,
    fontWeight: '700',
  },
  callout: {
    width: 200,
  },
  calloutContent: {
    padding: 4,
  },
  calloutSpecies: {
    fontSize: THEME.fontSize.base,
    fontWeight: '700',
    color: THEME.primary,
  },
  calloutFamily: {
    fontSize: THEME.fontSize.sm,
    color: THEME.textMuted,
    fontStyle: 'italic',
    marginBottom: 2,
  },
  calloutDivider: {
    height: 1,
    backgroundColor: THEME.border,
    marginVertical: 4,
  },
  calloutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 1,
  },
  calloutLabel: {
    fontSize: THEME.fontSize.xs,
    color: THEME.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  calloutValue: {
    fontSize: THEME.fontSize.xs,
    color: THEME.textPrimary,
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.97)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  bottomStats: {
    flex: 1,
  },
  bottomCount: {
    fontSize: THEME.fontSize.sm,
    color: THEME.textSecondary,
    fontWeight: '600',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 3,
  },
  legendText: {
    fontSize: THEME.fontSize.xs,
    color: THEME.textMuted,
    fontWeight: '600',
  },
  resetBtn: {
    backgroundColor: THEME.accent,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  resetBtnText: {
    color: THEME.textOnDark,
    fontSize: THEME.fontSize.sm,
    fontWeight: '700',
  },
});
