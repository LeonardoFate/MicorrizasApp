import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Pressable, ScrollView } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText, Line } from 'react-native-svg';
import ScreenContainer from '../../src/components/ui/ScreenContainer';
import SectionCard from '../../src/components/ui/SectionCard';
import { THEME, FAMILY_COLORS_SCI, HABITAT_COLORS_SCI } from '../../src/utils/theme';
import { useDataset } from '../../src/context/DatasetContext';
import { countByField } from '../../src/utils/aggregations';

const FAMILY_LIST = Object.keys(FAMILY_COLORS_SCI);
const HABITATS = ['Todos', 'Bosque', 'Cultivo', 'Pastizal'];

// Bounding box: lon [-81, -34], lat [-55, 13]
const LON_MIN = -81, LON_MAX = -34;
const LAT_MIN = -55, LAT_MAX = 13;

function lonToX(lon: number, w: number) {
  return ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * w;
}
function latToY(lat: number, h: number) {
  return ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * h;
}

// Simplified South America coastline path (normalized 0-1 coordinates)
const SA_PATH =
  'M 0.50 0.02 L 0.60 0.03 L 0.65 0.06 L 0.70 0.04 L 0.75 0.06 L 0.80 0.10 L 0.85 0.12 L 0.92 0.18 L 0.96 0.22 L 1.00 0.30 L 0.98 0.38 L 0.95 0.45 L 0.98 0.52 L 0.99 0.60 L 0.96 0.67 L 0.90 0.72 L 0.85 0.78 L 0.80 0.83 L 0.75 0.88 L 0.65 0.94 L 0.55 0.98 L 0.48 1.00 L 0.42 0.97 L 0.38 0.91 L 0.34 0.84 L 0.30 0.78 L 0.28 0.70 L 0.25 0.62 L 0.20 0.55 L 0.16 0.50 L 0.12 0.44 L 0.10 0.36 L 0.08 0.28 L 0.06 0.22 L 0.04 0.16 L 0.02 0.08 L 0.06 0.04 L 0.12 0.02 L 0.20 0.01 L 0.30 0.00 L 0.40 0.01 Z';

export default function MapaScreen() {
  const { records: dataset } = useDataset();
  const { width } = useWindowDimensions();
  const MAP_W = Math.min(width - 32, 400);
  const MAP_H = Math.round(MAP_W * 1.3);

  const [selectedFamily, setSelectedFamily] = useState<string | null>(null);
  const [selectedHabitat, setSelectedHabitat] = useState('Todos');

  const filteredData = useMemo(() => {
    let data = dataset;
    if (selectedFamily) data = data.filter((r) => r.Familia_Objetivo === selectedFamily);
    if (selectedHabitat !== 'Todos') data = data.filter((r) => r.Habitat === selectedHabitat);
    return data;
  }, [selectedFamily, selectedHabitat]);

  const sampleRate = useMemo(() => Math.max(1, Math.ceil(filteredData.length / 400)), [filteredData.length]);
  const points = useMemo(
    () => filteredData.filter((_, i) => i % sampleRate === 0),
    [filteredData, sampleRate]
  );

  const familyStats = useMemo(() => countByField(filteredData, 'Familia_Objetivo'), [filteredData]);

  const scaledPath = SA_PATH.replace(/(\d+\.\d+)/g, (match, num, offset, str) => {
    // Need to know if it's X or Y - split by spaces to check
    return match;
  });

  // Scale SA_PATH coordinates to MAP_W x MAP_H
  const svgPath = SA_PATH.replace(
    /(-?\d+\.?\d*)\s+(-?\d+\.?\d*)/g,
    (_, nx, ny) => `${(parseFloat(nx) * MAP_W).toFixed(1)} ${(parseFloat(ny) * MAP_H).toFixed(1)}`
  );

  return (
    <ScreenContainer>
      <SectionCard title="Distribucion Geografica" subtitle="Sudamerica — coordenadas ilustrativas">
        {/* Filters */}
        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>FAMILIA</Text>
          <View style={styles.chips}>
            <Chip label="Todas" active={!selectedFamily} color={THEME.textSecondary} onPress={() => setSelectedFamily(null)} />
            {FAMILY_LIST.map((f) => (
              <Chip
                key={f}
                label={f.substring(0, 6)}
                active={selectedFamily === f}
                color={FAMILY_COLORS_SCI[f]}
                onPress={() => setSelectedFamily(selectedFamily === f ? null : f)}
              />
            ))}
          </View>
        </View>
        <View style={[styles.filterRow, { marginBottom: 8 }]}>
          <Text style={styles.filterLabel}>HABITAT</Text>
          <View style={styles.chips}>
            {HABITATS.map((h) => (
              <Chip
                key={h}
                label={h}
                active={selectedHabitat === h}
                color={h === 'Todos' ? THEME.textSecondary : HABITAT_COLORS_SCI[h] || THEME.textSecondary}
                onPress={() => setSelectedHabitat(h)}
              />
            ))}
          </View>
        </View>

        {/* Map */}
        <View style={[styles.mapContainer, { width: MAP_W, height: MAP_H }]}>
          <Svg width={MAP_W} height={MAP_H}>
            {/* Ocean background */}
            <Rect x={0} y={0} width={MAP_W} height={MAP_H} fill="#DDE8F0" />
            {/* Continent fill */}
            <Path d={svgPath} fill="#EEE8DC" stroke={THEME.border} strokeWidth={1} />
            {/* Graticule lines */}
            {[-60, -40, -20, 0].map((lat) => {
              const y = latToY(lat, MAP_H);
              return <Line key={lat} x1={0} y1={y} x2={MAP_W} y2={y} stroke="#C8D4DC" strokeWidth={0.5} strokeDasharray="4,4" />;
            })}
            {[-70, -60, -50, -40].map((lon) => {
              const x = lonToX(lon, MAP_W);
              return <Line key={lon} x1={x} y1={0} x2={x} y2={MAP_H} stroke="#C8D4DC" strokeWidth={0.5} strokeDasharray="4,4" />;
            })}
            {/* Data points */}
            {points.map((r, i) => (
              <Circle
                key={i}
                cx={lonToX(r.Longitud, MAP_W)}
                cy={latToY(r.Latitud, MAP_H)}
                r={3.5}
                fill={FAMILY_COLORS_SCI[r.Familia_Objetivo] || '#999'}
                opacity={0.7}
              />
            ))}
            {/* Axis labels */}
            <SvgText x={4} y={latToY(0, MAP_H) - 3} fontSize={8} fill={THEME.textMuted}>0°</SvgText>
            <SvgText x={4} y={latToY(-20, MAP_H) - 3} fontSize={8} fill={THEME.textMuted}>20°S</SvgText>
            <SvgText x={4} y={latToY(-40, MAP_H) - 3} fontSize={8} fill={THEME.textMuted}>40°S</SvgText>
          </Svg>
        </View>

        {/* Stats */}
        <View style={styles.statsBar}>
          <Text style={styles.statsText}>
            {points.length} puntos mostrados{sampleRate > 1 ? ` (de ${filteredData.length})` : ''}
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

        {/* Family legend */}
        <View style={styles.fullLegend}>
          {FAMILY_LIST.map((f) => (
            <View key={f} style={styles.fullLegendItem}>
              <View style={[styles.legendDotLg, { backgroundColor: FAMILY_COLORS_SCI[f] }]} />
              <Text style={styles.fullLegendText}>{f}</Text>
            </View>
          ))}
        </View>
      </SectionCard>
    </ScreenContainer>
  );
}

function Chip({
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
      style={[styles.chip, { borderColor: color }, active && { backgroundColor: color }]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, { color: active ? '#fff' : color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    marginBottom: 4,
  },
  filterLabel: {
    fontSize: THEME.fontSize.xs,
    fontWeight: '700',
    color: THEME.textMuted,
    letterSpacing: 1,
    marginBottom: 4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: THEME.fontSize.xs,
    fontWeight: '700',
  },
  mapContainer: {
    alignSelf: 'center',
    borderRadius: THEME.radius.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.border,
    marginVertical: THEME.spacing.sm,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: THEME.spacing.xs,
  },
  statsText: {
    fontSize: THEME.fontSize.sm,
    color: THEME.textMuted,
    fontStyle: 'italic',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 8,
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
  fullLegend: {
    marginTop: THEME.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fullLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDotLg: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  fullLegendText: {
    fontSize: THEME.fontSize.sm,
    color: THEME.textSecondary,
  },
});
