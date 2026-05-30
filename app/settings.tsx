import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { getFontFamily } from '../utils/fontHelper';

export default function SettingsScreen() {
  const { theme } = useTheme();
  const { userName, setUserName, clearAllData } = useData();
  const router = useRouter();

  const [tempName, setTempName] = useState(userName);

  const handleSaveName = () => {
    if (tempName.trim()) {
      setUserName(tempName.trim());
    }
  };

  const handleReset = () => {
    const performReset = async () => {
      try {
        await clearAllData();
        // Redirect back to landing/splash screen
        router.replace('/');
      } catch (err) {
        console.error(err);
      }
    };

    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to completely reset your diary? This will permanently erase all job applications, daily reflections, and career objectives.')) {
        performReset();
      }
    } else {
      Alert.alert(
        'Reset Diary',
        'Are you sure you want to completely reset your diary? This will permanently erase all job applications, daily reflections, and career objectives.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Reset Everything', style: 'destructive', onPress: performReset },
        ]
      );
    }
  };

  const titleFont = getFontFamily(theme.fontTitle);
  const bodyFont = getFontFamily(theme.fontBody);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
          Profile & Settings
        </Text>
      </View>

      <ScrollViewContainer style={styles.scroll}>
        {/* Profile Card */}
        <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <View style={[styles.cardTape, { backgroundColor: theme.primaryLight }]} />
          
          <Text style={[styles.cardTitle, { color: theme.text, fontFamily: titleFont }]}>
            Journal Owner
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.textMuted, fontFamily: bodyFont }]}>OWNER NAME</Text>
            <TextInput
              value={tempName}
              onChangeText={setTempName}
              onBlur={handleSaveName}
              onSubmitEditing={handleSaveName}
              style={[
                styles.textInput,
                {
                  color: theme.text,
                  borderColor: theme.border,
                  backgroundColor: theme.background,
                  fontFamily: bodyFont,
                },
              ]}
              maxLength={15}
            />
            <Text style={[styles.hintText, { color: theme.textMuted, fontFamily: bodyFont }]}>
              Changes will propagate across your dashboard welcome headers
            </Text>
          </View>
        </View>

        {/* Database Control Card */}
        <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text, fontFamily: titleFont }]}>
            System Diagnostics
          </Text>
          <Text style={[styles.cardDesc, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Reset your database if you want to wipe sample mock data and start a new diary.
          </Text>
          
          <Pressable
            onPress={handleReset}
            style={({ pressed }) => [
              styles.resetBtn,
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={[styles.resetBtnText, { fontFamily: bodyFont }]}>
              🚨 Reset Diary Database
            </Text>
          </Pressable>
        </View>

        {/* About Card */}
        <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text, fontFamily: titleFont }]}>
            Be Proud of Yourself 🌸
          </Text>
          <Text style={[styles.aboutText, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
            "Job searching is a marathon, not a sprint. Remember to be kind to yourself. You are making progress every single day."
          </Text>
        </View>

        {/* Go back CTA */}
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backBtn,
            {
              backgroundColor: theme.primary,
              shadowColor: theme.primary,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text style={[styles.backBtnText, { color: theme.cardBackground, fontFamily: bodyFont }]}>
            Return to Dashboard
          </Text>
        </Pressable>
      </ScrollViewContainer>
    </View>
  );
}

// Simple fallback scroll container in case ScrollView was not imported correctly
const ScrollViewContainer = ({ children, style }: any) => {
  return (
    <ScrollView style={style} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 44,
    paddingBottom: 12,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 20,
    elevation: 3,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardTape: {
    position: 'absolute',
    top: -6,
    left: '38%',
    width: 60,
    height: 10,
    transform: [{ rotate: '1deg' }],
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  inputGroup: {
    marginTop: 4,
  },
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  hintText: {
    fontSize: 11,
    marginTop: 6,
    fontStyle: 'italic',
    opacity: 0.8,
  },
  resetBtn: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
    borderRadius: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },
  resetBtnText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: 'bold',
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  backBtn: {
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
