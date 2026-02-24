import React, { useMemo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { PieChart, BarChart } from 'react-native-gifted-charts';
import ScreenContainer from '../../src/components/ui/ScreenContainer';
import SectionCard from '../../src/components/ui/SectionCard';
import StatCard from '../../src/components/ui/StatCard';
import { countByField } from '../../src/utils/aggregations';
import { useDataset } from '../../src/context/DatasetContext';
import { THEME, FAMILY_COLORS_SCI, HABITAT_COLORS_SCI } from '../../src/utils/theme';

export default function DashboardScreen() {
  const { records: dataset } = useDataset();
  const { width } = useWindowDimensions();
  const chartWidth = Math.min(width - 80, 320);

  const familyCounts = useMemo(() => countByField(dataset, 'Familia_Objetivo'), [dataset]);
  const habitatCounts = useMemo(() => countByField(dataset, 'Habitat'), [dataset]);
  const speciesCount = useMemo(() => new Set(dataset.map((r) => r.Especie)).size, [dataset]);
  const altitudes = useMemo(() => dataset.map((r) => r.Altitud), []);
  const maxAlt = Math.round(Math.max(...altitudes));

  const pieData = familyCounts.map((item) => ({
    value: item.value,
    color: FAMILY_COLORS_SCI[item.label] || '#ccc',
    text: `${Math.round((item.value / dataset.length) * 100)}%`,
  }));

  const barData = habitatCounts.map((item) => ({
    value: item.value,
    label: item.label,
    frontColor: HABITAT_COLORS_SCI[item.label] || '#ccc',
  }));

  const barW = Math.max(Math.floor((chartWidth - 60) / 3 - 16), 30);

  return (
    <ScreenContainer>
      <Text style={styles.header}>Micorrizas de Sudamerica</Text>
      <Text style={styles.subtitle}>Dataset de hongos Glomeromycota</Text>

      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatCard label="Registros" value={dataset.length} unit="n" color={THEME.chart.blue} />
          <StatCard label="Especies" value={speciesCount} unit="spp" color={THEME.chart.orange} />
        </View>
        <View style={styles.statsRow}>
          <StatCard label="Familias" value={familyCounts.length} color={THEME.chart.green} />
          <StatCard label="Alt. Max" value={maxAlt} unit="m" color={THEME.chart.purple} />
        </View>
      </View>

      <SectionCard title="Distribucion por Familia" subtitle="Proporciones relativas">
        <View style={styles.chartCenter}>
          <PieChart
            data={pieData}
            donut
            radius={Math.min(width * 0.26, 100)}
            innerRadius={Math.min(width * 0.13, 50)}
            textColor={THEME.textPrimary}
            textSize={9}
            showTextBackground
            textBackgroundRadius={11}
          />
        </View>
        <View style={styles.legend}>
          {familyCounts.map((item) => (
            <View key={item.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: FAMILY_COLORS_SCI[item.label] }]} />
              <Text style={styles.legendText}>
                {item.label} ({item.value})
              </Text>
            </View>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="Distribucion por Habitat" subtitle="Conteo de registros">
        <View style={styles.chartCenter}>
          <BarChart
            data={barData}
            barWidth={barW}
            spacing={16}
            xAxisLabelTextStyle={styles.xLabel}
            yAxisTextStyle={styles.yLabel}
            noOfSections={4}
            barBorderRadius={4}
            showValuesAsTopLabel
            topLabelTextStyle={styles.topLabelText}
            isAnimated
            yAxisThickness={0}
            xAxisThickness={1}
            xAxisColor={THEME.border}
            rulesColor={THEME.borderLight}
          />
        </View>
      </SectionCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: THEME.fontSize.xl,
    fontWeight: '800',
    color: THEME.textPrimary,
    marginBottom: 2,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: THEME.fontSize.base,
    color: THEME.textMuted,
    marginBottom: THEME.spacing.lg,
    fontStyle: 'italic',
  },
  statsGrid: {
    marginBottom: THEME.spacing.lg,
    gap: THEME.spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
  },
  chartCenter: {
    alignItems: 'center',
    paddingVertical: THEME.spacing.sm,
  },
  legend: {
    marginTop: THEME.spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    fontSize: THEME.fontSize.sm,
    color: THEME.textSecondary,
  },
  xLabel: {
    fontSize: THEME.fontSize.xs,
    color: THEME.textMuted,
  },
  yLabel: {
    fontSize: THEME.fontSize.xs,
    color: THEME.textMuted,
  },
  topLabelText: {
    fontSize: THEME.fontSize.xs,
    color: THEME.textPrimary,
    fontWeight: '700',
  },
});
