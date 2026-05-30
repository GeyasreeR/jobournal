import { Platform } from 'react-native';

/**
 * Maps the theme font names to loaded custom fonts or platform-specific fallbacks.
 * Custom fonts are pre-loaded in app/_layout.tsx using expo-font.
 */
export const getFontFamily = (fontName: string): string | undefined => {
  if (!fontName || fontName === 'System') {
    // Return undefined to let React Native use the native system font
    return undefined;
  }
  if (fontName === 'CourierNew') {
    return Platform.select({
      ios: 'Courier',
      android: 'monospace',
      default: 'Courier New',
    });
  }
  return fontName;
};
