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
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { getFontFamily } from '../utils/fontHelper';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

const STATUS_OPTIONS: Array<
  | 'Applied'
  | 'Have Not Applied'
  | 'Submitted - Pending Response'
  | 'Interviewing'
  | 'Offer Extended'
  | 'Sent Follow Up Email'
  | 'Not For Me'
  | 'Ghosted'
  | 'Rejected'
  | 'Rescinded Application (Self) / Decided not a good fit'
  | 'Job Rec Removed/Deactivated'
  | 'Re-Applied With Updated Resume'
  | 'Offer Extended - Did Not Accept'
> = [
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

const LOCATION_OPTIONS: Array<'Remote' | 'Hybrid' | 'On-site'> = ['Remote', 'Hybrid', 'On-site'];

const LOCATION_EMOJIS = {
  'Remote': '🏠',
  'Hybrid': '🏢',
  'On-site': '📍',
};

export default function AddApplicationModal() {
  const { theme } = useTheme();
  const { addApplication } = useData();
  const router = useRouter();

  // Form states
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [salary, setSalary] = useState('');
  const [source, setSource] = useState('');
  const [notes, setNotes] = useState('');
  const [jd, setJd] = useState('');
  const [status, setStatus] = useState<typeof STATUS_OPTIONS[number]>('Applied');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [location, setLocation] = useState<typeof LOCATION_OPTIONS[number]>('Remote');
  const [appliedDate, setAppliedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentCalendarDate, setCurrentCalendarDate] = useState(() => new Date());

  // Validation states
  const [errors, setErrors] = useState<{ company?: boolean; role?: boolean }>({});

  // Animations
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
    const newErrors: typeof errors = {};
    if (!company.trim()) newErrors.company = true;
    if (!role.trim()) newErrors.role = true;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await addApplication({
        company: company.trim(),
        role: role.trim(),
        appliedDate,
        status,
        salary: salary.trim() || undefined,
        source: source.trim() || undefined,
        location,
        notes: notes.trim() || undefined,
        jd: jd.trim() || undefined,
      });
      router.back();
    } catch (error) {
      console.error('Failed to log job application:', error);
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
        {/* Washi-Tape Header */}
        <View style={styles.headerContainer}>
          <View style={[styles.washiTape, { backgroundColor: theme.primaryLight }]} />
          <Text style={[styles.headerTitle, { color: theme.text, fontFamily: titleFont || getFontFamily('PlayfairDisplay_700Bold') }]}>
            Log New Job 💼
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textMuted, fontFamily: bodyFont }]}>
            Log details of your job hunt in your diary
          </Text>
        </View>

        {/* Form Card */}
        <View style={[styles.formCard, { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor }]}>
          
          {/* Company Name */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Company Name *
            </Text>
            <TextInput
              value={company}
              onChangeText={(text) => {
                setCompany(text);
                if (errors.company) setErrors((prev) => ({ ...prev, company: false }));
              }}
              placeholder="e.g., Notion Labs"
              placeholderTextColor={theme.textMuted + '80'}
              style={[
                styles.textInput,
                {
                  color: theme.text,
                  borderColor: errors.company ? '#EF4444' : theme.border,
                  backgroundColor: theme.background,
                  fontFamily: bodyFont,
                },
              ]}
            />
            {errors.company && (
              <Text style={[styles.errorText, { fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                (whoops, company name is required!)
              </Text>
            )}
          </View>

          {/* Job Role */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Position / Role *
            </Text>
            <TextInput
              value={role}
              onChangeText={(text) => {
                setRole(text);
                if (errors.role) setErrors((prev) => ({ ...prev, role: false }));
              }}
              placeholder="e.g., Product Designer"
              placeholderTextColor={theme.textMuted + '80'}
              style={[
                styles.textInput,
                {
                  color: theme.text,
                  borderColor: errors.role ? '#EF4444' : theme.border,
                  backgroundColor: theme.background,
                  fontFamily: bodyFont,
                },
              ]}
            />
            {errors.role && (
              <Text style={[styles.errorText, { fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                (please enter the position/role!)
              </Text>
            )}
          </View>

          {/* Status Selection Dropdown */}
          <View style={[styles.inputGroup, { zIndex: dropdownOpen ? 100 : 1 }]}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Current Stage / Status
            </Text>
            
            <Pressable
              onPress={() => setDropdownOpen(!dropdownOpen)}
              style={[
                styles.dropdownSelector,
                {
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.dropdownSelectorText, { color: theme.text, fontFamily: bodyFont }]}>
                {status}
              </Text>
              <Text style={{ fontSize: 12, color: theme.textMuted }}>
                {dropdownOpen ? '▲' : '▼'}
              </Text>
            </Pressable>

            {dropdownOpen && (
              <View style={[styles.dropdownContainer, { backgroundColor: theme.cardBackground, borderColor: theme.border, shadowColor: theme.shadowColor }]}>
                <ScrollView style={styles.dropdownScrollView} nestedScrollEnabled={true}>
                  {STATUS_OPTIONS.map((opt) => {
                    const isSelected = status === opt;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => {
                          setStatus(opt);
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
                          {opt}
                        </Text>
                        {isSelected && <Text style={{ color: theme.primary, fontWeight: 'bold' }}>✓</Text>}
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Location Type Row */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Location Setup
            </Text>
            <View style={styles.locationContainer}>
              {LOCATION_OPTIONS.map((opt) => {
                const isSelected = location === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => setLocation(opt)}
                    style={[
                      styles.locationCard,
                      {
                        backgroundColor: isSelected ? theme.primaryLight : theme.background,
                        borderColor: isSelected ? theme.primary : theme.border,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 20, marginBottom: 4 }}>
                      {LOCATION_EMOJIS[opt]}
                    </Text>
                    <Text
                      style={[
                        styles.locationLabelText,
                        {
                          color: theme.text,
                          fontWeight: isSelected ? 'bold' : 'normal',
                          fontFamily: bodyFont,
                        },
                      ]}
                    >
                      {opt}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Applied Date Selector */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Applied Date *
            </Text>
            
            <Pressable
              onPress={() => {
                // Initialize calendar date based on current selected date
                const dateParts = appliedDate.split('-');
                if (dateParts.length === 3) {
                  const y = parseInt(dateParts[0], 10);
                  const m = parseInt(dateParts[1], 10) - 1;
                  const d = parseInt(dateParts[2], 10);
                  if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
                    setCurrentCalendarDate(new Date(y, m, d));
                  }
                }
                setShowDatePicker(true);
              }}
              style={[
                styles.dateSelectorBox,
                {
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.dateSelectorText, { color: theme.text, fontFamily: bodyFont }]}>
                {appliedDate}
              </Text>
              <Text style={{ fontSize: 16 }}>📅</Text>
            </Pressable>
          </View>

          {/* Salary and Source in a Split Row */}
          <View style={styles.splitRow}>
            {/* Salary */}
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                Salary Package
              </Text>
              <TextInput
                value={salary}
                onChangeText={setSalary}
                placeholder="e.g., $100k"
                placeholderTextColor={theme.textMuted + '80'}
                style={[
                  styles.textInput,
                  {
                    color: theme.text,
                    borderColor: theme.border,
                    backgroundColor: theme.background,
                    fontFamily: bodyFont,
                  },
                ]}
              />
            </View>

            {/* Source */}
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
                Job Source
              </Text>
              <TextInput
                value={source}
                onChangeText={setSource}
                placeholder="e.g., LinkedIn"
                placeholderTextColor={theme.textMuted + '80'}
                style={[
                  styles.textInput,
                  {
                    color: theme.text,
                    borderColor: theme.border,
                    backgroundColor: theme.background,
                    fontFamily: bodyFont,
                  },
                ]}
              />
            </View>
          </View>

          {/* Job Description (JD) Details */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Job Description (JD) Details
            </Text>
            <TextInput
              value={jd}
              onChangeText={setJd}
              placeholder="Paste the job description details here (optional)..."
              placeholderTextColor={theme.textMuted + '80'}
              multiline
              numberOfLines={4}
              style={[
                styles.textInput,
                styles.textArea,
                {
                  color: theme.text,
                  borderColor: theme.border,
                  backgroundColor: theme.background,
                  fontFamily: bodyFont,
                },
              ]}
            />
          </View>

          {/* Notes */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text, fontFamily: getFontFamily('ArchitectsDaughter_400Regular') }]}>
              Diary Notes / First Impressions
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Write down details about the company, why you applied, or interview prep thoughts..."
              placeholderTextColor={theme.textMuted + '80'}
              multiline
              numberOfLines={4}
              style={[
                styles.textInput,
                styles.textArea,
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

      {/* Cozy Calendar Date Picker Modal */}
      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowDatePicker(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.calendarContainer, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
                {/* Scrapbook Tape decoration */}
                <View style={[styles.calendarTape, { backgroundColor: theme.primaryLight }]} />
                
                {/* Calendar Month Navigation Header */}
                <View style={styles.calendarHeader}>
                  <Pressable onPress={() => {
                    const nextDate = new Date(currentCalendarDate);
                    nextDate.setMonth(currentCalendarDate.getMonth() - 1);
                    setCurrentCalendarDate(nextDate);
                  }} style={styles.monthNavBtn}>
                    <Text style={{ fontSize: 16, color: theme.text }}>◀</Text>
                  </Pressable>
                  
                  <Text style={[styles.calendarTitleText, { color: theme.text, fontFamily: titleFont || 'System' }]}>
                    {MONTH_NAMES[currentCalendarDate.getMonth()]} {currentCalendarDate.getFullYear()}
                  </Text>
                  
                  <Pressable onPress={() => {
                    const nextDate = new Date(currentCalendarDate);
                    nextDate.setMonth(currentCalendarDate.getMonth() + 1);
                    setCurrentCalendarDate(nextDate);
                  }} style={styles.monthNavBtn}>
                    <Text style={{ fontSize: 16, color: theme.text }}>▶</Text>
                  </Pressable>
                </View>

                {/* Weekday letters */}
                <View style={styles.weekdaysRow}>
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                    <Text key={idx} style={[styles.weekdayLabel, { color: theme.textMuted, fontFamily: bodyFont }]}>
                      {day}
                    </Text>
                  ))}
                </View>

                {/* Month days grid */}
                <View style={styles.daysGridContainer}>
                  {(() => {
                    const year = currentCalendarDate.getFullYear();
                    const month = currentCalendarDate.getMonth();
                    const totalDays = getDaysInMonth(year, month);
                    const firstDayIndex = getFirstDayOfMonth(year, month);
                    
                    const days = [];
                    
                    // Empty spaces
                    for (let i = 0; i < firstDayIndex; i++) {
                      days.push(<View key={`empty-${i}`} style={styles.calendarDayEmpty} />);
                    }
                    
                    // Month days
                    const currentDateObj = new Date(appliedDate);
                    const selectedYear = currentDateObj.getFullYear();
                    const selectedMonth = currentDateObj.getMonth();
                    const selectedDay = currentDateObj.getDate();

                    for (let day = 1; day <= totalDays; day++) {
                      const isSelected = selectedYear === year && selectedMonth === month && selectedDay === day;
                      days.push(
                        <Pressable
                          key={`day-${day}`}
                          onPress={() => {
                            const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                            setAppliedDate(formattedDate);
                            setShowDatePicker(false);
                          }}
                          style={({ pressed }) => [
                            styles.calendarDayCell,
                            isSelected && { backgroundColor: theme.primary },
                            pressed && { opacity: 0.7 }
                          ]}
                        >
                          <Text
                            style={[
                              styles.calendarDayText,
                              {
                                color: isSelected ? theme.cardBackground : theme.text,
                                fontFamily: bodyFont,
                                fontWeight: isSelected ? 'bold' : 'normal',
                              }
                            ]}
                          >
                            {day}
                          </Text>
                        </Pressable>
                      );
                    }
                    return days;
                  })()}
                </View>

                {/* Done Button */}
                <Pressable
                  onPress={() => setShowDatePicker(false)}
                  style={({ pressed }) => [
                    styles.calendarCloseBtn,
                    {
                      backgroundColor: theme.primaryLight,
                      opacity: pressed ? 0.9 : 1,
                    }
                  ]}
                >
                  <Text style={[styles.calendarCloseText, { color: theme.text, fontFamily: bodyFont }]}>
                    Cancel
                  </Text>
                </Pressable>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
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
  textInput: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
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
    top: 74,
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
  locationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  locationCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    marginHorizontal: 4,
  },
  locationLabelText: {
    fontSize: 12,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  dateSelectorBox: {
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
  dateSelectorText: {
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  calendarContainer: {
    width: '100%',
    maxWidth: 300,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  calendarTape: {
    position: 'absolute',
    top: -6,
    width: 60,
    height: 10,
    borderRadius: 2,
    transform: [{ rotate: '1.5deg' }],
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginTop: 8,
    marginBottom: 14,
  },
  monthNavBtn: {
    padding: 6,
  },
  calendarTitleText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 8,
  },
  weekdayLabel: {
    width: (300 - 32) / 7,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: 'bold',
  },
  daysGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    justifyContent: 'flex-start',
  },
  calendarDayCell: {
    width: (300 - 32) / 7,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 17,
    marginVertical: 1,
  },
  calendarDayEmpty: {
    width: (300 - 32) / 7,
    height: 34,
  },
  calendarDayText: {
    fontSize: 13,
  },
  calendarCloseBtn: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 20,
    width: '100%',
    alignItems: 'center',
  },
  calendarCloseText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
