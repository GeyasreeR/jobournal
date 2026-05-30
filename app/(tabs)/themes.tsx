import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { useTheme, THEMES, Theme } from '../../context/ThemeContext';
import PaperBackground from '../../components/PaperBackground';
import { getFontFamily } from '../../utils/fontHelper';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48 - 16) / 2;

export default function ThemesScreen() {
  const { theme, setTheme } = useTheme();

  const titleFont = getFontFamily(theme.fontTitle);
  const bodyFont = getFontFamily(theme.fontBody);

  return (
    <PaperBackground theme={theme} style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.screenTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
            Journal Covers
          </Text>
          <Text style={[styles.screenSubtitle, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Select a cover to customize your career diary's texture, typography, and colors
          </Text>
        </View>

        {/* Grid of Theme Covers */}
        <View style={styles.gridContainer}>
          {Object.values(THEMES).map((t) => {
            const isActive = theme.name === t.name;
            const itemTitleFont = getFontFamily(t.fontTitle);
            const itemBodyFont = getFontFamily(t.fontBody);

            return (
              <Pressable
                key={t.name}
                onPress={() => setTheme(t.name as keyof typeof THEMES)}
                style={[
                  styles.coverCard,
                  {
                    backgroundColor: t.cardBackground,
                    borderColor: isActive ? theme.primary : t.border,
                    borderWidth: isActive ? 2.5 : 1.5,
                    shadowColor: theme.shadowColor,
                    shadowOpacity: isActive ? 0.25 : 0.1,
                  },
                ]}
              >
                {/* Book spine simulation on the left */}
                <View style={[styles.spine, { backgroundColor: t.primaryLight, borderRightColor: t.border }]}>
                  <View style={styles.spineDots}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <View key={i} style={[styles.spineDot, { backgroundColor: t.background, borderColor: t.border }]} />
                    ))}
                  </View>
                </View>

                {/* Content inside the book cover */}
                <View style={styles.coverContent}>
                  {/* Sticker emoji */}
                  <View style={[styles.emojiSticker, { backgroundColor: t.background }]}>
                    <Text style={styles.stickerText}>{t.emoji}</Text>
                  </View>

                  {/* Title of the Cover */}
                  <Text
                    style={[
                      styles.coverTitleText,
                      {
                        color: t.text,
                        fontFamily: itemTitleFont || getFontFamily('PlayfairDisplay_700Bold'),
                      },
                    ]}
                  >
                    {t.displayName}
                  </Text>

                  {/* Active status tape indicator */}
                  {isActive ? (
                    <View style={[styles.activeTape, { backgroundColor: theme.primary }]}>
                      <Text style={[styles.activeTapeText, { color: theme.cardBackground, fontFamily: bodyFont }]}>
                        ACTIVE DIARY
                      </Text>
                    </View>
                  ) : (
                    <Text style={[styles.paperStyleLabel, { color: t.textMuted, fontFamily: itemBodyFont }]}>
                      {t.paperStyle === 'lined' && '📝 ruled pages'}
                      {t.paperStyle === 'grid' && '📐 grid pages'}
                      {t.paperStyle === 'plain' && '⬜ plain pages'}
                    </Text>
                  )}

                  {/* Color Swatch Preview dots */}
                  <View style={styles.colorPaletteRow}>
                    <View style={[styles.colorDot, { backgroundColor: t.primary }]} />
                    <View style={[styles.colorDot, { backgroundColor: t.accent }]} />
                    <View style={[styles.colorDot, { backgroundColor: t.background }]} />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

      </ScrollView>
    </PaperBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 64 : 44,
    paddingBottom: 48,
  },
  header: {
    marginBottom: 28,
  },
  screenTitle: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  screenSubtitle: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  coverCard: {
    width: CARD_WIDTH,
    height: 190,
    borderRadius: 12,
    marginBottom: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    elevation: 4,
    shadowOffset: { width: 2, height: 4 },
    shadowRadius: 4,
  },
  spine: {
    width: 14,
    height: '100%',
    borderRightWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spineDots: {
    height: '80%',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spineDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    borderWidth: 0.5,
  },
  coverContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emojiSticker: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  stickerText: {
    fontSize: 22,
  },
  coverTitleText: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 4,
  },
  activeTape: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 2,
    transform: [{ rotate: '-2deg' }],
  },
  activeTapeText: {
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  paperStyleLabel: {
    fontSize: 10,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  colorPaletteRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 3,
  },
});
