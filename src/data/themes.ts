export type ThemeMode = 'dark' | 'light';

export type ThemeId =
  | 'neural-kpi-dark'
  | 'neural-kpi-light'
  | 'studio-obsidian'
  | 'midnight-cyber'
  | 'sunset-terracotta'
  | 'emerald-botanical'
  | 'royal-amethyst'
  | 'nordic-glacier'
  | 'solar-obsidian'
  | 'sakura-rose'
  | 'synthwave-84'
  | 'aurora-borealis'
  | 'citrus-grove'
  | 'crimson-noir'
  | 'oceanic-lagoon'
  | 'espresso-latte'
  | 'cobalt-blueprint'
  | 'lavender-matcha'
  | 'volcanic-ember';

export interface UiTheme {
  id: ThemeId;
  name: string;
  mode: ThemeMode;
  tagline: string;
  primaryName: string;
  primary: string;
  primaryRgb: string;
  primaryText: string;
  onPrimary: string;
  secondaryName: string;
  secondary: string;
  secondaryRgb: string;
  secondaryText: string;
  tertiary: string;
  stage: string;
  canvas: string;
  surface: string;
  surfaceAlt: string;
  surfaceGlass: string;
  surfaceHover: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textMuted: string;
  textSubtle: string;
  gridDot: string;
  chartGrid: string;
}

export const THEME_STORAGE_KEY = 'oakridge-erp-ui-theme-v5';
export const DEFAULT_THEME_ID: ThemeId = 'neural-kpi-dark';

export const UI_THEMES: readonly UiTheme[] = [
  {
    id: 'neural-kpi-dark',
    name: 'Neural KPI Dark',
    mode: 'dark',
    tagline: 'Deep synapse obsidian #070A12, #0E1322 cards, electric teal #00E5FF, violet #7C3AED & gold #F5C518',
    primaryName: 'Neural Teal',
    primary: '#00E5FF',
    primaryRgb: '0, 229, 255',
    primaryText: '#00E5FF',
    onPrimary: '#070A12',
    secondaryName: 'Synapse Violet',
    secondary: '#7C3AED',
    secondaryRgb: '124, 58, 237',
    secondaryText: '#A78BFA',
    tertiary: '#F5C518',
    stage: '#070A12',
    canvas: '#070A12',
    surface: '#0E1322',
    surfaceAlt: '#141B30',
    surfaceGlass: 'rgba(7, 10, 18, 0.92)',
    surfaceHover: 'rgba(0, 229, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FFFFFF',
    textMuted: '#D6DCEB',
    textSubtle: '#9AA3B8',
    gridDot: 'rgba(0, 229, 255, 0.08)',
    chartGrid: 'rgba(255, 255, 255, 0.06)',
  },
  {
    id: 'neural-kpi-light',
    name: 'Neural KPI Light',
    mode: 'light',
    tagline: 'Crisp clinical neural daylight with cyan pulse, deep violet & amber gold accents',
    primaryName: 'Cyan Pulse',
    primary: '#0099B8',
    primaryRgb: '0, 153, 184',
    primaryText: '#007791',
    onPrimary: '#FFFFFF',
    secondaryName: 'Synapse Violet',
    secondary: '#7C3AED',
    secondaryRgb: '124, 58, 237',
    secondaryText: '#6D28D9',
    tertiary: '#D97706',
    stage: '#EEF3FA',
    canvas: '#F6F9FD',
    surface: '#FFFFFF',
    surfaceAlt: '#F1F5FA',
    surfaceGlass: 'rgba(255, 255, 255, 0.92)',
    surfaceHover: 'rgba(0, 153, 184, 0.06)',
    border: 'rgba(15, 23, 42, 0.09)',
    borderStrong: 'rgba(15, 23, 42, 0.18)',
    textPrimary: '#0B1221',
    textMuted: '#334155',
    textSubtle: '#64748B',
    gridDot: 'rgba(0, 153, 184, 0.09)',
    chartGrid: 'rgba(15, 23, 42, 0.06)',
  },
  {
    id: 'studio-obsidian',
    name: 'Studio Obsidian',
    mode: 'dark',
    tagline: 'Clean dark carbon surface with electric cobalt accent & high-contrast typography',
    primaryName: 'Studio Cobalt',
    primary: '#4F8CFF',
    primaryRgb: '79, 140, 255',
    primaryText: '#7AA8FF',
    onPrimary: '#FFFFFF',
    secondaryName: 'Signal Emerald',
    secondary: '#22C55E',
    secondaryRgb: '34, 197, 94',
    secondaryText: '#4ADE80',
    tertiary: '#232733',
    stage: '#0F1115',
    canvas: '#0F1115',
    surface: '#1A1D24',
    surfaceAlt: '#232733',
    surfaceGlass: 'rgba(26, 29, 36, 0.92)',
    surfaceHover: '#232733',
    border: '#2E3340',
    borderStrong: '#3B4252',
    textPrimary: '#E8EAED',
    textMuted: '#E8EAED',
    textSubtle: '#9AA0AB',
    gridDot: 'rgba(79, 140, 255, 0.08)',
    chartGrid: '#2E3340',
  },
  {
    id: 'crimson-noir',
    name: 'Crimson Noir',
    mode: 'dark',
    tagline: 'Deep oxblood velvet shell framed in soft blush with coral & amber',
    primaryName: 'Coral Crimson',
    primary: '#DC5648',
    primaryRgb: '220, 86, 72',
    primaryText: '#FFB4AA',
    onPrimary: '#FFFFFF',
    secondaryName: 'Warm Amber',
    secondary: '#F0A854',
    secondaryRgb: '240, 168, 84',
    secondaryText: '#FDE0A6',
    tertiary: '#45B8B0',
    stage: '#EFC7C7',
    canvas: '#240D12',
    surface: '#311219',
    surfaceAlt: '#1F0A0F',
    surfaceGlass: 'rgba(42, 15, 21, 0.84)',
    surfaceHover: 'rgba(255, 214, 214, 0.07)',
    border: 'rgba(255, 210, 210, 0.11)',
    borderStrong: 'rgba(255, 210, 210, 0.22)',
    textPrimary: '#FFF5F5',
    textMuted: '#E9CED2',
    textSubtle: '#B88F95',
    gridDot: 'rgba(255, 196, 196, 0.08)',
    chartGrid: '#471C26',
  },
  {
    id: 'midnight-cyber',
    name: 'Midnight Cyber',
    mode: 'dark',
    tagline: 'Deep obsidian navy with electric cyan & violet telemetry',
    primaryName: 'Electric Cyan',
    primary: '#00F0FF',
    primaryRgb: '0, 240, 255',
    primaryText: '#A5F3FC',
    onPrimary: '#04131E',
    secondaryName: 'Cyber Violet',
    secondary: '#8B5CF6',
    secondaryRgb: '139, 92, 246',
    secondaryText: '#DDD6FE',
    tertiary: '#10B981',
    stage: '#B8D4E8',
    canvas: '#070B14',
    surface: '#0D1322',
    surfaceAlt: '#090F1D',
    surfaceGlass: 'rgba(13, 19, 34, 0.82)',
    surfaceHover: 'rgba(255, 255, 255, 0.06)',
    border: 'rgba(148, 163, 184, 0.16)',
    borderStrong: 'rgba(148, 163, 184, 0.28)',
    textPrimary: '#F8FAFC',
    textMuted: '#CBD5E1',
    textSubtle: '#94A3B8',
    gridDot: 'rgba(148, 163, 184, 0.10)',
    chartGrid: '#1E293B',
  },
  {
    id: 'sunset-terracotta',
    name: 'Sunset Terracotta',
    mode: 'light',
    tagline: 'Warm sun-baked parchment with terracotta & amber accents',
    primaryName: 'Terracotta',
    primary: '#C2410C',
    primaryRgb: '194, 65, 12',
    primaryText: '#9A3412',
    onPrimary: '#FFFFFF',
    secondaryName: 'Warm Amber',
    secondary: '#D97706',
    secondaryRgb: '217, 119, 6',
    secondaryText: '#92400E',
    tertiary: '#0D9488',
    stage: '#EED6C4',
    canvas: '#FCF6F0',
    surface: '#FFFFFF',
    surfaceAlt: '#F7EDE2',
    surfaceGlass: 'rgba(255, 252, 248, 0.88)',
    surfaceHover: 'rgba(194, 65, 12, 0.06)',
    border: 'rgba(120, 53, 15, 0.13)',
    borderStrong: 'rgba(120, 53, 15, 0.24)',
    textPrimary: '#1F140E',
    textMuted: '#4A3328',
    textSubtle: '#6E5042',
    gridDot: 'rgba(154, 52, 18, 0.09)',
    chartGrid: '#E7D8C9',
  },
  {
    id: 'emerald-botanical',
    name: 'Emerald Botanical',
    mode: 'light',
    tagline: 'Clarvo-inspired mint-sage canvas with crisp white cards & forest emerald',
    primaryName: 'Forest Emerald',
    primary: '#0F6248',
    primaryRgb: '15, 98, 72',
    primaryText: '#0A4D38',
    onPrimary: '#FFFFFF',
    secondaryName: 'River Teal',
    secondary: '#1B8D68',
    secondaryRgb: '27, 141, 104',
    secondaryText: '#0F6248',
    tertiary: '#0C2F24',
    stage: '#DCE9E2',
    canvas: '#EAF2EE',
    surface: '#FFFFFF',
    surfaceAlt: '#E1ECE6',
    surfaceGlass: 'rgba(255, 255, 255, 0.90)',
    surfaceHover: 'rgba(15, 98, 72, 0.06)',
    border: 'rgba(15, 98, 72, 0.11)',
    borderStrong: 'rgba(15, 98, 72, 0.22)',
    textPrimary: '#0E241C',
    textMuted: '#325146',
    textSubtle: '#5D7A6E',
    gridDot: 'rgba(15, 98, 72, 0.08)',
    chartGrid: '#D3E3DB',
  },
  {
    id: 'royal-amethyst',
    name: 'Royal Amethyst',
    mode: 'dark',
    tagline: 'Velvet plum nightfall illuminated by amethyst & gilded amber',
    primaryName: 'Royal Amethyst',
    primary: '#A855F7',
    primaryRgb: '168, 85, 247',
    primaryText: '#E9D5FF',
    onPrimary: '#1A082C',
    secondaryName: 'Crown Gold',
    secondary: '#F59E0B',
    secondaryRgb: '245, 158, 11',
    secondaryText: '#FDE68A',
    tertiary: '#38BDF8',
    stage: '#D5C3EB',
    canvas: '#120922',
    surface: '#1C1033',
    surfaceAlt: '#150B27',
    surfaceGlass: 'rgba(28, 16, 51, 0.84)',
    surfaceHover: 'rgba(192, 132, 252, 0.08)',
    border: 'rgba(192, 132, 252, 0.18)',
    borderStrong: 'rgba(192, 132, 252, 0.32)',
    textPrimary: '#FAF5FF',
    textMuted: '#E2D4F4',
    textSubtle: '#B39CD0',
    gridDot: 'rgba(192, 132, 252, 0.10)',
    chartGrid: '#2B1D47',
  },
  {
    id: 'nordic-glacier',
    name: 'Nordic Glacier',
    mode: 'light',
    tagline: 'Cool alpine frost with crisp glacier blue & fjord indigo',
    primaryName: 'Glacier Sky',
    primary: '#0284C7',
    primaryRgb: '2, 132, 199',
    primaryText: '#0369A1',
    onPrimary: '#FFFFFF',
    secondaryName: 'Fjord Indigo',
    secondary: '#4F46E5',
    secondaryRgb: '79, 70, 229',
    secondaryText: '#3730A3',
    tertiary: '#0D9488',
    stage: '#CEE0F2',
    canvas: '#F2F7FC',
    surface: '#FFFFFF',
    surfaceAlt: '#E8F1FA',
    surfaceGlass: 'rgba(255, 255, 255, 0.88)',
    surfaceHover: 'rgba(2, 132, 199, 0.06)',
    border: 'rgba(15, 23, 42, 0.11)',
    borderStrong: 'rgba(2, 132, 199, 0.24)',
    textPrimary: '#0F172A',
    textMuted: '#334155',
    textSubtle: '#526277',
    gridDot: 'rgba(2, 132, 199, 0.10)',
    chartGrid: '#D8E5F3',
  },
  {
    id: 'solar-obsidian',
    name: 'Solar Obsidian',
    mode: 'dark',
    tagline: 'Charcoal graphite surface lit by solar gold & flare coral',
    primaryName: 'Solar Gold',
    primary: '#F59E0B',
    primaryRgb: '245, 158, 11',
    primaryText: '#FDE68A',
    onPrimary: '#1C1002',
    secondaryName: 'Flare Coral',
    secondary: '#FB7185',
    secondaryRgb: '251, 113, 133',
    secondaryText: '#FECDD3',
    tertiary: '#2DD4BF',
    stage: '#E8D5B7',
    canvas: '#0E0E13',
    surface: '#191921',
    surfaceAlt: '#111117',
    surfaceGlass: 'rgba(25, 25, 33, 0.84)',
    surfaceHover: 'rgba(245, 158, 11, 0.07)',
    border: 'rgba(245, 158, 11, 0.17)',
    borderStrong: 'rgba(245, 158, 11, 0.30)',
    textPrimary: '#FAFAF9',
    textMuted: '#E7E5E4',
    textSubtle: '#A8A29E',
    gridDot: 'rgba(245, 158, 11, 0.10)',
    chartGrid: '#27272F',
  },
  {
    id: 'sakura-rose',
    name: 'Sakura Rose',
    mode: 'light',
    tagline: 'Soft petal porcelain paired with sakura crimson & plum',
    primaryName: 'Sakura Rose',
    primary: '#E11D48',
    primaryRgb: '225, 29, 72',
    primaryText: '#9F1239',
    onPrimary: '#FFFFFF',
    secondaryName: 'Blossom Plum',
    secondary: '#9333EA',
    secondaryRgb: '147, 51, 234',
    secondaryText: '#6B21A8',
    tertiary: '#0D9488',
    stage: '#F2CEDB',
    canvas: '#FDF4F7',
    surface: '#FFFFFF',
    surfaceAlt: '#FAE9F0',
    surfaceGlass: 'rgba(255, 250, 252, 0.88)',
    surfaceHover: 'rgba(225, 29, 72, 0.06)',
    border: 'rgba(159, 18, 57, 0.12)',
    borderStrong: 'rgba(159, 18, 57, 0.24)',
    textPrimary: '#240D16',
    textMuted: '#4C2836',
    textSubtle: '#724858',
    gridDot: 'rgba(225, 29, 72, 0.09)',
    chartGrid: '#F0D7E1',
  },
  {
    id: 'synthwave-84',
    name: 'Synthwave 84',
    mode: 'dark',
    tagline: 'Retro-futurist ultraviolet grid with neon magenta & laser cyan',
    primaryName: 'Neon Magenta',
    primary: '#FF2E97',
    primaryRgb: '255, 46, 151',
    primaryText: '#FBCFE8',
    onPrimary: '#240519',
    secondaryName: 'Laser Cyan',
    secondary: '#00E5FF',
    secondaryRgb: '0, 229, 255',
    secondaryText: '#A5F3FC',
    tertiary: '#FACC15',
    stage: '#E2B8DC',
    canvas: '#140928',
    surface: '#1F103C',
    surfaceAlt: '#170B2E',
    surfaceGlass: 'rgba(31, 16, 60, 0.84)',
    surfaceHover: 'rgba(255, 46, 151, 0.09)',
    border: 'rgba(232, 121, 249, 0.20)',
    borderStrong: 'rgba(255, 46, 151, 0.36)',
    textPrimary: '#FDF4FF',
    textMuted: '#E9D5FF',
    textSubtle: '#C084FC',
    gridDot: 'rgba(255, 46, 151, 0.11)',
    chartGrid: '#311A59',
  },
  {
    id: 'aurora-borealis',
    name: 'Aurora Borealis',
    mode: 'dark',
    tagline: 'Arctic midnight sky brushed with aurora teal & polar violet',
    primaryName: 'Aurora Teal',
    primary: '#14B8A6',
    primaryRgb: '20, 184, 166',
    primaryText: '#99F6E4',
    onPrimary: '#03201C',
    secondaryName: 'Polar Violet',
    secondary: '#A855F7',
    secondaryRgb: '168, 85, 247',
    secondaryText: '#E9D5FF',
    tertiary: '#F59E0B',
    stage: '#BFE4E0',
    canvas: '#07151F',
    surface: '#0C2130',
    surfaceAlt: '#091824',
    surfaceGlass: 'rgba(12, 33, 48, 0.84)',
    surfaceHover: 'rgba(20, 184, 166, 0.08)',
    border: 'rgba(45, 212, 191, 0.17)',
    borderStrong: 'rgba(45, 212, 191, 0.30)',
    textPrimary: '#F0FDFA',
    textMuted: '#CCFBF1',
    textSubtle: '#7FA9B4',
    gridDot: 'rgba(20, 184, 166, 0.11)',
    chartGrid: '#133142',
  },
  {
    id: 'citrus-grove',
    name: 'Citrus Grove',
    mode: 'light',
    tagline: 'Sunlit orchard ivory with zesty tangerine & citrus leaf green',
    primaryName: 'Tangerine',
    primary: '#EA580C',
    primaryRgb: '234, 88, 12',
    primaryText: '#9A3412',
    onPrimary: '#FFFFFF',
    secondaryName: 'Citrus Leaf',
    secondary: '#16A34A',
    secondaryRgb: '22, 163, 74',
    secondaryText: '#166534',
    tertiary: '#0284C7',
    stage: '#E6E9CA',
    canvas: '#FAFBF2',
    surface: '#FFFFFF',
    surfaceAlt: '#F2F5E4',
    surfaceGlass: 'rgba(255, 255, 252, 0.88)',
    surfaceHover: 'rgba(234, 88, 12, 0.06)',
    border: 'rgba(101, 108, 45, 0.15)',
    borderStrong: 'rgba(234, 88, 12, 0.25)',
    textPrimary: '#1A200E',
    textMuted: '#3E4A26',
    textSubtle: '#5F6D42',
    gridDot: 'rgba(234, 88, 12, 0.10)',
    chartGrid: '#E2E8CE',
  },
  {
    id: 'oceanic-lagoon',
    name: 'Oceanic Lagoon',
    mode: 'dark',
    tagline: 'Deep abyssal teal illuminated by reef cyan & seafoam emerald',
    primaryName: 'Lagoon Cyan',
    primary: '#06B6D4',
    primaryRgb: '6, 182, 212',
    primaryText: '#A5F3FC',
    onPrimary: '#031E26',
    secondaryName: 'Seafoam Mint',
    secondary: '#10B981',
    secondaryRgb: '16, 185, 129',
    secondaryText: '#A7F3D0',
    tertiary: '#F59E0B',
    stage: '#BCE2EA',
    canvas: '#051621',
    surface: '#0A2231',
    surfaceAlt: '#071B27',
    surfaceGlass: 'rgba(10, 34, 49, 0.84)',
    surfaceHover: 'rgba(6, 182, 212, 0.08)',
    border: 'rgba(34, 211, 238, 0.17)',
    borderStrong: 'rgba(34, 211, 238, 0.30)',
    textPrimary: '#ECFEFF',
    textMuted: '#CBEAF0',
    textSubtle: '#7EA7B5',
    gridDot: 'rgba(6, 182, 212, 0.11)',
    chartGrid: '#123346',
  },
  {
    id: 'espresso-latte',
    name: 'Espresso & Latte',
    mode: 'light',
    tagline: 'Steamed oat milk paper with dark roast espresso & caramel',
    primaryName: 'Roasted Espresso',
    primary: '#78350F',
    primaryRgb: '120, 53, 15',
    primaryText: '#622A0A',
    onPrimary: '#FFFFFF',
    secondaryName: 'Spiced Caramel',
    secondary: '#B45309',
    secondaryRgb: '180, 83, 9',
    secondaryText: '#92400E',
    tertiary: '#0D9488',
    stage: '#E2D3C1',
    canvas: '#F6F1EA',
    surface: '#FFFDF9',
    surfaceAlt: '#EFE6DA',
    surfaceGlass: 'rgba(255, 253, 249, 0.88)',
    surfaceHover: 'rgba(120, 53, 15, 0.06)',
    border: 'rgba(120, 53, 15, 0.14)',
    borderStrong: 'rgba(120, 53, 15, 0.26)',
    textPrimary: '#1E120A',
    textMuted: '#4A3426',
    textSubtle: '#6E5544',
    gridDot: 'rgba(120, 53, 15, 0.09)',
    chartGrid: '#E3D7C8',
  },
  {
    id: 'cobalt-blueprint',
    name: 'Cobalt Blueprint',
    mode: 'light',
    tagline: 'Architectural studio vellum with cobalt ink & drafting cyan',
    primaryName: 'Cobalt Ink',
    primary: '#1D4ED8',
    primaryRgb: '29, 78, 216',
    primaryText: '#1E40AF',
    onPrimary: '#FFFFFF',
    secondaryName: 'Drafting Cyan',
    secondary: '#0284C7',
    secondaryRgb: '2, 132, 199',
    secondaryText: '#0369A1',
    tertiary: '#D97706',
    stage: '#C9DAFA',
    canvas: '#F0F5FF',
    surface: '#FFFFFF',
    surfaceAlt: '#E5EEFF',
    surfaceGlass: 'rgba(255, 255, 255, 0.88)',
    surfaceHover: 'rgba(29, 78, 216, 0.06)',
    border: 'rgba(29, 78, 216, 0.13)',
    borderStrong: 'rgba(29, 78, 216, 0.25)',
    textPrimary: '#0E172E',
    textMuted: '#2B3B5E',
    textSubtle: '#4E6086',
    gridDot: 'rgba(29, 78, 216, 0.10)',
    chartGrid: '#D5E2FA',
  },
  {
    id: 'lavender-matcha',
    name: 'Lavender Matcha',
    mode: 'light',
    tagline: 'Botanical studio linen balancing ceremonial matcha & lavender',
    primaryName: 'Ceremonial Matcha',
    primary: '#15803D',
    primaryRgb: '21, 128, 61',
    primaryText: '#166534',
    onPrimary: '#FFFFFF',
    secondaryName: 'Soft Lavender',
    secondary: '#7C3AED',
    secondaryRgb: '124, 58, 237',
    secondaryText: '#5B21B6',
    tertiary: '#D97706',
    stage: '#DCE4D3',
    canvas: '#F5F7F2',
    surface: '#FFFFFF',
    surfaceAlt: '#ECF1E6',
    surfaceGlass: 'rgba(255, 255, 255, 0.88)',
    surfaceHover: 'rgba(21, 128, 61, 0.06)',
    border: 'rgba(22, 101, 52, 0.13)',
    borderStrong: 'rgba(124, 58, 237, 0.24)',
    textPrimary: '#131F16',
    textMuted: '#34473A',
    textSubtle: '#556B5C',
    gridDot: 'rgba(124, 58, 237, 0.09)',
    chartGrid: '#DCE4D5',
  },
  {
    id: 'volcanic-ember',
    name: 'Volcanic Ember',
    mode: 'dark',
    tagline: 'Basalt obsidian forged with molten orange & magma rose',
    primaryName: 'Molten Orange',
    primary: '#F97316',
    primaryRgb: '249, 115, 22',
    primaryText: '#FDBA74',
    onPrimary: '#1A0702',
    secondaryName: 'Magma Rose',
    secondary: '#F43F5E',
    secondaryRgb: '244, 63, 94',
    secondaryText: '#FDA4AF',
    tertiary: '#FBBF24',
    stage: '#0D0705',
    canvas: '#120A07',
    surface: '#1F120E',
    surfaceAlt: '#2A1812',
    surfaceGlass: 'rgba(24, 13, 9, 0.94)',
    surfaceHover: 'rgba(249, 115, 22, 0.10)',
    border: 'rgba(249, 115, 22, 0.22)',
    borderStrong: 'rgba(249, 115, 22, 0.42)',
    textPrimary: '#FFF7ED',
    textMuted: '#F5DFD1',
    textSubtle: '#D6B4A3',
    gridDot: 'rgba(249, 115, 22, 0.12)',
    chartGrid: 'rgba(255, 200, 170, 0.08)',
  },
] as const;

export function getThemeById(id: string | null | undefined): UiTheme {
  const found = UI_THEMES.find((theme) => theme.id === id);
  return found ?? UI_THEMES[0];
}

export function getInitialThemeId(): ThemeId {
  if (typeof window === 'undefined') {
    return DEFAULT_THEME_ID;
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return getThemeById(saved).id;
  } catch {
    return DEFAULT_THEME_ID;
  }
}

export function applyThemeToDocument(theme: UiTheme): void {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  root.classList.toggle('dark', theme.mode === 'dark');
  root.style.colorScheme = theme.mode;

  root.style.setProperty('--bg', theme.canvas);
  root.style.setProperty('--surface', theme.surface);
  root.style.setProperty('--surface-2', theme.surfaceAlt);
  root.style.setProperty('--border', theme.border);
  root.style.setProperty('--text', theme.textPrimary);
  root.style.setProperty('--text-muted', theme.textSubtle);
  root.style.setProperty('--accent', theme.primary);
  root.style.setProperty('--on-accent', theme.onPrimary);
  root.style.setProperty('--accent-text', theme.primaryText);
  root.style.setProperty('--accent-soft', `rgba(${theme.primaryRgb}, 0.14)`);
  root.style.setProperty('--secondary-text', theme.secondaryText);
  root.style.setProperty('--theme-accent', theme.primary);
  root.style.setProperty(
    '--shadow',
    theme.mode === 'dark'
      ? '0 4px 16px rgba(0, 0, 0, 0.25)'
      : '0 4px 16px rgba(15, 23, 42, 0.08)'
  );
  root.style.setProperty(
    '--shadow-2',
    theme.mode === 'dark'
      ? '0 12px 28px rgba(0, 0, 0, 0.38)'
      : '0 12px 28px rgba(15, 23, 42, 0.14)'
  );

  root.style.setProperty('--theme-stage', theme.stage);
  root.style.setProperty('--theme-canvas', theme.canvas);
  root.style.setProperty('--theme-surface', theme.surface);
  root.style.setProperty('--theme-surface-alt', theme.surfaceAlt);
  root.style.setProperty('--theme-surface-glass', theme.surfaceGlass);
  root.style.setProperty('--theme-surface-hover', theme.surfaceHover);
  root.style.setProperty('--theme-border', theme.border);
  root.style.setProperty('--theme-border-strong', theme.borderStrong);
  root.style.setProperty('--theme-text', theme.textPrimary);
  root.style.setProperty('--theme-text-muted', theme.textMuted);
  root.style.setProperty('--theme-text-subtle', theme.textSubtle);
  root.style.setProperty('--theme-primary', theme.primary);
  root.style.setProperty('--theme-primary-rgb', theme.primaryRgb);
  root.style.setProperty('--theme-primary-text', theme.primaryText);
  root.style.setProperty('--theme-on-primary', theme.onPrimary);
  root.style.setProperty('--theme-secondary', theme.secondary);
  root.style.setProperty('--theme-secondary-rgb', theme.secondaryRgb);
  root.style.setProperty('--theme-secondary-text', theme.secondaryText);
  root.style.setProperty('--theme-tertiary', theme.tertiary);
  root.style.setProperty('--theme-grid-dot', theme.gridDot);
  root.style.setProperty('--theme-chart-grid', theme.chartGrid);
}
