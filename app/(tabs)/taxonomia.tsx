import React, { useMemo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, ScrollView } from 'react-native';
import { BarChart, PieChart } from 'react-native-gifted-charts';
import ScreenContainer from '../../src/components/ui/ScreenContainer';
import SectionCard from '../../src/components/ui/SectionCard';
import { countByField } from '../../src/utils/aggregations';
import { useDataset } from '../../src/context/DatasetContext';
import { THEME, FAMILY_COLORS_SCI } from '../../src/utils/theme';

const SPECIES_COLORS = [
  THEME.chart.blue, THEME.chart.orange, THEME.chart.green,
  THEME.chart.purple, THEME.chart.red, THEME.chart.teal, THEME.chart.brown,
];

export default function TaxonomiaScreen() {
  const { records: dataset } = useDataset();
  const { width } = useWindowDimensions();
  const familyCounts = useMemo(() => countByField(dataset, 'Familia_Objetivo'), [dataset]);
  const speciesCounts = useMemo(() => countByField(dataset, 'Especie'), [dataset]);

  const familyBarData = familyCounts.map((item) => ({
    value: item.value,
    label: item.label.substring(0, 6),
    frontColor: FAMILY_COLORS_SCI[item.label] || '#ccc',
  }));

  const speciesBarData = speciesCounts.map((item, i) => ({
    value: item.value,
    label: (item.label.split(' ')[1] || item.label).substring(0, 6),
    frontColor: SPECIES_COLORS[i % SPECIES_COLORS.length],
  }));

  const donutData = familyCounts.map((item) => ({
    value: item.value,
    color: FAMILY_COLORS_SCI[item.label] || '#ccc',
    text: `${Math.round((item.value / dataset.length) * 100)}%`,
  }));

  const barW5 = Math.max(Math.floor((width - 120) / 5 - 10), 24);
  const barW7 = Math.max(Math.floor((width - 120) / 7 - 8), 20);

  return (
    <ScreenContainer>
      <SectionCard title="Registros por Familia" subtitle="Distribucion taxonomica">
        <View style={styles.chartCenter}>
          <BarChart
            data={familyBarData}
            barWidth={barW5}
            spacing={Math.max(Math.floor((width - 120 - barW5 * 5) / 5), 8)}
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

      <SectionCard title="Registros por Especie" subtitle="7 especies identificadas">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chartCenter}>
            <BarChart
              data={speciesBarData}
              barWidth={barW7}
              spacing={10}
              xAxisLabelTextStyle={styles.xLabelSmall}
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
        </ScrollView>
        <View style={styles.legend}>
          {speciesCounts.map((item, i) => (
            <View key={item.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: SPECIES_COLORS[i % SPECIES_COLORS.length] }]} />
              <Text style={styles.legendText} numberOfLines={1}>
                {item.label} ({item.value})
              </Text>
            </View>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="Proporciones de Familia" subtitle="Distribucion porcentual">
        <View style={styles.chartCenter}>
          <PieChart
            data={donutData}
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
                {item.label} ({item.value} - {Math.round((item.value / dataset.length) * 100)}%)
              </Text>
            </View>
          ))}
        </View>
      </SectionCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  chartCenter: { alignItems: 'center', paddingVertical: THEME.spacing.sm },
  xLabel: { fontSize: THEME.fontSize.xs - 1, color: THEME.textMuted },
  xLabelSmall: { fontSize: 7, color: THEME.textMuted },
  yLabel: { fontSize: THEME.fontSize.xs, color: THEME.textMuted },
  topLabelText: { fontSize: THEME.fontSize.xs, color: THEME.textPrimary, fontWeight: '700' },
  legend: { marginTop: THEME.spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  legendText: { fontSize: THEME.fontSize.sm, color: THEME.textSecondary, flex: 1 },
});
