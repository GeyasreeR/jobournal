import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { getFontFamily } from '../utils/fontHelper';

const MOOD_OPTIONS = [
  { key: 'excited', emoji: '🤩', label: 'Excited', color: '#FFF3C4', text: '#B08500' },
  { key: 'confident', emoji: '😎', label: 'Confident', color: '#E1F5FE', text: '#0288D1' },
  { key: 'hopeful', emoji: '🥺', label: 'Hopeful', color: '#E8F5E9', text: '#2E7D32' },
  { key: 'anxious', emoji: '😰', label: 'Anxious', color: '#ECEFF1', text: '#455A64' },
  { key: 'disappointed', emoji: '😞', label: 'Disappointed', color: '#FFEBEE', text: '#C2185B' },
] as const;

export default function AddJournalModal() {
  const { theme } = useTheme();
  const { addJournalEntry, applications } = useData();
  const router = useRouter();

  // Form states
  const [content, setContent] = useState('');
  const [learnings, setLearnings] = useState('');
  const [mood, setMood] = useState<typeof MOOD_OPTIONS[number]['key']>('hopeful');
  const [associatedJobId, setAssociatedJobId] = useState<string | undefined>(undefined);

  // Validation states
  const [error, setError] = useState(false);

  // Button animation scale
  const saveBtnScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(saveBtnScale, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(saveBtnScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError(true);
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      await addJournalEntry({
        date: today,
        mood,
        content: content.trim(),
        learnings: learnings.trim() || undefined,
        jobId: associatedJobId,
      });
      router.back();
    } catch (err) {
      console.error('Failed to save journal entry:', err);
    }
  };

  const titleFont = getFontFamily(theme.fontTitle);
  const bodyFont = getFontFamily(theme.fontBody);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header tape & details */}
        <View style={styles.headerContainer}>
          <View style={[styles.washiTape, { backgroundColor: theme.primaryLight }]} />
          <Text style={[styles.headerTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
            Write Reflection ✍️
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Document your feelings, milestones, or lessons
          </Text>
        </View>

        {/* Form Card */}
        <View style={[styles.formCard, { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor }]}>
          
          {/* 1. Mood Picker (Grid) */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              How do you feel today? *
            </Text>
            <View style={styles.moodGrid}>
              {MOOD_OPTIONS.map((opt) => {
                const isSelected = mood === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setMood(opt.key)}
                    style={[
                      styles.moodPill,
                      {
                        backgroundColor: isSelected ? opt.color : theme.background,
                        borderColor: isSelected ? opt.text : theme.border,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                  >
                    <Text style={styles.moodEmoji}>{opt.emoji}</Text>
                    <Text
                      style={[
                        styles.moodLabel,
                        {
                          color: isSelected ? opt.text : theme.textMuted,
                          fontWeight: isSelected ? 'bold' : 'normal',
                          fontFamily: bodyFont,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 2. Job Association (Horizontal Scroll) */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Link to Job Hunt Application?
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.jobSelectScroll}
            >
              {/* Option: None */}
              <Pressable
                onPress={() => setAssociatedJobId(undefined)}
                style={[
                  styles.jobSelectPill,
                  {
                    backgroundColor: associatedJobId === undefined ? theme.primaryLight : theme.background,
                    borderColor: associatedJobId === undefined ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={[styles.jobPillText, { color: theme.text, fontFamily: bodyFont }]}>
                  📓 General Diary Note
                </Text>
              </Pressable>

              {/* Pinned Applications */}
              {applications.map((app) => (
                <Pressable
                  key={app.id}
                  onPress={() => setAssociatedJobId(app.id)}
                  style={[
                    styles.jobSelectPill,
                    {
                      backgroundColor: associatedJobId === app.id ? theme.primaryLight : theme.background,
                      borderColor: associatedJobId === app.id ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.jobPillText, { color: theme.text, fontFamily: bodyFont }]}>
                    💼 {app.company} • {app.role}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* 3. Diary Thoughts Content */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Today's Reflections *
            </Text>
            <TextInput
              value={content}
              onChangeText={(text) => {
                setContent(text);
                if (error) setError(false);
              }}
              placeholder="What went well today? Describe your interviews, DSA achievements, or how you dealt with career stress..."
              placeholderTextColor={theme.textMuted + '80'}
              multiline
              numberOfLines={6}
              style={[
                styles.textInput,
                styles.textArea,
                {
                  color: theme.text,
                  borderColor: error ? '#EF4444' : theme.border,
                  backgroundColor: theme.background,
                  fontFamily: bodyFont,
                },
              ]}
            />
            {error && (
              <Text style={[styles.errorText, { fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                (whoops, reflection contents cannot be blank!)
              </Text>
            )}
          </View>

          {/* 4. Learnings & Takeaways */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Learnings & Lessons (Optional)
            </Text>
            <TextInput
              value={learnings}
              onChangeText={setLearnings}
              placeholder="Key take-aways? E.g., 'Need to review SQL joins', 'Prepare elevator pitch better'..."
              placeholderTextColor={theme.textMuted + '80'}
              multiline
              numberOfLines={3}
              style={[
                styles.textInput,
                styles.smallTextArea,
                {
                  color: theme.text,
                  borderColor: theme.border,
                  backgroundColor: theme.background,
                  fontFamily: bodyFont,
                },
              ]}
            />
          </View>

          {/* Action buttons */}
          <View style={styles.btnRow}>
            {/* Cancel Button */}
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.cancelBtn,
                {
                  borderColor: theme.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={[styles.cancelBtnText, { color: theme.textMuted, fontFamily: bodyFont }]}>
                Discard
              </Text>
            </Pressable>

            {/* Submit Button */}
            <Animated.View style={{ transform: [{ scale: saveBtnScale }] }}>
              <Pressable
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={handleSubmit}
                style={({ pressed }) => [
                  styles.submitBtn,
                  {
                    backgroundColor: theme.primary,
                    shadowColor: theme.primary,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <Text style={[styles.submitBtnText, { color: theme.cardBackground }]}>
                  Save to Diary
                </Text>
              </Pressable>
            </Animated.View>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 48,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  washiTape: {
    width: 90,
    height: 18,
    borderRadius: 2,
    opacity: 0.75,
    marginBottom: -8,
    zIndex: 1,
    transform: [{ rotate: '-2deg' }],
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  formCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 20,
    elevation: 4,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  moodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 6,
    marginBottom: 8,
  },
  moodEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  moodLabel: {
    fontSize: 12,
  },
  jobSelectScroll: {
    paddingVertical: 4,
  },
  jobSelectPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  jobPillText: {
    fontSize: 12,
    fontWeight: '500',
  },
  textInput: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  smallTextArea: {
    height: 70,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 10,
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderRadius: 24,
    marginRight: 12,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  submitBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
