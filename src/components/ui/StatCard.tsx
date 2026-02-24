import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../../utils/theme';

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
}

export default function StatCard({ label, value, unit, color = THEME.accent }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color }]} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        {unit ? <Text style={styles.unit}>{unit}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.bgCard,
    borderRadius: THEME.radius.sm,
    paddingVertical: 12,
    paddingHorizontal: 10,
    flex: 1,
    marginHorizontal: 3,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  label: {
    fontSize: THEME.fontSize.xs,
    color: THEME.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  value: {
    fontSize: 19,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: THEME.fontSize.xs,
    color: THEME.textMuted,
    marginLeft: 2,
    fontWeight: '500',
  },
});
