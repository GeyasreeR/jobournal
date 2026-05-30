import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Theme {
  name: string;
  displayName: string;
  emoji: string;
  isDark: boolean;
  background: string;
  cardBackground: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  accent: string;
  border: string;
  fontTitle: string; // E.g., PlayfairDisplay_400Regular or ArchitectsDaughter_400Regular
  fontBody: string; // E.g., System or ArchitectsDaughter_400Regular
  paperStyle: 'plain' | 'lined' | 'grid';
  shadowColor: string;
  shadowOpacity: number;
}

export const THEMES: { [key: string]: Theme } = {
  pastel: {
    name: 'pastel',
    displayName: 'Pastel Journal',
    emoji: '🌸',
    isDark: false,
    background: '#FAF5ED', // Warm cream paper
    cardBackground: '#FFFFFF', // Pure paper white
    text: '#4A3E3D', // Charcoal brown
    textMuted: '#8E7D7C', // Muted brown-grey
    primary: '#D6A297', // Soft rose pink
    primaryLight: '#F5E1DD', // Pastel pink tint
    accent: '#CBD5E1', // Muted blue-grey
    border: '#EBE0D2', // Creamy border
    fontTitle: 'PlayfairDisplay_700Bold',
    fontBody: 'System',
    paperStyle: 'plain',
    shadowColor: '#7C6765',
    shadowOpacity: 0.1,
  },
  midnight: {
    name: 'midnight',
    displayName: 'Midnight Diary',
    emoji: '🌙',
    isDark: true,
    background: '#0B0F19', // Deep dark navy
    cardBackground: '#131A26', // Lighter slate blue
    text: '#E0E7FF', // Light indigo text
    textMuted: '#6366F1', // Muted violet
    primary: '#A5B4FC', // Lavender pastel neon
    primaryLight: '#1E1B4B', // Dark indigo tint
    accent: '#34D399', // Bright emerald mint
    border: '#1F2937', // Dark border
    fontTitle: 'CourierNew', // Typewriter-like built-in
    fontBody: 'CourierNew',
    paperStyle: 'grid',
    shadowColor: '#000000',
    shadowOpacity: 0.4,
  },
  academia: {
    name: 'academia',
    displayName: 'Dark Academia',
    emoji: '☕',
    isDark: true,
    background: '#2F231B', // Leather brown
    cardBackground: '#3D2F25', // Parchment-brown card
    text: '#ECCCA2', // Soft warm gold
    textMuted: '#C29F74', // Antique bronze
    primary: '#D89E62', // Muted gold/ochre
    primaryLight: '#1C1510', // Deep brown-black tint
    accent: '#9C7A54', // Vintage ink brown
    border: '#4D3B2F', // Aged dark border
    fontTitle: 'PlayfairDisplay_700Bold',
    fontBody: 'PlayfairDisplay_400Regular',
    paperStyle: 'lined',
    shadowColor: '#000000',
    shadowOpacity: 0.3,
  },
  autumn: {
    name: 'autumn',
    displayName: 'Autumn Notebook',
    emoji: '🍂',
    isDark: false,
    background: '#F7EFE5', // Muted canvas
    cardBackground: '#FFFDF9', // Eggshell white
    text: '#5D4037', // Auburn dark brown
    textMuted: '#A1887F', // Dry leaf brown
    primary: '#D84315', // Rust orange
    primaryLight: '#FFCCBC', // Warm peach tint
    accent: '#558B2F', // Olive green
    border: '#E0D4C5', // Soft kraft border
    fontTitle: 'ArchitectsDaughter_400Regular',
    fontBody: 'ArchitectsDaughter_400Regular',
    paperStyle: 'lined',
    shadowColor: '#8D6E63',
    shadowOpacity: 0.15,
  },
  sage: {
    name: 'sage',
    displayName: 'Minimal Sage',
    emoji: '🌿',
    isDark: false,
    background: '#EEF0EC', // Pale sage white
    cardBackground: '#FFFFFF', // Clean white
    text: '#2F3E36', // Dark forest green
    textMuted: '#7F8E85', // Sage grey
    primary: '#8F9779', // Dusty moss green
    primaryLight: '#D4DACB', // Sage green tint
    accent: '#475569', // Muted slate
    border: '#D9DDD5', // Muted border
    fontTitle: 'System',
    fontBody: 'System',
    paperStyle: 'grid',
    shadowColor: '#353F3A',
    shadowOpacity: 0.08,
  },
  scrapbook: {
    name: 'scrapbook',
    displayName: 'Scrapbook Collage',
    emoji: '💌',
    isDark: false,
    background: '#F1E9DB', // Recycled paper grey-yellow
    cardBackground: '#FCF8F2', // Notepad paper card
    text: '#2D3142', // Graphite blue
    textMuted: '#4F5D75', // Dark slate blue
    primary: '#EF8354', // Coral orange
    primaryLight: '#FFF0EA', // Light peach background
    accent: '#4EA8DE', // Masking tape blue
    border: '#E2D4C0', // Washi-tape yellow border
    fontTitle: 'ArchitectsDaughter_400Regular',
    fontBody: 'System',
    paperStyle: 'grid',
    shadowColor: '#2B2D42',
    shadowOpacity: 0.12,
  },
  kawaii: {
    name: 'kawaii',
    displayName: 'Soft Kawaii',
    emoji: '✨',
    isDark: false,
    background: '#FFF5F7', // Strawberry milk pink
    cardBackground: '#FFFFFF', // Sweet white
    text: '#5F464B', // Cocoa brown text
    textMuted: '#C29EA6', // Soft pinkish grey
    primary: '#FF85A2', // Bubbly pastel pink
    primaryLight: '#FFE3E8', // Light blush tint
    accent: '#FFC8DD', // Soft lavender pink
    border: '#FFDEE4', // Pink ribbon border
    fontTitle: 'ArchitectsDaughter_400Regular',
    fontBody: 'System',
    paperStyle: 'plain',
    shadowColor: '#D89FA8',
    shadowOpacity: 0.15,
  },
  vintage: {
    name: 'vintage',
    displayName: 'Vintage Planner',
    emoji: '📖',
    isDark: false,
    background: '#F5ECD7', // Old book paper
    cardBackground: '#FAFAF7', // Cream sheet
    text: '#1C1C1C', // Charcoal black
    textMuted: '#5F5F5F', // Muted slate
    primary: '#3D5A80', // Vintage ink blue
    primaryLight: '#E0FBFC', // Watermark blue tint
    accent: '#EE6C4D', // Wax-seal red
    border: '#DDD0B3', // Yellowed margin border
    fontTitle: 'PlayfairDisplay_700Bold',
    fontBody: 'CourierNew',
    paperStyle: 'lined',
    shadowColor: '#000000',
    shadowOpacity: 0.1,
  },
};

interface ThemeContextType {
  theme: Theme;
  setTheme: (themeName: keyof typeof THEMES) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentThemeName, setCurrentThemeName] = useState<keyof typeof THEMES>('pastel');

  useEffect(() => {
    // Load persisted theme preference
    AsyncStorage.getItem('JOBOURNAL_THEME')
      .then((savedTheme) => {
        if (savedTheme && THEMES[savedTheme]) {
          setCurrentThemeName(savedTheme as keyof typeof THEMES);
        }
      })
      .catch((err) => console.log('Error loading theme:', err));
  }, []);

  const setTheme = (themeName: keyof typeof THEMES) => {
    if (THEMES[themeName]) {
      setCurrentThemeName(themeName);
      AsyncStorage.setItem('JOBOURNAL_THEME', String(themeName)).catch((err) =>
        console.log('Error saving theme:', err)
      );
    }
  };

  const theme = THEMES[currentThemeName];

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
