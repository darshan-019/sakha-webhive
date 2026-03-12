// ═══════════════════════════════════════════════════════════
// SAKHA ADMIN — MOCK DATABASE
// All platform data stored in localStorage-backed mock DB
// ═══════════════════════════════════════════════════════════

const SakhaDB = (() => {

  const DEFAULTS = {
    users: [
      { id: 'anon_4821', ageGroup: '16–18', joined: 'Jan 12, 2026', chatSessions: 47, moodPattern: 'Distressed', lastActive: '2 min ago', status: 'at-risk', riskScore: 94, studentVerified: true },
      { id: 'anon_7203', ageGroup: '19–21', joined: 'Dec 5, 2025', chatSessions: 12, moodPattern: 'Stable', lastActive: '8 min ago', status: 'active', riskScore: 12, studentVerified: true },
      { id: 'anon_1094', ageGroup: '13–15', joined: 'Feb 1, 2026', chatSessions: 3, moodPattern: 'Anxious', lastActive: '15 min ago', status: 'monitor', riskScore: 45, studentVerified: false },
      { id: 'anon_3341', ageGroup: '22–25', joined: 'Nov 20, 2025', chatSessions: 89, moodPattern: 'Depressed', lastActive: '1h ago', status: 'monitor', riskScore: 61, studentVerified: false },
      { id: 'anon_5512', ageGroup: '16–18', joined: 'Oct 3, 2025', chatSessions: 0, moodPattern: 'No Data', lastActive: '14 days ago', status: 'suspended', riskScore: 0, studentVerified: false },
      { id: 'anon_9927', ageGroup: '19–21', joined: 'Today', chatSessions: 1, moodPattern: 'Happy', lastActive: '22 min ago', status: 'active', riskScore: 5, studentVerified: true },
      { id: 'anon_2281', ageGroup: '16–18', joined: 'Jan 28, 2026', chatSessions: 23, moodPattern: 'Stable', lastActive: '3h ago', status: 'active', riskScore: 18, studentVerified: true },
      { id: 'anon_6610', ageGroup: '22–25', joined: 'Dec 18, 2025', chatSessions: 34, moodPattern: 'Anxious', lastActive: '5h ago', status: 'active', riskScore: 38, studentVerified: false },
    ],

    counselors: [
      { id: 'c001', initials: 'MS', name: 'Dr. Meera Sharma', specialization: 'Anxiety · Depression · CBT', experience: '8 yrs', rate: 800, rating: 4.9, status: 'verified', available: true, studentDiscount: 30, color: 'coral', sessions: 142, completionRate: 96 },
      { id: 'c002', initials: 'RV', name: 'Dr. Rahul Verma', specialization: 'Trauma · PTSD · Mindfulness', experience: '12 yrs', rate: 1200, rating: 4.7, status: 'verified', available: true, studentDiscount: 20, color: 'blue', sessions: 198, completionRate: 94 },
      { id: 'c003', initials: 'SK', name: 'Sunita Kapoor', specialization: 'Adolescent Mental Health · Family Therapy', experience: '5 yrs', rate: 600, rating: null, status: 'pending', available: false, studentDiscount: 0, color: 'amber', sessions: 0, completionRate: 0 },
      { id: 'c004', initials: 'AP', name: 'Dr. Ananya Pillai', specialization: 'Stress Management · Work-Life Balance', experience: '6 yrs', rate: 900, rating: 4.8, status: 'verified', available: false, studentDiscount: 0, color: 'purple', sessions: 87, completionRate: 91 },
      { id: 'c005', initials: 'PK', name: 'Dr. Priya Krishnan', specialization: 'Child Psychology · ADHD', experience: '10 yrs', rate: 1100, rating: 4.6, status: 'verified', available: true, studentDiscount: 25, color: 'green', sessions: 203, completionRate: 97 },
    ],

    sessions: [
      { id: 'S-2847', userId: 'anon_7203', counselorId: 'c001', counselorName: 'Dr. Meera Sharma', type: 'Student Counseling', date: 'Feb 22, 2026', time: '10:00 AM', duration: 60, status: 'confirmed', amount: 560, emergency: false },
      { id: 'S-2846', userId: 'anon_3341', counselorId: 'c002', counselorName: 'Dr. Rahul Verma', type: 'Professional Counseling', date: 'Feb 22, 2026', time: '11:30 AM', duration: 60, status: 'in-progress', amount: 1200, emergency: false },
      { id: 'S-2845', userId: 'anon_4821', counselorId: 'c001', counselorName: 'Dr. Meera Sharma', type: 'Emergency Session', date: 'Feb 22, 2026', time: '9:15 AM', duration: 30, status: 'completed', amount: 0, emergency: true },
      { id: 'S-2844', userId: 'anon_1094', counselorId: 'c005', counselorName: 'Dr. Priya Krishnan', type: 'Student Counseling', date: 'Feb 21, 2026', time: '3:00 PM', duration: 45, status: 'completed', amount: 412, emergency: false },
      { id: 'S-2843', userId: 'anon_6610', counselorId: 'c004', counselorName: 'Dr. Ananya Pillai', type: 'Group Therapy', date: 'Feb 21, 2026', time: '6:00 PM', duration: 90, status: 'cancelled', amount: 0, emergency: false },
      { id: 'S-2842', userId: 'anon_2281', counselorId: 'c002', counselorName: 'Dr. Rahul Verma', type: 'Student Counseling', date: 'Feb 20, 2026', time: '2:30 PM', duration: 60, status: 'completed', amount: 960, emergency: false },
    ],

    pricing: {
      studentRate: 25,
      emergencyRate: 0,
      platformFee: 150,
      minimumCost: 300,
      studentDiscountEnabled: true,
      bplFreeSessionsEnabled: true,
      categories: {
        student: { name: 'Student Counseling', baseRate: 800, discount: 25, enabled: true },
        professional: { name: 'Professional Counseling', baseRate: 1200, discount: 0, enabled: true },
        emergency: { name: 'Emergency Session', baseRate: 0, discount: 100, enabled: true },
        group: { name: 'Group Therapy', baseRate: 400, discount: 0, enabled: true },
      }
    },

    feedback: [
      { id: 'fb001', userId: 'anon_9927', type: 'app', sentiment: 'positive', riskFlag: false, rating: 5, text: 'This app literally saved me. The AI chat helped me through a really dark night.', date: 'Feb 22, 2026', status: 'approved' },
      { id: 'fb002', userId: 'anon_3341', type: 'counselor', sentiment: 'negative', riskFlag: true, rating: 2, text: 'I feel like nobody cares. Even the counselor sessions aren\'t helping. I don\'t see the point anymore.', date: 'Feb 22, 2026', status: 'flagged', counselorId: 'c002' },
      { id: 'fb003', userId: 'anon_7203', type: 'session', sentiment: 'positive', riskFlag: false, rating: 5, text: 'Dr. Meera was amazing. She really understood my anxiety triggers and gave practical tools.', date: 'Feb 21, 2026', status: 'approved', counselorId: 'c001' },
      { id: 'fb004', userId: 'anon_1094', type: 'app', sentiment: 'neutral', riskFlag: false, rating: 3, text: 'App is good but I wish there were more games. The breathing exercises help a lot.', date: 'Feb 21, 2026', status: 'pending' },
      { id: 'fb005', userId: 'anon_2281', type: 'counselor', sentiment: 'negative', riskFlag: true, rating: 1, text: 'I can\'t take the pressure anymore. Exams are killing me and I feel completely hopeless.', date: 'Feb 20, 2026', status: 'escalated', counselorId: 'c004' },
    ],

    supportRequests: [
      { id: 'SR-001', userId: 'anon_5512', type: 'account', priority: 'low', subject: 'Cannot login to my account', description: 'I keep getting an error when trying to login.', date: 'Feb 22, 2026', status: 'open', assignedTo: null },
      { id: 'SR-002', userId: 'anon_7203', type: 'billing', priority: 'medium', subject: 'Session charged twice', description: 'My session on Feb 20 was charged twice from my account.', date: 'Feb 21, 2026', status: 'in-progress', assignedTo: 'Admin' },
      { id: 'SR-003', userId: 'anon_4821', type: 'emergency', priority: 'high', subject: 'URGENT: User in crisis, counselor unresponsive', description: 'The assigned counselor has not responded for 20 minutes during a crisis session.', date: 'Feb 22, 2026', status: 'open', assignedTo: null },
      { id: 'SR-004', userId: 'anon_1094', type: 'technical', priority: 'low', subject: 'Games not loading on iOS', description: 'Bubble Breathing game crashes every time I open it on iPhone 13.', date: 'Feb 19, 2026', status: 'resolved', assignedTo: 'Dev Team' },
      { id: 'SR-005', userId: 'anon_6610', type: 'counselor', priority: 'medium', subject: 'Requesting counselor change', description: 'I would like to switch to a different counselor due to personal reasons.', date: 'Feb 20, 2026', status: 'open', assignedTo: null },
    ],

    contentModeration: [
      { id: 'cm001', type: 'post', userId: 'anon_1094', content: '[Content hidden — triggered harmful keywords] ...', channel: '#general', date: 'Feb 22, 2026 · 22 min ago', severity: 'high', status: 'pending', aiFlags: ['harmful-content', 'crisis-keywords'] },
      { id: 'cm002', type: 'post', userId: 'anon_3872', content: 'Sometimes I feel like no one gets me at home. College pressure is insane this semester...', channel: '#anxiety-support', date: 'Feb 22, 2026 · 1h ago', severity: 'medium', status: 'pending', aiFlags: ['distress-indicators'] },
      { id: 'cm003', type: 'post', userId: 'anon_6634', content: 'After 3 weeks using Sakha, I finally slept 8 hours. This community has been everything. Thank you 🧡', channel: '#success-stories', date: 'Feb 22, 2026 · 3h ago', severity: 'low', status: 'approved', aiFlags: [] },
      { id: 'cm004', type: 'resource', userId: 'admin', content: 'Stress Journaling Worksheet — PDF · Worksheets · English', channel: 'Resources', date: 'Feb 21, 2026', severity: 'low', status: 'pending', aiFlags: [] },
    ],

    settings: {
      platform: {
        sessionLimitPerDay: 3,
        maxSessionDuration: 90,
        emergencySessionsEnabled: true,
        maintenanceMode: false,
        newRegistrationsEnabled: true,
      },
      notifications: {
        crisisAlerts: true,
        newCounselorApproval: true,
        flaggedContent: true,
        weeklyReports: true,
        systemAlerts: true,
      },
      onboarding: {
        autoApproveVerifiedCounselors: false,
        requireDocumentVerification: true,
        probationPeriodDays: 30,
        minimumExperienceYears: 3,
      },
      discountPolicy: {
        globalStudentDiscount: 25,
        maxDiscountAllowed: 50,
        discountVerificationRequired: true,
        bplScholarshipEnabled: true,
      }
    },

    reports: {
      monthly: {
        labels: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
        users: [820, 1140, 1390, 1870, 2210, 2848],
        sessions: [142, 210, 287, 340, 412, 487],
        completionRate: [78, 82, 85, 88, 91, 93],
        counselorEngagement: [12, 18, 22, 28, 31, 34],
      },
      discountUsage: {
        labels: ['Student 25%', 'BPL Free', 'Emergency Free', 'No Discount'],
        data: [38, 8, 5, 49],
      }
    }
  };

  // Initialize localStorage
  function init() {
    const keys = ['users', 'counselors', 'sessions', 'pricing', 'feedback', 'supportRequests', 'contentModeration', 'settings', 'reports'];
    keys.forEach(key => {
      if (!localStorage.getItem(`sakha_${key}`)) {
        localStorage.setItem(`sakha_${key}`, JSON.stringify(DEFAULTS[key]));
      }
    });
  }

  function get(collection) {
    return JSON.parse(localStorage.getItem(`sakha_${collection}`)) || DEFAULTS[collection];
  }

  function set(collection, data) {
    localStorage.setItem(`sakha_${collection}`, JSON.stringify(data));
  }

  function update(collection, id, updates) {
    const data = get(collection);
    if (Array.isArray(data)) {
      const idx = data.findIndex(item => item.id === id);
      if (idx > -1) { data[idx] = { ...data[idx], ...updates }; set(collection, data); return data[idx]; }
    } else {
      const updated = { ...data, ...updates };
      set(collection, updated);
      return updated;
    }
    return null;
  }

  function add(collection, item) {
    const data = get(collection);
    if (Array.isArray(data)) { data.unshift(item); set(collection, data); }
  }

  function remove(collection, id) {
    const data = get(collection);
    if (Array.isArray(data)) {
      const filtered = data.filter(item => item.id !== id);
      set(collection, filtered);
    }
  }

  function reset() {
    const keys = ['users', 'counselors', 'sessions', 'pricing', 'feedback', 'supportRequests', 'contentModeration', 'settings', 'reports'];
    keys.forEach(key => localStorage.removeItem(`sakha_${key}`));
    init();
  }

  init();

  return { get, set, update, add, remove, reset };
})();
