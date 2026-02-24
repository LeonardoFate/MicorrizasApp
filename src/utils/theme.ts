// Scientific / Academic theme
// Inspired by Nature, Science journals and research dashboards

export const THEME = {
  // Primary palette - deep navy / teal
  primary: '#1B2A4A',
  primaryLight: '#2C3E6B',
  accent: '#00897B',       // teal accent
  accentLight: '#4DB6AC',

  // Backgrounds
  bg: '#F7F8FA',
  bgCard: '#FFFFFF',
  bgDark: '#1B2A4A',
  bgSubtle: '#EEF1F5',

  // Text
  textPrimary: '#1A1F36',
  textSecondary: '#5A6178',
  textMuted: '#8E95A9',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: '#A8B4CE',

  // Borders
  border: '#E2E6EE',
  borderLight: '#F0F2F6',

  // Shadows
  shadow: '#1B2A4A',

  // Chart colors - scientific / accessible palette
  chart: {
    blue: '#2E6DA4',
    orange: '#D4762C',
    green: '#2D8659',
    purple: '#7B4FA0',
    red: '#C0392B',
    teal: '#1A8A7D',
    brown: '#8B6914',
  },

  // Font sizes
  fontSize: {
    xs: 9,
    sm: 11,
    base: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
  },

  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 28,
  },

  // Border radius
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
  },
};

// Updated family colors - more scientific/muted
export const FAMILY_COLORS_SCI: Record<string, string> = {
  'Glomeraceae': '#2E6DA4',
  'Gigasporaceae': '#D4762C',
  'Acaulosporaceae': '#2D8659',
  'Diversisporaceae': '#7B4FA0',
  'Claroideoglomeraceae': '#C0392B',
};

export const HABITAT_COLORS_SCI: Record<string, string> = {
  'Bosque': '#2D6A4F',
  'Cultivo': '#B7791F',
  'Pastizal': '#8B6C5C',
};

export const TEXTURE_COLORS_SCI: Record<string, string> = {
  'Franco': '#6D4C41',
  'Arcilloso': '#A1543B',
  'Arenoso': '#C49A6C',
};

export const SPORE_COLOR_MAP_SCI: Record<string, string> = {
  'Marron': '#795548',
  'Negro': '#37474F',
  'Rojo': '#C62828',
  'Hialino': '#B0BEC5',
  'Blanco-Amarillento': '#F5E6B8',
  'Amarillo': '#F9A825',
};
