import React, { useRef } from 'react';
import { StyleSheet, Text, View, Pressable, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { getFontFamily } from '../utils/fontHelper';

const { width } = Dimensions.get('window');

export default function LandingScreen() {
  const { theme } = useTheme();
  const { userName } = useData();
  const router = useRouter();

  // Animated value for button press feedback
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleBeginJourney = () => {
    // Navigate to tabs layout home page
    router.replace('/(tabs)');
  };

  // Resolving fonts from theme context
  const titleFont = getFontFamily(theme.fontTitle);
  const bodyFont = getFontFamily(theme.fontBody);

  return (
    <View style={[styles.deskContainer, { backgroundColor: theme.background }]}>
      {/* Aesthetic Notebook Cover representing the Journal */}
      <View
        style={[
          styles.notebookCover,
          {
            backgroundColor: theme.cardBackground,
            borderColor: theme.border,
            shadowColor: theme.shadowColor,
            shadowOpacity: theme.shadowOpacity,
          },
        ]}
      >
        {/* Notebook spine / stitching representation */}
        <View style={[styles.spineBinding, { backgroundColor: theme.primaryLight, borderRightColor: theme.border }]}>
          <View style={styles.spineHolesContainer}>
            {Array.from({ length: 12 }).map((_, idx) => (
              <View key={idx} style={[styles.spineHole, { backgroundColor: theme.background, borderColor: theme.border }]} />
            ))}
          </View>
        </View>

        <View style={styles.notebookContent}>
          {/* Taped Quote Section */}
          <View style={styles.tapeContainer}>
            {/* Washi-style tape */}
            <View style={[styles.washiTape, { backgroundColor: theme.primaryLight, opacity: 0.85 }]} />
            
            {/* Scrap paper note with motivation quote */}
            <View style={[styles.scrapPaper, { backgroundColor: theme.background, borderColor: theme.border }]}>
              <Text style={[styles.flowerEmoji]}>🌿🌸✨</Text>
              <Text style={[styles.quoteText, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                "Every small step is a milestone in your career journey."
              </Text>
            </View>
          </View>

          {/* Book title and branding */}
          <View style={styles.titleSection}>
            <Text style={[styles.journalTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
              Jobournal
            </Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.primary }]} />
            <Text style={[styles.journalSubtitle, { color: theme.textMuted, fontFamily: bodyFont }]}>
              Your personal career journey diary.
            </Text>
          </View>

          {/* Call to action button with spring animation */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Pressable
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              onPress={handleBeginJourney}
              style={({ pressed }) => [
                styles.actionButton,
                {
                  backgroundColor: theme.primary,
                  shadowColor: theme.primary,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <Text style={[styles.actionButtonText, { color: theme.cardBackground }]}>
                Begin your journey
              </Text>
            </Pressable>
          </Animated.View>

          {/* Tiny bottom footnote */}
          <Text style={[styles.footnote, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Welcome back, {userName}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  deskContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notebookCover: {
    width: '100%',
    maxWidth: 420,
    height: '85%',
    maxHeight: 680,
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    overflow: 'hidden',
    // iOS shadow
    shadowOffset: { width: 4, height: 10 },
    shadowRadius: 16,
    // Android shadow
    elevation: 8,
  },
  spineBinding: {
    width: 32,
    height: '100%',
    borderRightWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spineHolesContainer: {
    height: '90%',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spineHole: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
  },
  notebookContent: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tapeContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
  washiTape: {
    width: 110,
    height: 24,
    zIndex: 2,
    transform: [{ rotate: '-4deg' }],
    borderRadius: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  scrapPaper: {
    width: '95%',
    marginTop: -10,
    padding: 18,
    borderRadius: 8,
    borderWidth: 1.5,
    transform: [{ rotate: '-1.5deg' }],
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  flowerEmoji: {
    fontSize: 16,
    marginBottom: 6,
  },
  quoteText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  titleSection: {
    alignItems: 'center',
    marginVertical: 40,
  },
  journalTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
  },
  dividerLine: {
    width: 60,
    height: 3,
    borderRadius: 1.5,
    marginVertical: 14,
  },
  journalSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    fontStyle: 'italic',
  },
  actionButton: {
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 30,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  footnote: {
    fontSize: 12,
    marginTop: 20,
    opacity: 0.8,
  },
});
