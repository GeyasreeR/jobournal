import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Platform,
  Dimensions,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useTheme, Theme } from '../../context/ThemeContext';
import { useData } from '../../context/DataContext';
import PaperBackground from '../../components/PaperBackground';
import { getFontFamily } from '../../utils/fontHelper';

const { width } = Dimensions.get('window');

const MOOD_EMOJIS = {
  excited: '🤩',
  confident: '😎',
  hopeful: '🥺',
  anxious: '😰',
  disappointed: '😞',
};

const STATUS_COLORS = {
  'Applied': '#4A3E3D',
  'Have Not Applied': '#475569',
  'Submitted - Pending Response': '#0369A1',
  'Interviewing': '#B06000',
  'Offer Extended': '#137333',
  'Sent Follow Up Email': '#7C6765',
  'Not For Me': '#374151',
  'Ghosted': '#92400E',
  'Rejected': '#C5221F',
  'Rescinded Application (Self) / Decided not a good fit': '#991B1B',
  'Job Rec Removed/Deactivated': '#6B21A8',
  'Re-Applied With Updated Resume': '#065F46',
  'Offer Extended - Did Not Accept': '#9F1239',
};

const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
};

const getSlicePath = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
  if (endAngle - startAngle >= 360) {
    return `M ${x} ${y} m -${radius} 0 a ${radius} ${radius} 0 1 0 ${radius * 2} 0 a ${radius} ${radius} 0 1 0 -${radius * 2} 0`;
  }
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${x} ${y}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    'Z'
  ].join(' ');
};

export default function GoalsScreen() {
  const { theme } = useTheme();
  const { goals, addGoal, toggleGoal, deleteGoal, applications, journalEntries } = useData();

  const [newGoalText, setNewGoalText] = useState('');
  const [error, setError] = useState(false);

  // Form submission
  const handleAddGoal = async () => {
    if (!newGoalText.trim()) {
      setError(true);
      return;
    }

    try {
      await addGoal(newGoalText.trim());
      setNewGoalText('');
      setError(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Analytics Calculations
  const totalApps = applications.length;
  
  // Status counts for custom charts
  const statusCounts = applications.reduce(
    (acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    },
    {
      'Applied': 0,
      'Have Not Applied': 0,
      'Submitted - Pending Response': 0,
      'Interviewing': 0,
      'Offer Extended': 0,
      'Sent Follow Up Email': 0,
      'Not For Me': 0,
      'Ghosted': 0,
      'Rejected': 0,
      'Rescinded Application (Self) / Decided not a good fit': 0,
      'Job Rec Removed/Deactivated': 0,
      'Re-Applied With Updated Resume': 0,
      'Offer Extended - Did Not Accept': 0,
    } as Record<string, number>
  );

  // Calculate SVG Pie/Donut Chart slices
  let accumulatedAngle = 0;
  const pieSlices = Object.entries(statusCounts)
    .filter(([_, count]) => count > 0)
    .map(([status, count]) => {
      const percentage = totalApps > 0 ? (count / totalApps) * 100 : 0;
      const angle = totalApps > 0 ? (count / totalApps) * 360 : 0;
      const startAngle = accumulatedAngle;
      const endAngle = accumulatedAngle + angle;
      accumulatedAngle = endAngle;
      const color = STATUS_COLORS[status as keyof typeof STATUS_COLORS] || theme.primary;
      return { status, count, percentage, startAngle, endAngle, color };
    });

  // Mood balance counts
  const moodCounts = journalEntries.reduce(
    (acc, entry) => {
      acc[entry.mood] = (acc[entry.mood] || 0) + 1;
      return acc;
    },
    { excited: 0, confident: 0, hopeful: 0, anxious: 0, disappointed: 0 } as Record<string, number>
  );

  // Goal calculations
  const totalGoalsCount = goals.length;
  const completedGoalsCount = goals.filter((g) => g.completed).length;
  const goalsPercent = totalGoalsCount > 0 ? Math.round((completedGoalsCount / totalGoalsCount) * 100) : 0;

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
            Objectives & Growth
          </Text>
          <Text style={[styles.screenSubtitle, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Visualize your career progress and daily milestones
          </Text>
        </View>

        {/* 1. Custom Progress & Analytics Card */}
        <View style={[styles.analyticsCard, { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor }]}>
          <View style={[styles.cardTape, { backgroundColor: theme.primaryLight }]} />
          
          <Text style={[styles.cardTitle, { color: theme.text, fontFamily: titleFont }]}>
            Hunt Progress Report 📈
          </Text>

          {totalApps === 0 ? (
            <Text style={[styles.emptyChartText, { color: theme.textMuted, fontFamily: bodyFont }]}>
              (Log applications in the Tracker to generate charts)
            </Text>
          ) : (
            <View style={styles.donutChartWrapper}>
              <View style={styles.chartWrapper}>
                <Svg width={200} height={200} viewBox="0 0 200 200">
                  {pieSlices.map((slice) => (
                    <Path
                      key={slice.status}
                      d={getSlicePath(100, 100, 80, slice.startAngle, slice.endAngle)}
                      fill={slice.color}
                      stroke={theme.cardBackground}
                      strokeWidth={2}
                    />
                  ))}
                  <Circle cx={100} cy={100} r={48} fill={theme.cardBackground} />
                </Svg>
                <View style={styles.centerLabelContainer}>
                  <Text style={[styles.centerLabelNumber, { color: theme.text, fontFamily: titleFont || 'System' }]}>
                    {totalApps}
                  </Text>
                  <Text style={[styles.centerLabelText, { color: theme.textMuted, fontFamily: bodyFont }]}>
                    {totalApps === 1 ? 'Job' : 'Jobs'}
                  </Text>
                </View>
              </View>

              <View style={styles.legendContainer}>
                {pieSlices.map((slice) => (
                  <View key={slice.status} style={styles.legendItem}>
                    <View style={styles.legendLeftRow}>
                      <View style={[styles.legendIndicator, { backgroundColor: slice.color }]} />
                      <Text style={[styles.legendText, { color: theme.text, fontFamily: bodyFont }]} numberOfLines={1}>
                        {slice.status}
                      </Text>
                    </View>
                    <View style={styles.legendRightRow}>
                      <Text style={[styles.legendPercent, { color: theme.textMuted, fontFamily: bodyFont }]}>
                        {Math.round(slice.percentage)}%
                      </Text>
                      <Text style={[styles.legendCount, { color: theme.text, fontFamily: titleFont || 'System' }]}>
                        ({slice.count})
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Emotional balance section */}
          <View style={styles.moodSection}>
            <Text style={[styles.moodSectionTitle, { color: theme.text, fontFamily: titleFont }]}>
              Emotional Balance Stamps
            </Text>
            <View style={styles.moodGrid}>
              {Object.entries(moodCounts).map(([moodKey, count]) => {
                const emoji = MOOD_EMOJIS[moodKey as keyof typeof MOOD_EMOJIS];
                return (
                  <View key={moodKey} style={[styles.moodStamp, { backgroundColor: theme.background, borderColor: theme.border }]}>
                    <Text style={{ fontSize: 18 }}>{emoji}</Text>
                    <Text style={[styles.moodCountLabel, { color: theme.text, fontFamily: bodyFont }]}>
                      {count}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* 2. Objectives / Goals List Section */}
        <View style={styles.goalsHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
            Objectives Checklist 🎯
          </Text>
          <Text style={[styles.goalsProgressText, { color: theme.primary, fontFamily: bodyFont }]}>
            {goalsPercent}% Done
          </Text>
        </View>

        {/* Goals Progress bar */}
        <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
          <View style={[styles.progressBarFill, { width: `${goalsPercent}%`, backgroundColor: theme.primary }]} />
        </View>

        {/* Add Goal Input */}
        <View style={[styles.addGoalCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <TextInput
            value={newGoalText}
            onChangeText={(t) => {
              setNewGoalText(t);
              if (error) setError(false);
            }}
            placeholder="Add new objective (e.g. Practice Mock Interview)..."
            placeholderTextColor={theme.textMuted + '80'}
            style={[styles.addGoalInput, { color: theme.text, fontFamily: bodyFont }]}
          />
          <Pressable
            onPress={handleAddGoal}
            style={[styles.addGoalBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: theme.cardBackground, fontWeight: 'bold' }}>Add</Text>
          </Pressable>
        </View>
        {error && (
          <Text style={[styles.errorText, { fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
            (whoops, objective text cannot be empty!)
          </Text>
        )}

        {/* Goals Checklist */}
        {goals.length === 0 ? (
          <View style={styles.emptyGoalsContainer}>
            <Text style={[styles.emptyGoalsText, { color: theme.textMuted, fontFamily: bodyFont }]}>
              No active career goals. Log one above!
            </Text>
          </View>
        ) : (
          <View style={styles.goalsList}>
            {goals.map((goal, index) => (
              <View
                key={goal.id}
                style={[
                  styles.goalItem,
                  {
                    backgroundColor: theme.cardBackground,
                    borderColor: theme.border,
                    // Subtle alignment offsets for scrapbooking collage
                    transform: [{ rotate: index % 4 === 0 ? '0.3deg' : index % 4 === 1 ? '-0.3deg' : '0deg' }],
                  },
                ]}
              >
                {/* Custom Checkbox */}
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

                {/* Goal Content */}
                <Text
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

                {/* Delete Button */}
                <Pressable onPress={() => deleteGoal(goal.id)} style={styles.deleteGoalBtn}>
                  <Text style={{ fontSize: 16 }}>🗑️</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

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
    marginBottom: 24,
  },
  screenTitle: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  screenSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  analyticsCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 20,
    marginBottom: 32,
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
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  emptyChartText: {
    fontSize: 13,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  donutChartWrapper: {
    alignItems: 'center',
    marginBottom: 20,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: 16,
    width: 200,
    height: 200,
  },
  centerLabelContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabelNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  centerLabelText: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  legendContainer: {
    marginTop: 16,
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#0000000d',
  },
  legendLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  legendIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  legendText: {
    fontSize: 12,
    flex: 1,
  },
  legendRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendPercent: {
    fontSize: 12,
    marginRight: 6,
  },
  legendCount: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  moodSection: {
    borderTopWidth: 1,
    borderTopColor: '#0000000d',
    paddingTop: 16,
  },
  moodSectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  moodGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodStamp: {
    alignItems: 'center',
    justifyContent: 'center',
    width: (width - 48 - 40 - 32) / 5,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  moodCountLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 4,
  },
  goalsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  goalsProgressText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  addGoalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    paddingLeft: 12,
    height: 48,
    marginBottom: 6,
  },
  addGoalInput: {
    flex: 1,
    fontSize: 13,
  },
  addGoalBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 6,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginBottom: 14,
    marginLeft: 4,
  },
  emptyGoalsContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyGoalsText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  goalsList: {
    marginTop: 10,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
    elevation: 1.5,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkMark: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 14,
  },
  goalText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  deleteGoalBtn: {
    padding: 4,
  },
});
