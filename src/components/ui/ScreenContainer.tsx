import React from 'react';
import { ScrollView, StyleSheet, ViewStyle } from 'react-native';
import { THEME } from '../../utils/theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function ScreenContainer({ children, style }: Props) {
  return (
    <ScrollView style={[styles.container, style]} contentContainerStyle={styles.content}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  content: {
    padding: THEME.spacing.lg,
    paddingBottom: 32,
  },
});
