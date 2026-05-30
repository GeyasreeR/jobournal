import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Milestone {
  id: string;
  date: string;
  title: string;
  description: string;
  status: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: 'anxious' | 'excited' | 'disappointed' | 'hopeful' | 'confident';
  content: string;
  learnings?: string;
  jobId?: string; // Reference to a job application if written from job screen
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  appliedDate: string; // YYYY-MM-DD
  status:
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
    | 'Offer Extended - Did Not Accept';
  salary?: string;
  source?: string;
  notes?: string;
  location?: string; // e.g. Remote, On-site, Hybrid
  jd?: string; // Full Job Description text
  milestones: Milestone[];
}

export interface Goal {
  id: string;
  text: string;
  completed: boolean;
}

interface DataContextType {
  userName: string;
  setUserName: (name: string) => void;
  applications: JobApplication[];
  journalEntries: JournalEntry[];
  goals: Goal[];
  addApplication: (app: Omit<JobApplication, 'id' | 'milestones'>) => Promise<string>;
  updateApplicationStatus: (id: string, status: JobApplication['status'], milestoneDescription?: string) => Promise<void>;
  addMilestone: (appId: string, title: string, description: string) => Promise<void>;
  addJournalEntry: (entry: Omit<JournalEntry, 'id'>) => Promise<void>;
  addGoal: (text: string) => Promise<void>;
  toggleGoal: (id: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  clearAllData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER_NAME: 'JOBOURNAL_USER_NAME',
  APPLICATIONS: 'JOBOURNAL_APPLICATIONS',
  JOURNAL: 'JOBOURNAL_JOURNAL',
  GOALS: 'JOBOURNAL_GOALS',
};

// Initial mock data to display something beautiful on the first run
const MOCK_APPLICATIONS: JobApplication[] = [
  {
    id: '1',
    company: 'Notion Labs',
    role: 'Product Designer',
    appliedDate: '2026-05-12',
    status: 'Applied',
    location: 'Remote',
    source: 'LinkedIn',
    salary: '$120k',
    notes: 'Excited about this role! Love their product.',
    jd: 'We are looking for a Product Designer to join our team. You will design elegant solutions for complex user workflows, collaborate with engineering, and shape the visual brand of Notion. Requirements: 3+ years of experience, proficiency in Figma, and a portfolio showing user-centric design processes.',
    milestones: [
      {
        id: 'm1',
        date: '2026-05-12',
        title: 'Application Sent',
        description: 'Applied today! The role looks amazing. Their mission aligns so well with my values.',
        status: 'Applied',
      },
    ],
  },
  {
    id: '2',
    company: 'Google',
    role: 'Software Engineer',
    appliedDate: '2026-05-10',
    status: 'Interviewing',
    location: 'On-site',
    source: 'Referral',
    notes: 'Google Interview Round 1 tomorrow.',
    jd: 'We are seeking a Software Engineer to develop the next generation of Search technologies. You will work on massive datasets, distributed computing architectures, and machine learning models. Qualifications: BS in CS, proficiency in C++ or Java, and strong systems fundamentals.',
    milestones: [
      {
        id: 'm2_1',
        date: '2026-05-10',
        title: 'Applied',
        description: 'Submitted application via referral.',
        status: 'Applied',
      },
      {
        id: 'm2_2',
        date: '2026-05-18',
        title: 'Interview Scheduled',
        description: 'Received email. Round 1 Technical Interview scheduled.',
        status: 'Interviewing',
      },
    ],
  },
];

const MOCK_JOURNAL: JournalEntry[] = [
  {
    id: 'j1',
    date: '2026-05-12',
    mood: 'excited',
    content: 'Applied today! The role looks amazing. Their mission aligns so well with my values.',
    jobId: '1',
  },
  {
    id: 'j2',
    date: '2026-05-13',
    mood: 'hopeful',
    content: 'Received acknowledgment mail. Looking forward to the next steps!',
    jobId: '1',
  },
];

const MOCK_GOALS: Goal[] = [
  { id: 'g1', text: 'Solve 3 DSA problems daily', completed: false },
  { id: 'g2', text: 'Apply to 5 jobs this week', completed: true },
  { id: 'g3', text: 'Refine resume for remote designer role', completed: false },
];

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userName, setUserNameState] = useState<string>('Ananya');
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    // Load all data from storage or initialize with mock data if empty
    const loadData = async () => {
      try {
        const storedName = await AsyncStorage.getItem(STORAGE_KEYS.USER_NAME);
        const storedApps = await AsyncStorage.getItem(STORAGE_KEYS.APPLICATIONS);
        const storedJournal = await AsyncStorage.getItem(STORAGE_KEYS.JOURNAL);
        const storedGoals = await AsyncStorage.getItem(STORAGE_KEYS.GOALS);

        if (storedName) setUserNameState(storedName);
        else await AsyncStorage.setItem(STORAGE_KEYS.USER_NAME, 'Ananya');

        if (storedApps) {
          setApplications(JSON.parse(storedApps));
        } else {
          setApplications(MOCK_APPLICATIONS);
          await AsyncStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(MOCK_APPLICATIONS));
        }

        if (storedJournal) {
          setJournalEntries(JSON.parse(storedJournal));
        } else {
          setJournalEntries(MOCK_JOURNAL);
          await AsyncStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(MOCK_JOURNAL));
        }

        if (storedGoals) {
          setGoals(JSON.parse(storedGoals));
        } else {
          setGoals(MOCK_GOALS);
          await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(MOCK_GOALS));
        }
      } catch (err) {
        console.error('Error loading data:', err);
      }
    };
    loadData();
  }, []);

  const setUserName = async (name: string) => {
    try {
      setUserNameState(name);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_NAME, name);
    } catch (err) {
      console.error(err);
    }
  };

  const addApplication = async (app: Omit<JobApplication, 'id' | 'milestones'>) => {
    const id = Date.now().toString();
    const newMilestone: Milestone = {
      id: `m_${Date.now()}`,
      date: app.appliedDate,
      title: 'Application Created',
      description: app.notes || `Logged application to ${app.company} for ${app.role}.`,
      status: app.status,
    };
    const newApp: JobApplication = {
      ...app,
      id,
      milestones: [newMilestone],
    };

    const updatedApps = [newApp, ...applications];
    setApplications(updatedApps);
    await AsyncStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(updatedApps));

    // Also auto-create a journal reflection entry for this application
    const newJournal: JournalEntry = {
      id: `j_${Date.now()}`,
      date: app.appliedDate,
      mood: 'hopeful', // Default mood on apply
      content: `Applied to ${app.company} as a ${app.role}. ${app.notes || ''}`,
      jobId: id,
    };
    const updatedJournal = [newJournal, ...journalEntries];
    setJournalEntries(updatedJournal);
    await AsyncStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(updatedJournal));

    return id;
  };

  const updateApplicationStatus = async (
    id: string,
    status: JobApplication['status'],
    milestoneDescription?: string
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const updatedApps = applications.map((app) => {
      if (app.id === id) {
        const newMilestone: Milestone = {
          id: `m_${Date.now()}`,
          date: today,
          title: `Status updated to ${status}`,
          description: milestoneDescription || `Updated application status to ${status}.`,
          status,
        };
        return {
          ...app,
          status,
          milestones: [...app.milestones, newMilestone],
        };
      }
      return app;
    });

    setApplications(updatedApps);
    await AsyncStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(updatedApps));
  };

  const addMilestone = async (appId: string, title: string, description: string) => {
    const today = new Date().toISOString().split('T')[0];
    const updatedApps = applications.map((app) => {
      if (app.id === appId) {
        const newMilestone: Milestone = {
          id: `m_${Date.now()}`,
          date: today,
          title,
          description,
          status: app.status,
        };
        return {
          ...app,
          milestones: [...app.milestones, newMilestone],
        };
      }
      return app;
    });

    setApplications(updatedApps);
    await AsyncStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(updatedApps));
  };

  const addJournalEntry = async (entry: Omit<JournalEntry, 'id'>) => {
    const newEntry: JournalEntry = {
      ...entry,
      id: `j_${Date.now()}`,
    };
    const updatedJournal = [newEntry, ...journalEntries];
    setJournalEntries(updatedJournal);
    await AsyncStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(updatedJournal));
  };

  const addGoal = async (text: string) => {
    const newGoal: Goal = {
      id: `g_${Date.now()}`,
      text,
      completed: false,
    };
    const updatedGoals = [...goals, newGoal];
    setGoals(updatedGoals);
    await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(updatedGoals));
  };

  const toggleGoal = async (id: string) => {
    const updatedGoals = goals.map((goal) => {
      if (goal.id === id) {
        return { ...goal, completed: !goal.completed };
      }
      return goal;
    });
    setGoals(updatedGoals);
    await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(updatedGoals));
  };

  const deleteGoal = async (id: string) => {
    const updatedGoals = goals.filter((g) => g.id !== id);
    setGoals(updatedGoals);
    await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(updatedGoals));
  };

  const deleteApplication = async (id: string) => {
    const updatedApps = applications.filter((app) => app.id !== id);
    setApplications(updatedApps);
    await AsyncStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(updatedApps));

    // Remove matching journal entries linked to this job
    const updatedJournal = journalEntries.filter((j) => j.jobId !== id);
    setJournalEntries(updatedJournal);
    await AsyncStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(updatedJournal));
  };

  const clearAllData = async () => {
    setApplications([]);
    setJournalEntries([]);
    setGoals([]);
    setUserNameState('Ananya');
    await AsyncStorage.clear();
  };

  return (
    <DataContext.Provider
      value={{
        userName,
        setUserName,
        applications,
        journalEntries,
        goals,
        addApplication,
        updateApplicationStatus,
        addMilestone,
        addJournalEntry,
        addGoal,
        toggleGoal,
        deleteGoal,
        deleteApplication,
        clearAllData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
