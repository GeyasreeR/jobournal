import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { useData, JournalEntry } from '../../context/DataContext';
import PaperBackground from '../../components/PaperBackground';
import { getFontFamily } from '../../utils/fontHelper';

const MOOD_META = {
  excited: { emoji: '🤩', label: 'Excited', color: '#FFF3C4', text: '#B08500' },
  confident: { emoji: '😎', label: 'Confident', color: '#E1F5FE', text: '#0288D1' },
  hopeful: { emoji: '🥺', label: 'Hopeful', color: '#E8F5E9', text: '#2E7D32' },
  anxious: { emoji: '😰', label: 'Anxious', color: '#ECEFF1', text: '#455A64' },
  disappointed: { emoji: '😞', label: 'Disappointed', color: '#FFEBEE', text: '#C2185B' },
};

export default function JournalScreen() {
  const { theme } = useTheme();
  const { journalEntries, applications } = useData();
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [expandedEntries, setExpandedEntries] = useState<{ [key: string]: boolean }>({});

  const toggleExpand = (id: string) => {
    setExpandedEntries((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filter journal entries by content text or company name
  const filteredEntries = journalEntries.filter((entry) => {
    const matchedJob = applications.find((app) => app.id === entry.jobId);
    const companyMatch = matchedJob?.company.toLowerCase().includes(search.toLowerCase()) || false;
    const contentMatch = entry.content.toLowerCase().includes(search.toLowerCase()) || 
                         (entry.learnings?.toLowerCase().includes(search.toLowerCase()) || false);
    return search === '' || contentMatch || companyMatch;
  });

  const titleFont = getFontFamily(theme.fontTitle);
  const bodyFont = getFontFamily(theme.fontBody);

  return (
    <PaperBackground theme={theme} style={styles.container}>
      
      {/* Header and Search bar */}
      <View style={styles.topSection}>
        <Text style={[styles.screenTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
          Reflections Feed
        </Text>
        
        {/* Search input card */}
        <View style={[styles.searchCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search notes or company reflections..."
            placeholderTextColor={theme.textMuted + '80'}
            style={[styles.searchInput, { color: theme.text, fontFamily: bodyFont }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Text style={[styles.clearBtnText, { color: theme.textMuted }]}>clear</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Reflections Feed List */}
      {filteredEntries.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyContainer}>
          <Text style={{ fontSize: 44, marginBottom: 12 }}>✍️</Text>
          <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: titleFont }]}>
            No reflections yet
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Write about your daily search progress, interview experiences, or emotions by tapping the pencil.
          </Text>
        </ScrollView>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.feedScroll}
          showsVerticalScrollIndicator={false}
        >
          {filteredEntries.map((entry, index) => {
            const mood = MOOD_META[entry.mood] || MOOD_META.hopeful;
            const linkedJob = applications.find((app) => app.id === entry.jobId);
            const isExpanded = !!expandedEntries[entry.id];

            return (
              <View
                key={entry.id}
                style={[
                  styles.entryCard,
                  {
                    backgroundColor: theme.cardBackground,
                    borderColor: theme.border,
                    shadowColor: theme.shadowColor,
                    // Slightly rotate random cards for scrapbooking collage layout
                    transform: [{ rotate: index % 3 === 0 ? '0.6deg' : index % 3 === 1 ? '-0.6deg' : '0deg' }],
                  },
                ]}
              >
                {/* Header Row */}
                <View style={styles.entryHeader}>
                  <View style={styles.dateCol}>
                    <Text style={[styles.dateText, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                      📅 {entry.date}
                    </Text>
                    {linkedJob && (
                      <Pressable 
                        onPress={() => router.push(`/application/${linkedJob.id}`)}
                        style={styles.linkedJobPressable}
                      >
                        <Text style={[styles.linkedJobText, { color: theme.primary, fontFamily: bodyFont }]}>
                          💼 {linkedJob.company} • {linkedJob.role}
                        </Text>
                      </Pressable>
                    )}
                  </View>

                  {/* Mood Badge */}
                  <View style={[styles.moodBadge, { backgroundColor: mood.color }]}>
                    <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                    <Text style={[styles.moodLabel, { color: mood.text, fontFamily: bodyFont }]}>
                      {mood.label}
                    </Text>
                  </View>
                </View>

                {/* Main Content */}
                <Pressable onPress={() => toggleExpand(entry.id)}>
                  <Text
                    style={[styles.entryContent, { color: theme.text, fontFamily: bodyFont }]}
                    numberOfLines={isExpanded ? undefined : 4}
                  >
                    {entry.content}
                  </Text>
                  
                  {/* Read More button */}
                  {entry.content.length > 200 && (
                    <Text style={[styles.readMoreText, { color: theme.primary, fontFamily: bodyFont }]}>
                      {isExpanded ? 'Show less ▴' : 'Read full reflection ▾'}
                    </Text>
                  )}
                </Pressable>

                {/* Learnings & Takeaways Card */}
                {entry.learnings && isExpanded && (
                  <View style={[styles.learningsBox, { backgroundColor: theme.background, borderColor: theme.border }]}>
                    {/* Washi-Tape style marker */}
                    <View style={[styles.learningsTape, { backgroundColor: theme.primaryLight }]} />
                    <Text style={[styles.learningsTitle, { color: theme.text, fontFamily: titleFont }]}>
                      Key Takeaways & Lessons:
                    </Text>
                    <Text style={[styles.learningsContent, { color: theme.textMuted, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                      {entry.learnings}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* Floating Action Button */}
      <Pressable
        onPress={() => router.push('/add-journal')}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.primary,
            shadowColor: theme.primary,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <Text style={styles.fabText}>✍️</Text>
      </Pressable>

    </PaperBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSection: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 64 : 44,
    paddingBottom: 12,
  },
  screenTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  feedScroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 88,
  },
  entryCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 24,
    elevation: 4,
    shadowOffset: { width: 2, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  dateCol: {
    flex: 1,
    marginRight: 10,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
  },
  linkedJobPressable: {
    marginTop: 4,
  },
  linkedJobText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  moodEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  moodLabel: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  entryContent: {
    fontSize: 14,
    lineHeight: 22,
  },
  readMoreText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 6,
  },
  learningsBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  learningsTape: {
    position: 'absolute',
    top: -6,
    left: '30%',
    width: 50,
    height: 10,
    borderRadius: 1,
    transform: [{ rotate: '2deg' }],
  },
  learningsTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  learningsContent: {
    fontSize: 13,
    lineHeight: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    opacity: 0.7,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
  },
  fabText: {
    fontSize: 22,
    color: '#FFF',
    lineHeight: Platform.OS === 'ios' ? 24 : 26,
  },
});
