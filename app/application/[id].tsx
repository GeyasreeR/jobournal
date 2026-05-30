import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Animated,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme, Theme } from '../../context/ThemeContext';
import { useData, JobApplication } from '../../context/DataContext';
import PaperBackground from '../../components/PaperBackground';
import { getFontFamily } from '../../utils/fontHelper';

const STATUS_OPTS: Array<JobApplication['status']> = [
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
];

const getStatusBadgeStyle = (status: JobApplication['status'], theme: Theme) => {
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

export default function ApplicationDetailScreen() {
  const { theme } = useTheme();
  const { applications, updateApplicationStatus, addMilestone, deleteApplication, journalEntries } = useData();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // Fetch target application
  const app = applications.find((a) => a.id === id);

  // Milestone Form states
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDesc, setMilestoneDesc] = useState('');
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);
  const [error, setError] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [jdExpanded, setJdExpanded] = useState(false);

  // Animations
  const addBtnScale = useRef(new Animated.Value(1)).current;

  if (!app) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.background }]}>
        <Text style={{ fontSize: 44, marginBottom: 12 }}>🍂</Text>
        <Text style={[styles.notFoundText, { color: theme.text, fontFamily: getFontFamily(theme.fontTitle) }]}>
          Application not found
        </Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: theme.primary }]}>
          <Text style={{ color: theme.cardBackground, fontWeight: 'bold' }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  // Handle status update
  const handleStatusChange = async (newStatus: JobApplication['status']) => {
    if (newStatus === app.status) return;

    // Trigger confirmation or proceed immediately
    try {
      await updateApplicationStatus(
        app.id,
        newStatus,
        `Stage advanced to ${newStatus}. Keep going!`
      );
    } catch (err) {
      console.error(err);
    }
  };

  // Add Manual Milestone
  const handleAddMilestone = async () => {
    if (!milestoneTitle.trim()) {
      setError(true);
      return;
    }

    try {
      await addMilestone(app.id, milestoneTitle.trim(), milestoneDesc.trim());
      setMilestoneTitle('');
      setMilestoneDesc('');
      setShowMilestoneForm(false);
      setError(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Job Application
  const handleDeleteApp = () => {
    const performDelete = async () => {
      try {
        await deleteApplication(app.id);
        router.back();
      } catch (err) {
        console.error(err);
      }
    };

    if (Platform.OS === 'web') {
      if (confirm(`Are you sure you want to discard your ${app.company} application log?`)) {
        performDelete();
      }
    } else {
      Alert.alert(
        'Discard Job Hunt',
        `Are you sure you want to remove ${app.company} and all its linked timeline pages from your diary?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: performDelete },
        ]
      );
    }
  };

  // Filter linked journal entries
  const linkedReflections = journalEntries.filter((j) => j.jobId === app.id);

  const titleFont = getFontFamily(theme.fontTitle);
  const bodyFont = getFontFamily(theme.fontBody);
  const statusStyle = getStatusBadgeStyle(app.status, theme);

  return (
    <PaperBackground theme={theme} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Action Row */}
        <View style={styles.navRow}>
          <Pressable onPress={() => router.back()} style={styles.backArrow}>
            <Text style={{ fontSize: 24, color: theme.text }}>⬅️</Text>
          </Pressable>
          <Text style={[styles.navTitle, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Diary details
          </Text>
        </View>

        {/* 1. Job Card Details Card */}
        <View style={[styles.detailsCard, { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor }]}>
          <View style={[styles.cardTape, { backgroundColor: theme.primaryLight }]} />
          
          <Text style={[styles.companyNameText, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
            {app.company}
          </Text>
          <Text style={[styles.roleText, { color: theme.text, fontFamily: bodyFont }]}>
            {app.role}
          </Text>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Core Info Tags */}
          <View style={styles.infoGrid}>
            <View style={styles.infoCol}>
              <Text style={[styles.infoLabel, { color: theme.textMuted, fontFamily: bodyFont }]}>STATUS</Text>
              <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
                <Text style={[styles.statusText, { color: statusStyle.text, fontFamily: bodyFont }]}>
                  {app.status}
                </Text>
              </View>
            </View>

            <View style={styles.infoCol}>
              <Text style={[styles.infoLabel, { color: theme.textMuted, fontFamily: bodyFont }]}>LOCATION</Text>
              <Text style={[styles.infoValue, { color: theme.text, fontFamily: bodyFont }]}>
                📍 {app.location}
              </Text>
            </View>
          </View>

          <View style={styles.infoGrid}>
            {app.salary && (
              <View style={styles.infoCol}>
                <Text style={[styles.infoLabel, { color: theme.textMuted, fontFamily: bodyFont }]}>SALARY</Text>
                <Text style={[styles.infoValue, { color: theme.text, fontFamily: bodyFont }]}>
                  💰 {app.salary}
                </Text>
              </View>
            )}

            {app.source && (
              <View style={styles.infoCol}>
                <Text style={[styles.infoLabel, { color: theme.textMuted, fontFamily: bodyFont }]}>SOURCE</Text>
                <Text style={[styles.infoValue, { color: theme.text, fontFamily: bodyFont }]}>
                  🔗 {app.source}
                </Text>
              </View>
            )}
          </View>

          {app.notes && (
            <View style={styles.notesSection}>
              <Text style={[styles.infoLabel, { color: theme.textMuted, fontFamily: bodyFont }]}>FIRST IMPRESSIONS</Text>
              <Text style={[styles.notesText, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                "{app.notes}"
              </Text>
            </View>
          )}
        </View>

        {/* 1.5. Job Description Card */}
        {app.jd ? (
          <View style={[styles.jdCard, { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor }]}>
            <View style={[styles.jdCardTape, { backgroundColor: theme.primaryLight }]} />
            <Pressable onPress={() => setJdExpanded(!jdExpanded)} style={styles.jdHeader}>
              <Text style={[styles.sectionTitleSmall, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
                📋 Job Description
              </Text>
              <Text style={{ fontSize: 13, color: theme.primary, fontFamily: bodyFont, fontWeight: 'bold' }}>
                {jdExpanded ? 'Collapse ▲' : 'Expand ▼'}
              </Text>
            </Pressable>
            {jdExpanded && (
              <View style={styles.jdContent}>
                <Text style={[styles.jdText, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                  {app.jd}
                </Text>
              </View>
            )}
          </View>
        ) : null}

        {/* 2. Interactive Status Dropdown */}
        <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
          Update Progress Stage
        </Text>
        <View style={[styles.dropdownGroup, { zIndex: dropdownOpen ? 100 : 1 }]}>
          <Pressable
            onPress={() => setDropdownOpen(!dropdownOpen)}
            style={[
              styles.dropdownSelector,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.dropdownSelectorText, { color: theme.text, fontFamily: bodyFont }]}>
              {statusStyle.emoji} {app.status}
            </Text>
            <Text style={{ fontSize: 12, color: theme.textMuted }}>
              {dropdownOpen ? '▲' : '▼'}
            </Text>
          </Pressable>

          {dropdownOpen && (
            <View style={[styles.dropdownContainer, { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor }]}>
              <ScrollView style={styles.dropdownScrollView} nestedScrollEnabled={true}>
                {STATUS_OPTS.map((opt) => {
                  const isSelected = app.status === opt;
                  const currentBadge = getStatusBadgeStyle(opt, theme);
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => {
                        handleStatusChange(opt);
                        setDropdownOpen(false);
                      }}
                      style={({ pressed }) => [
                        styles.dropdownItem,
                        {
                          backgroundColor: isSelected ? theme.primaryLight : pressed ? theme.background : 'transparent',
                          borderBottomColor: theme.border + '30',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          {
                            color: theme.text,
                            fontWeight: isSelected ? 'bold' : 'normal',
                            fontFamily: bodyFont,
                          },
                        ]}
                      >
                        {currentBadge.emoji} {opt}
                      </Text>
                      {isSelected && <Text style={{ color: theme.primary, fontWeight: 'bold' }}>✓</Text>}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>

        {/* 3. Milestones Timeline Tree */}
        <View style={styles.timelineSectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
            Hunt Timeline
          </Text>
          <Pressable
            onPress={() => setShowMilestoneForm(!showMilestoneForm)}
            style={[styles.addMilestoneToggle, { backgroundColor: theme.primaryLight }]}
          >
            <Text style={[styles.addMilestoneToggleText, { color: theme.text, fontFamily: bodyFont }]}>
              {showMilestoneForm ? 'Hide Form' : '+ Add Log'}
            </Text>
          </Pressable>
        </View>

        {/* Collapsible Milestone Input form */}
        {showMilestoneForm && (
          <View style={[styles.milestoneFormCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
            <Text style={[styles.milestoneFormTitle, { color: theme.text, fontFamily: titleFont }]}>
              Log Progress Milestone
            </Text>
            
            <View style={styles.formGroup}>
              <Text style={[styles.formLabel, { color: theme.text, fontFamily: bodyFont }]}>Milestone Title *</Text>
              <TextInput
                value={milestoneTitle}
                onChangeText={(t) => {
                  setMilestoneTitle(t);
                  if (error) setError(false);
                }}
                placeholder="e.g. HR Call Scheduled, Completed Coding Test"
                placeholderTextColor={theme.textMuted + '80'}
                style={[styles.formInput, { color: theme.text, borderColor: error ? '#EF4444' : theme.border, backgroundColor: theme.background, fontFamily: bodyFont }]}
              />
              {error && (
                <Text style={styles.errorText}>(title is required!)</Text>
              )}
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.formLabel, { color: theme.text, fontFamily: bodyFont }]}>Summary / Notes (Optional)</Text>
              <TextInput
                value={milestoneDesc}
                onChangeText={setMilestoneDesc}
                placeholder="e.g. Discussed salary range. Tech round scheduled for next Thursday."
                placeholderTextColor={theme.textMuted + '80'}
                multiline
                numberOfLines={3}
                style={[styles.formInput, styles.formTextArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background, fontFamily: bodyFont }]}
              />
            </View>

            <Pressable
              onPress={handleAddMilestone}
              style={[styles.saveMilestoneBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: theme.cardBackground, fontWeight: 'bold', fontFamily: bodyFont }}>
                Save Log
              </Text>
            </Pressable>
          </View>
        )}

        {/* Milestones Vertical list */}
        <View style={styles.timelineList}>
          {/* Vertical dashed timeline connector */}
          <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />

          {app.milestones.map((milestone, idx) => {
            const milestoneBadge = getStatusBadgeStyle(milestone.status as JobApplication['status'], theme);
            return (
              <View key={milestone.id} style={styles.timelineRow}>
                
                {/* Node dot */}
                <View style={[styles.timelineDot, { backgroundColor: milestoneBadge.bg, borderColor: milestoneBadge.border }]}>
                  <Text style={{ fontSize: 12 }}>{milestoneBadge.emoji}</Text>
                </View>

                {/* Content Block */}
                <View style={[styles.timelineCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
                  <Text style={[styles.milestoneDateText, { color: theme.textMuted, fontFamily: bodyFont }]}>
                    📅 {milestone.date}
                  </Text>
                  <Text style={[styles.milestoneTitleText, { color: theme.text, fontFamily: titleFont }]}>
                    {milestone.title}
                  </Text>
                  {milestone.description && (
                    <Text style={[styles.milestoneDescText, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                      {milestone.description}
                    </Text>
                  )}
                </View>

              </View>
            );
          })}
        </View>

        {/* 4. Linked reflections/journals */}
        {linkedReflections.length > 0 && (
          <View style={styles.reflectionsSection}>
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
              Connected Reflections
            </Text>

            {linkedReflections.map((ref) => (
              <View
                key={ref.id}
                style={[
                  styles.reflectionCard,
                  { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor },
                ]}
              >
                <View style={styles.reflectionCardHeader}>
                  <Text style={[styles.reflectionDate, { color: theme.textMuted, fontFamily: bodyFont }]}>
                    📅 {ref.date}
                  </Text>
                  <Text style={{ fontSize: 16 }}>
                    {ref.mood === 'excited' && '🤩'}
                    {ref.mood === 'anxious' && '😰'}
                    {ref.mood === 'hopeful' && '🥺'}
                    {ref.mood === 'confident' && '😎'}
                    {ref.mood === 'disappointed' && '😞'}
                  </Text>
                </View>
                <Text style={[styles.reflectionContent, { color: theme.text, fontFamily: bodyFont }]}>
                  {ref.content}
                </Text>
                {ref.learnings && (
                  <View style={[styles.reflectionLearnings, { borderLeftColor: theme.primary }]}>
                    <Text style={[styles.learningsLabel, { color: theme.text, fontFamily: titleFont }]}>Lessons learned:</Text>
                    <Text style={[styles.learningsText, { color: theme.textMuted, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                      {ref.learnings}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* 5. Archive Application Form */}
        <Pressable
          onPress={handleDeleteApp}
          style={({ pressed }) => [
            styles.deleteBtn,
            {
              borderColor: theme.border,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <Text style={[styles.deleteBtnText, { color: '#EF4444', fontFamily: bodyFont }]}>
            🗑️ Discard Job Hunt
          </Text>
        </Pressable>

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
    paddingTop: Platform.OS === 'ios' ? 60 : 44,
    paddingBottom: 48,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notFoundText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  backBtn: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backArrow: {
    padding: 4,
    marginRight: 12,
  },
  navTitle: {
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  detailsCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 20,
    marginBottom: 28,
    elevation: 4,
    shadowOffset: { width: 2, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  cardTape: {
    position: 'absolute',
    top: -6,
    left: '35%',
    width: 80,
    height: 12,
    transform: [{ rotate: '-1.5deg' }],
  },
  companyNameText: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  roleText: {
    fontSize: 16,
    opacity: 0.9,
  },
  divider: {
    height: 1.5,
    width: '100%',
    marginVertical: 16,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  infoCol: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 4,
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  notesSection: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#0000000d',
  },
  notesText: {
    fontSize: 13,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  dropdownGroup: {
    marginBottom: 32,
  },
  dropdownSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    height: 48,
    marginTop: 4,
  },
  dropdownSelectorText: {
    fontSize: 14,
  },
  dropdownContainer: {
    position: 'absolute',
    top: 54,
    left: 0,
    right: 0,
    borderRadius: 10,
    borderWidth: 1.5,
    maxHeight: 240,
    zIndex: 100,
    elevation: 5,
    overflow: 'hidden',
  },
  dropdownScrollView: {
    maxHeight: 240,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  dropdownItemText: {
    fontSize: 13,
    flex: 1,
  },
  timelineSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  addMilestoneToggle: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addMilestoneToggleText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  milestoneFormCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 20,
  },
  milestoneFormTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  formGroup: {
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  formInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  formTextArea: {
    height: 60,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 11,
    color: '#EF4444',
    marginTop: 2,
  },
  saveMilestoneBtn: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginTop: 6,
  },
  timelineList: {
    paddingLeft: 10,
    marginBottom: 36,
  },
  timelineLine: {
    position: 'absolute',
    left: 20,
    top: 0,
    bottom: 0,
    width: 2,
    borderStyle: 'dashed',
    opacity: 0.6,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 18,
    alignItems: 'flex-start',
  },
  timelineDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    marginTop: 6,
  },
  timelineCard: {
    flex: 1,
    marginLeft: 16,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  milestoneDateText: {
    fontSize: 11,
  },
  milestoneTitleText: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 2,
  },
  milestoneDescText: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
    opacity: 0.9,
  },
  reflectionsSection: {
    marginBottom: 36,
  },
  reflectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  reflectionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  reflectionDate: {
    fontSize: 12,
  },
  reflectionContent: {
    fontSize: 13,
    lineHeight: 18,
  },
  reflectionLearnings: {
    marginTop: 8,
    paddingLeft: 10,
    borderLeftWidth: 2,
  },
  learningsLabel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  learningsText: {
    fontSize: 12,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  deleteBtn: {
    borderWidth: 1.5,
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  jdCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 20,
    marginBottom: 28,
    elevation: 4,
    shadowOffset: { width: 2, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  jdCardTape: {
    position: 'absolute',
    top: -6,
    left: '10%',
    width: 60,
    height: 12,
    transform: [{ rotate: '2deg' }],
  },
  jdHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleSmall: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 0,
  },
  jdContent: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#0000000d',
  },
  jdText: {
    fontSize: 13,
    lineHeight: 19,
  },
});
