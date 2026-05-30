import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Theme } from '../context/ThemeContext';

interface PaperBackgroundProps {
  theme: Theme;
  children: React.ReactNode;
  style?: any;
}

export default function PaperBackground({ theme, children, style }: PaperBackgroundProps) {
  const isLined = theme.paperStyle === 'lined';
  const isGrid = theme.paperStyle === 'grid';

  return (
    <View style={[styles.container, { backgroundColor: theme.background }, style]}>
      {/* Horizontal ruled notebook lines */}
      {isLined && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {Array.from({ length: 50 }).map((_, idx) => (
            <View
              key={`line-${idx}`}
              style={[
                styles.ruledLine,
                {
                  backgroundColor: theme.border,
                  marginTop: 28, // Ruled height spacing
                },
              ]}
            />
          ))}
        </View>
      )}

      {/* Grid ruled notebook lines */}
      {isGrid && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {/* Vertical grid lines */}
          <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
            {Array.from({ length: 20 }).map((_, idx) => (
              <View
                key={`grid-v-${idx}`}
                style={[
                  styles.gridLineVertical,
                  {
                    backgroundColor: theme.border,
                    marginLeft: 28,
                  },
                ]}
              />
            ))}
          </View>
          {/* Horizontal grid lines */}
          <View style={StyleSheet.absoluteFill}>
            {Array.from({ length: 50 }).map((_, idx) => (
              <View
                key={`grid-h-${idx}`}
                style={[
                  styles.ruledLine,
                  {
                    backgroundColor: theme.border,
                    marginTop: 28,
                  },
                ]}
              />
            ))}
          </View>
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  ruledLine: {
    height: 1,
    width: '100%',
    opacity: 0.55,
  },
  gridLineVertical: {
    width: 1,
    height: '100%',
    opacity: 0.35,
  },
});
