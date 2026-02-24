import React, { useMemo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { BarChart, PieChart } from 'react-native-gifted-charts';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import ScreenContainer from '../../src/components/ui/ScreenContainer';
import SectionCard from '../../src/components/ui/SectionCard';
import { countByField, averageByGroup } from '../../src/utils/aggregations';
import { useDataset } from '../../src/context/DatasetContext';
import { THEME, FAMILY_COLORS_SCI, HABITAT_COLORS_SCI, TEXTURE_COLORS_SCI } from '../../src/utils/theme';

const PAD = 36;

export default function EcologiaScreen() {
  const { records: dataset } = useDataset();
  const { width } = useWindowDimensions();
  const SVG_W = Math.min(width - 48, 340);
  const SVG_H = Math.round(SVG_W * 0.72);

  const habitatCounts = useMemo(() => countByField(dataset, 'Habitat'), []);
  const textureCounts = useMemo(() => countByField(dataset, 'Suelo_Textura'), []);
  const avgPhByFamily = useMemo(() => averageByGroup(dataset, 'Familia_Objetivo', 'Suelo_pH'), []);
  const avgNByHabitat = useMemo(() => averageByGroup(dataset, 'Habitat', 'Suelo_Nitrogeno_perc'), []);

  const habitatPieData = habitatCounts.map((item) => ({
    value: item.value,
    color: HABITAT_COLORS_SCI[item.label] || '#ccc',
    text: `${Math.round((item.value / dataset.length) * 100)}%`,
  }));

  const texturePieData = textureCounts.map((item) => ({
    value: item.value,
    color: TEXTURE_COLORS_SCI[item.label] || '#ccc',
    text: `${Math.round((item.value / dataset.length) * 100)}%`,
  }));

  const phBarData = avgPhByFamily.map((item) => ({
    value: item.value,
    label: item.label.substring(0, 5),
    frontColor: FAMILY_COLORS_SCI[item.label] || '#ccc',
  }));

  const nBarData = avgNByHabitat.map((item) => ({
    value: Math.round(item.value * 100) / 100,
    label: item.label,
    frontColor: HABITAT_COLORS_SCI[item.label] || '#ccc',
  }));

  const barW5 = Math.max(Math.floor((width - 120) / 5 - 10), 22);
  const barW3 = Math.max(Math.floor((width - 120) / 3 - 16), 36);
  const pieR = Math.min(width * 0.24, 90);

  const scatterPoints = useMemo(() => {
    const minPh = 3.5, maxPh = 9.0;
    const minD = 0, maxD = 500;
    const sampled = dataset.filter((_, i) => i % 4 === 0);
    return sampled.map((r) => ({
      x: PAD + ((r.Suelo_pH - minPh) / (maxPh - minPh)) * (SVG_W - PAD * 2),
      y: SVG_H - PAD - ((r.Espora_Diametro_um - minD) / (maxD - minD)) * (SVG_H - PAD * 2),
      color: FAMILY_COLORS_SCI[r.Familia_Objetivo] || '#ccc',
    }));
  }, [SVG_W, SVG_H]);

  return (
    <ScreenContainer>
      <SectionCard title="Distribucion por Habitat" subtitle="Clasificacion ecologica">
        <View style={styles.chartCenter}>
          <PieChart
            data={habitatPieData}
            donut
            radius={pieR}
            innerRadius={pieR / 2}
            textColor={THEME.textPrimary}
            textSize={9}
            showTextBackground
            textBackgroundRadius={11}
          />
        </View>
        <View style={styles.legend}>
          {habitatCounts.map((item) => (
            <View key={item.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: HABITAT_COLORS_SCI[item.label] }]} />
              <Text style={styles.legendText}>{item.label} ({item.value})</Text>
            </View>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="pH del Suelo vs Diametro de Espora" subtitle="Scatter plot por familia">
        <View style={styles.chartCenter}>
          <Svg width={SVG_W} height={SVG_H}>
            <Line x1={PAD} y1={SVG_H - PAD} x2={SVG_W - PAD} y2={SVG_H - PAD} stroke={THEME.border} strokeWidth={1} />
            <Line x1={PAD} y1={PAD} x2={PAD} y2={SVG_H - PAD} stroke={THEME.border} strokeWidth={1} />
            <SvgText x={SVG_W / 2} y={SVG_H - 6} textAnchor="middle" fontSize={10} fill={THEME.textMuted}>pH del Suelo</SvgText>
            <SvgText x={10} y={SVG_H / 2} textAnchor="middle" fontSize={10} fill={THEME.textMuted} rotation={-90} originX={10} originY={SVG_H / 2}>Diametro (um)</SvgText>
            {[4, 5, 6, 7, 8, 9].map((v) => {
              const cx = PAD + ((v - 3.5) / 5.5) * (SVG_W - PAD * 2);
              return (
                <React.Fragment key={`ph-${v}`}>
                  <Line x1={cx} y1={SVG_H - PAD} x2={cx} y2={SVG_H - PAD + 3} stroke={THEME.borderLight} strokeWidth={0.5} />
                  <SvgText x={cx} y={SVG_H - PAD + 13} textAnchor="middle" fontSize={8} fill={THEME.textMuted}>{v}</SvgText>
                </React.Fragment>
              );
            })}
            {[0, 100, 200, 300, 400, 500].map((v) => {
              const cy = SVG_H - PAD - (v / 500) * (SVG_H - PAD * 2);
              return (
                <React.Fragment key={`d-${v}`}>
                  <Line x1={PAD - 3} y1={cy} x2={PAD} y2={cy} stroke={THEME.borderLight} strokeWidth={0.5} />
                  <SvgText x={PAD - 6} y={cy + 3} textAnchor="end" fontSize={8} fill={THEME.textMuted}>{v}</SvgText>
                </React.Fragment>
              );
            })}
            {scatterPoints.map((p, i) => (
              <Circle key={i} cx={p.x} cy={p.y} r={2.5} fill={p.color} opacity={0.55} />
            ))}
          </Svg>
        </View>
        <View style={styles.legendRow}>
          {Object.entries(FAMILY_COLORS_SCI).map(([label, color]) => (
            <View key={label} style={styles.legendItemCompact}>
              <View style={[styles.legendDotSmall, { backgroundColor: color }]} />
              <Text style={styles.legendTextSmall} numberOfLines={1}>{label.substring(0, 6)}</Text>
            </View>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="pH Promedio por Familia" subtitle="Media aritmetica">
        <View style={styles.chartCenter}>
          <BarChart
            data={phBarData}
            barWidth={barW5}
            spacing={Math.max(Math.floor((width - 120 - barW5 * 5) / 5), 6)}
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

      <SectionCard title="Nitrogeno Promedio por Habitat" subtitle="Porcentaje de N en suelo">
        <View style={styles.chartCenter}>
          <BarChart
            data={nBarData}
            barWidth={barW3}
            spacing={20}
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

      <SectionCard title="Textura del Suelo" subtitle="Clasificacion edafologica">
        <View style={styles.chartCenter}>
          <PieChart
            data={texturePieData}
            donut
            radius={pieR}
            innerRadius={pieR / 2}
            textColor={THEME.textPrimary}
            textSize={9}
            showTextBackground
            textBackgroundRadius={11}
          />
        </View>
        <View style={styles.legend}>
          {textureCounts.map((item) => (
            <View key={item.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: TEXTURE_COLORS_SCI[item.label] }]} />
              <Text style={styles.legendText}>{item.label} ({item.value})</Text>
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
  yLabel: { fontSize: THEME.fontSize.xs, color: THEME.textMuted },
  topLabelText: { fontSize: THEME.fontSize.xs, color: THEME.textPrimary, fontWeight: '700' },
  legend: { marginTop: THEME.spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  legendText: { fontSize: THEME.fontSize.sm, color: THEME.textSecondary },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: THEME.spacing.sm, gap: 6 },
  legendItemCompact: { flexDirection: 'row', alignItems: 'center' },
  legendDotSmall: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  legendTextSmall: { fontSize: THEME.fontSize.xs, color: THEME.textMuted },
});
