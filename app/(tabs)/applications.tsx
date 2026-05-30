import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme, Theme } from '../../context/ThemeContext';
import { useData, JobApplication } from '../../context/DataContext';
import { getFontFamily } from '../../utils/fontHelper';

const { width } = Dimensions.get('window');

const FILTER_STAGES = [
  'All',
  'Applied',
  'Have Not Applied',
  'Submitted - Pending Response',
  'Interviewing',
  'Offer Extended',
  'Sent Follow Up Email',
  'Not For Me',
  'Ghosted',
  'Rejected',
  'Rescinded Application (Self) / Decided not a good fit',
  'Job Rec Removed/Deactivated',
  'Re-Applied With Updated Resume',
  'Offer Extended - Did Not Accept',
] as const;

// Helper to get status-specific cozy colors
const getStatusColors = (status: JobApplication['status'], theme: Theme) => {
  switch (status) {
    case 'Have Not Applied':
      return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1', emoji: '📝' };
    case 'Submitted - Pending Response':
      return { bg: '#E0F2FE', text: '#0369A1', border: '#7DD3FC', emoji: '✉️' };
    case 'Interviewing':
      return { bg: '#FEF7E0', text: '#B06000', border: '#FAD2E1', emoji: '💬' };
    case 'Offer Extended':
      return { bg: '#E6F4EA', text: '#137333', border: '#A8DADC', emoji: '🎉' };
    case 'Sent Follow Up Email':
      return { bg: '#FAF5ED', text: '#7C6765', border: '#EBE0D2', emoji: '📨' };
    case 'Not For Me':
      return { bg: '#F3F4F6', text: '#374151', border: '#E5E7EB', emoji: '🛑' };
    case 'Ghosted':
      return { bg: '#FEF3C7', text: '#92400E', border: '#FCD34D', emoji: '👻' };
    case 'Rejected':
      return { bg: '#FCE8E6', text: '#C5221F', border: '#FFC6C4', emoji: '❌' };
    case 'Rescinded Application (Self) / Decided not a good fit':
      return { bg: '#FEF2F2', text: '#991B1B', border: '#FEE2E2', emoji: '🙅' };
    case 'Job Rec Removed/Deactivated':
      return { bg: '#F3E8FF', text: '#6B21A8', border: '#D6B4FC', emoji: '🔌' };
    case 'Re-Applied With Updated Resume':
      return { bg: '#ECFDF5', text: '#065F46', border: '#A7F3D0', emoji: '🔄' };
    case 'Offer Extended - Did Not Accept':
      return { bg: '#FFF1F2', text: '#9F1239', border: '#FFE4E6', emoji: '🤝' };
    default:
      return { bg: theme.primaryLight, text: theme.text, border: theme.border, emoji: '💼' };
  }
};

export default function ApplicationsScreen() {
  const { theme } = useTheme();
  const { applications } = useData();
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<typeof FILTER_STAGES[number]>('All');

  // Filter and search logic
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(search.toLowerCase()) ||
      app.role.toLowerCase().includes(search.toLowerCase());
    
    const matchesFilter = activeFilter === 'All' || app.status === activeFilter;
    
    return matchesSearch && matchesFilter;
  });

  const titleFont = getFontFamily(theme.fontTitle);
  const bodyFont = getFontFamily(theme.fontBody);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* 1. Header & Search Area */}
      <View style={styles.topSection}>
        <Text style={[styles.screenTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
          My Job Hunt
        </Text>
        
        {/* Search Input Card */}
        <View style={[styles.searchCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search company or role..."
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

      {/* 2. Scrollable Filters Row */}
      <View style={styles.filterWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {FILTER_STAGES.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isActive ? theme.primary : theme.cardBackground,
                    borderColor: isActive ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    {
                      color: isActive ? theme.cardBackground : theme.text,
                      fontWeight: isActive ? 'bold' : 'normal',
                      fontFamily: bodyFont,
                    },
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* 3. Scrapbook Timeline Journey */}
      {filteredApps.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyContainer}>
          <Text style={{ fontSize: 44, marginBottom: 12 }}>🍂</Text>
          <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: titleFont }]}>
            No entries found
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Your diary page is empty. Tap the wax seal stamp below to log an application.
          </Text>
        </ScrollView>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.timelineScroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Vertical Timeline Thread Line */}
          <View style={[styles.timelineThread, { backgroundColor: theme.border }]} />

          {filteredApps.map((app, index) => {
            const statusStyle = getStatusColors(app.status, theme);
            return (
              <View key={app.id} style={styles.timelineItem}>
                
                {/* Timeline Connector Node (왁스 인장 모양) */}
                <View
                  style={[
                    styles.timelineNode,
                    {
                      backgroundColor: statusStyle.bg,
                      borderColor: statusStyle.border,
                      shadowColor: theme.shadowColor,
                    },
                  ]}
                >
                  <Text style={styles.nodeEmoji}>{statusStyle.emoji}</Text>
                </View>

                {/* Job Card Block */}
                <Pressable
                  onPress={() => router.push(`/application/${app.id}`)}
                  style={({ pressed }) => [
                    styles.jobCard,
                    {
                      backgroundColor: theme.cardBackground,
                      borderColor: theme.border,
                      shadowColor: theme.shadowColor,
                      opacity: pressed ? 0.92 : 1,
                      // Tilt alternate cards slightly for scrapbook effect
                      transform: [{ rotate: index % 2 === 0 ? '0.5deg' : '-0.5deg' }],
                    },
                  ]}
                >
                  {/* Card Tape Overlay */}
                  <View style={[styles.cardTape, { backgroundColor: theme.primaryLight, opacity: 0.6 }]} />
                  
                  {/* Header Row */}
                  <View style={styles.cardHeader}>
                    <Text
                      style={[
                        styles.companyName,
                        { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') },
                      ]}
                    >
                      {app.company}
                    </Text>
                    
                    {/* Status Badge */}
                    <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
                      <Text style={[styles.statusText, { color: statusStyle.text, fontFamily: bodyFont }]}>
                        {app.status}
                      </Text>
                    </View>
                  </View>

                  {/* Position Role */}
                  <Text style={[styles.roleText, { color: theme.text, fontFamily: bodyFont }]}>
                    {app.role}
                  </Text>

                  {/* Badges Row */}
                  <View style={styles.badgesRow}>
                    <Text style={[styles.badgeTag, { backgroundColor: theme.background, color: theme.textMuted, fontFamily: bodyFont }]}>
                      📍 {app.location}
                    </Text>
                    {app.salary && (
                      <Text style={[styles.badgeTag, { backgroundColor: theme.background, color: theme.textMuted, fontFamily: bodyFont }]}>
                        💰 {app.salary}
                      </Text>
                    )}
                    <Text style={[styles.badgeTag, { backgroundColor: theme.background, color: theme.textMuted, fontFamily: bodyFont }]}>
                      📅 {app.appliedDate}
                    </Text>
                  </View>

                  {/* Notes Snippet */}
                  {app.notes && (
                    <Text
                      style={[
                        styles.notesSnippet,
                        { color: theme.textMuted, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') },
                      ]}
                      numberOfLines={2}
                    >
                      "{app.notes}"
                    </Text>
                  )}

                  {/* Details Link Hint */}
                  <Text style={[styles.detailsHint, { color: theme.primary, fontFamily: bodyFont }]}>
                    Read timeline story ➔
                  </Text>
                </Pressable>

              </View>
            );
          })}
        </ScrollView>
      )}

      {/* 4. Wax Seal Floating Action Button (FAB) */}
      <Pressable
        onPress={() => router.push('/add-application')}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.primary,
            shadowColor: theme.primary,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>

    </View>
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
  filterWrapper: {
    marginBottom: 8,
  },
  filterScroll: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  filterPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    marginRight: 8,
  },
  filterPillText: {
    fontSize: 13,
  },
  timelineScroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 88,
  },
  timelineThread: {
    position: 'absolute',
    left: 40,
    top: 0,
    bottom: 0,
    width: 2.5,
    borderStyle: 'dashed',
    opacity: 0.7,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 28,
  },
  timelineNode: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  nodeEmoji: {
    fontSize: 16,
  },
  jobCard: {
    flex: 1,
    marginLeft: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    elevation: 4,
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardTape: {
    position: 'absolute',
    top: -6,
    left: 20,
    width: 44,
    height: 12,
    transform: [{ rotate: '-5deg' }],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 19,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  roleText: {
    fontSize: 14,
    marginBottom: 10,
    opacity: 0.9,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  badgeTag: {
    fontSize: 11,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginRight: 6,
    marginBottom: 4,
  },
  notesSnippet: {
    fontSize: 13,
    lineHeight: 18,
    fontStyle: 'italic',
    marginBottom: 10,
    opacity: 0.8,
  },
  detailsHint: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'right',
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
    fontSize: 32,
    color: '#FFF',
    lineHeight: Platform.OS === 'ios' ? 36 : 38,
    fontWeight: '300',
  },
});
