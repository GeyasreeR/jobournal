import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Dimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme, THEMES, Theme } from '../../context/ThemeContext';
import { useData } from '../../context/DataContext';
import { getFontFamily } from '../../utils/fontHelper';

const { width } = Dimensions.get('window');

const MOTIVATIONS = [
  "Take a deep breath. You are more than a resume.",
  "Rejection is just redirection to a better-aligned role.",
  "Every application sent is a seed planted for your future.",
  "Be proud of the courage it takes to put yourself out there.",
  "Your value is not defined by an ATS screening score.",
  "Small progress daily leads to big changes eventually.",
];

export default function DashboardScreen() {
  const { theme, setTheme } = useTheme();
  const { userName, setUserName, applications, goals, journalEntries, toggleGoal } = useData();
  const router = useRouter();

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);
  const [greeting, setGreeting] = useState('Hello');
  const [quote, setQuote] = useState(MOTIVATIONS[0]);

  // Determine greeting based on time of day
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    // Pick a random motivation quote
    const randomIdx = Math.floor(Math.random() * MOTIVATIONS.length);
    setQuote(MOTIVATIONS[randomIdx]);
  }, []);

  // Update tempName when userName changes in context
  useEffect(() => {
    setTempName(userName);
  }, [userName]);

  const saveName = () => {
    if (tempName.trim()) {
      setUserName(tempName.trim());
    }
    setIsEditingName(false);
  };

  // Stats calculation
  const totalApps = applications.length;
  const activeInterviews = applications.filter((app) => app.status === 'Interviewing').length;
  const completedGoals = goals.filter((g) => g.completed).length;
  const totalGoals = goals.length;

  const titleFont = getFontFamily(theme.fontTitle);
  const bodyFont = getFontFamily(theme.fontBody);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Header Greeting Section */}
      <View style={styles.headerRow}>
        <View style={styles.header}>
          <Text style={[styles.greetingLabel, { color: theme.textMuted, fontFamily: bodyFont }]}>
            {greeting},
          </Text>
          
          {isEditingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                value={tempName}
                onChangeText={setTempName}
                onBlur={saveName}
                onSubmitEditing={saveName}
                style={[
                  styles.nameInput,
                  {
                    color: theme.text,
                    borderBottomColor: theme.primary,
                    fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold'),
                  },
                ]}
                autoFocus
                maxLength={15}
              />
              <Pressable onPress={saveName} style={[styles.saveBtn, { backgroundColor: theme.primaryLight }]}>
                <Text style={{ fontSize: 14, color: theme.text }}>Check</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => setIsEditingName(true)} style={styles.namePressable}>
              <Text
                style={[
                  styles.userNameText,
                  { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') },
                ]}
              >
                {userName} ✨
              </Text>
              <Text style={[styles.editHint, { color: theme.textMuted, fontFamily: bodyFont }]}>
                (tap to edit name)
              </Text>
            </Pressable>
          )}
        </View>
        <Pressable onPress={() => router.push('/settings')} style={styles.settingsBtn}>
          <Text style={{ fontSize: 26 }}>👤</Text>
        </Pressable>
      </View>

      {/* 2. Cozy Stats Row */}
      <View style={styles.statsContainer}>
        {/* Total Apps Card */}
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor },
          ]}
        >
          <View style={[styles.statTape, { backgroundColor: theme.primaryLight }]} />
          <Text style={[styles.statValue, { color: theme.primary, fontFamily: titleFont }]}>{totalApps}</Text>
          <Text style={[styles.statLabel, { color: theme.text, fontFamily: bodyFont }]}>My Hunts</Text>
        </View>

        {/* Interviews Card */}
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor },
          ]}
        >
          <View style={[styles.statTape, { backgroundColor: '#CBD5E1' }]} />
          <Text style={[styles.statValue, { color: theme.text, fontFamily: titleFont }]}>{activeInterviews}</Text>
          <Text style={[styles.statLabel, { color: theme.text, fontFamily: bodyFont }]}>Interviews</Text>
        </View>

        {/* Goals progress Card */}
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor },
          ]}
        >
          <View style={[styles.statTape, { backgroundColor: theme.primaryLight }]} />
          <Text style={[styles.statValue, { color: theme.accent === '#CBD5E1' ? theme.text : theme.accent, fontFamily: titleFont }]}>
            {completedGoals}/{totalGoals}
          </Text>
          <Text style={[styles.statLabel, { color: theme.text, fontFamily: bodyFont }]}>Objectives</Text>
        </View>
      </View>

      {/* 3. Daily Motivation Sticky Note */}
      <View style={[styles.quoteCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
        <View style={styles.pinHeader}>
          <View style={[styles.pinPoint, { backgroundColor: theme.primary }]} />
        </View>
        <Text style={[styles.quoteContent, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
          "{quote}"
        </Text>
      </View>


      {/* 5. Quick Actions Row */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
          Quick Entry
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => router.push('/add-application')}
          style={({ pressed }) => [
            styles.actionBtnCard,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.border,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <View style={[styles.actionIconHolder, { backgroundColor: theme.primaryLight }]}>
            <Text style={{ fontSize: 24 }}>💼</Text>
          </View>
          <Text style={[styles.actionBtnLabel, { color: theme.text, fontFamily: titleFont }]}>Log Application</Text>
          <Text style={[styles.actionBtnDesc, { color: theme.textMuted, fontFamily: bodyFont }]}>Track a new job hunt</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/add-journal')}
          style={({ pressed }) => [
            styles.actionBtnCard,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.border,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <View style={[styles.actionIconHolder, { backgroundColor: theme.primaryLight }]}>
            <Text style={{ fontSize: 24 }}>✍️</Text>
          </View>
          <Text style={[styles.actionBtnLabel, { color: theme.text, fontFamily: titleFont }]}>Write Reflection</Text>
          <Text style={[styles.actionBtnDesc, { color: theme.textMuted, fontFamily: bodyFont }]}>Log mood & thoughts</Text>
        </Pressable>
      </View>

      {/* 6. Objectives Snippet Section */}
      <View style={styles.objectivesSection}>
        <View style={styles.objectivesHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
            Objectives Checklist
          </Text>
          <Pressable onPress={() => router.push('/(tabs)/goals')}>
            <Text style={[styles.viewAllLink, { color: theme.primary, fontFamily: bodyFont }]}>
              View All 🎯
            </Text>
          </Pressable>
        </View>

        {totalGoals === 0 ? (
          <Pressable
            onPress={() => router.push('/(tabs)/goals')}
            style={[
              styles.emptyCard,
              { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor },
            ]}
          >
            <Text style={[styles.emptyText, { color: theme.textMuted, fontFamily: bodyFont }]}>
              No active objectives. Tap here to set one! 🌟
            </Text>
          </Pressable>
        ) : (
          <View style={[styles.objectivesCard, { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor }]}>
            <View style={styles.progressBarHeader}>
              <Text style={[styles.progressText, { color: theme.textMuted, fontFamily: bodyFont }]}>
                {completedGoals} of {totalGoals} completed
              </Text>
              <Text style={[styles.percentText, { color: theme.primary, fontFamily: bodyFont, fontWeight: 'bold' }]}>
                {totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0}%
              </Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: theme.border + '50' }]}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0}%`,
                    backgroundColor: theme.primary,
                  },
                ]}
              />
            </View>

            <View style={styles.dashboardGoalsList}>
              {goals.slice(0, 3).map((goal) => (
                <View key={goal.id} style={styles.dashboardGoalItem}>
                  <Pressable
                    onPress={() => toggleGoal(goal.id)}
                    style={[
                      styles.checkbox,
                      {
                        borderColor: theme.primary,
                        backgroundColor: goal.completed ? theme.primary : 'transparent',
                      },
                    ]}
                  >
                    {goal.completed && <Text style={styles.checkMark}>✓</Text>}
                  </Pressable>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.goalText,
                      {
                        color: goal.completed ? theme.textMuted : theme.text,
                        textDecorationLine: goal.completed ? 'line-through' : 'none',
                        fontFamily: getFontFamily('ArchitectsDaughter_400Regular'),
                      },
                    ]}
                  >
                    {goal.text}
                  </Text>
                </View>
              ))}
              {totalGoals > 3 && (
                <Pressable onPress={() => router.push('/(tabs)/goals')} style={styles.moreGoalsLink}>
                  <Text style={[styles.moreGoalsText, { color: theme.textMuted, fontFamily: bodyFont }]}>
                    + {totalGoals - 3} more objective{totalGoals - 3 > 1 ? 's' : ''}...
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 64 : 40,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  header: {
    flex: 1,
  },
  settingsBtn: {
    padding: 6,
  },
  greetingLabel: {
    fontSize: 16,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  namePressable: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  userNameText: {
    fontSize: 34,
    fontWeight: 'bold',
  },
  editHint: {
    fontSize: 11,
    marginLeft: 8,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  nameInput: {
    fontSize: 28,
    fontWeight: 'bold',
    borderBottomWidth: 2,
    width: 200,
    paddingVertical: 2,
  },
  saveBtn: {
    marginLeft: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    width: (width - 48 - 24) / 3,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  statTape: {
    position: 'absolute',
    top: -8,
    width: 36,
    height: 12,
    borderRadius: 2,
    transform: [{ rotate: '-3deg' }],
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.8,
  },
  quoteCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 20,
    alignItems: 'center',
    marginBottom: 32,
    transform: [{ rotate: '-0.5deg' }],
  },
  pinHeader: {
    position: 'absolute',
    top: -8,
    alignSelf: 'center',
  },
  pinPoint: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  quoteContent: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    fontStyle: 'italic',
  },
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  carouselContainer: {
    paddingLeft: 2,
    paddingRight: 24,
    paddingBottom: 8,
    marginBottom: 24,
  },
  themeCard: {
    width: 130,
    height: 120,
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 12,
    marginRight: 12,
    justifyContent: 'space-between',
    elevation: 3,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  themeEmoji: {
    fontSize: 26,
  },
  themeName: {
    fontSize: 12,
    fontWeight: '600',
  },
  paletteRow: {
    flexDirection: 'row',
  },
  paletteDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  actionBtnCard: {
    width: (width - 48 - 12) / 2,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    alignItems: 'flex-start',
  },
  actionIconHolder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionBtnLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  actionBtnDesc: {
    fontSize: 11,
    opacity: 0.8,
  },
  objectivesSection: {
    marginBottom: 10,
  },
  objectivesHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewAllLink: {
    fontSize: 14,
    fontWeight: '600',
  },
  objectivesCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    elevation: 3,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  progressBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  progressText: {
    fontSize: 12,
  },
  percentText: {
    fontSize: 13,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  dashboardGoalsList: {
    marginTop: 4,
  },
  dashboardGoalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkMark: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
    lineHeight: 14,
  },
  goalText: {
    fontSize: 14,
    flex: 1,
  },
  moreGoalsLink: {
    paddingTop: 4,
    alignItems: 'center',
  },
  moreGoalsText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
