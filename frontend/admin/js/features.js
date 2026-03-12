// ═══════════════════════════════════════════════════════════
// SAKHA ADMIN — ADVANCED FEATURES MODULE
// Risk Detection, Alerts, Logs, Pricing Engine, etc.
// ═══════════════════════════════════════════════════════════

// ─── RISK KEYWORDS ───
// Keywords used to detect potential self-harm or crisis
const RISK_KEYWORDS = {
  critical: ['suicidal', 'suicide', 'kill myself', 'end my life', 'want to die', 'take my life', 'self harm', 'self-harm', 'hurt myself'],
  high: ['panic attack', 'can\'t breathe', 'can\'t cope', 'hopeless', 'no reason to live', 'nobody cares', 'anxiety attack', 'breaking down'],
  moderate: ['overwhelmed', 'stressed', 'anxious', 'depressed', 'lonely', 'can\'t sleep', 'exhausted', 'burnout', 'crying'],
  low: ['sad', 'tired', 'worried', 'nervous', 'frustrated', 'upset']
};

// ─── RISK SCORING ───
/**
 * Calculates risk score from text input
 * @param {string} text - Text to analyze
 * @returns {object} { level, score, matchedKeywords }
 */
function calculateRiskScore(text) {
  if (!text) return { level: 'low', score: 0, matchedKeywords: [] };
  const lower = text.toLowerCase();
  const matched = [];
  let score = 0;

  RISK_KEYWORDS.critical.forEach(kw => { if (lower.includes(kw)) { score += 40; matched.push({ kw, level: 'critical' }); } });
  RISK_KEYWORDS.high.forEach(kw => { if (lower.includes(kw)) { score += 25; matched.push({ kw, level: 'high' }); } });
  RISK_KEYWORDS.moderate.forEach(kw => { if (lower.includes(kw)) { score += 12; matched.push({ kw, level: 'moderate' }); } });
  RISK_KEYWORDS.low.forEach(kw => { if (lower.includes(kw)) { score += 5; matched.push({ kw, level: 'low' }); } });

  score = Math.min(score, 100);
  const level = score >= 70 ? 'critical' : score >= 45 ? 'high' : score >= 20 ? 'moderate' : 'low';
  return { level, score, matchedKeywords: matched };
}

/**
 * Returns a risk badge HTML element
 * @param {string} level - low | moderate | high | critical
 */
function riskBadge(level) {
  const map = {
    critical: { color: '#E84040', bg: '#FEEAEA', label: 'Critical' },
    high: { color: '#F5A623', bg: '#FEF7E8', label: 'High' },
    moderate: { color: '#4A7CF6', bg: '#EEF3FE', label: 'Moderate' },
    low: { color: '#2DBF8A', bg: '#E8FBF4', label: 'Low' }
  };
  const r = map[level] || map.low;
  return `<span style="background:${r.bg};color:${r.color};padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;letter-spacing:0.5px;">${r.label}</span>`;
}

// ─── EMERGENCY CASES ───
/**
 * Creates an emergency escalation record and stores it
 * @param {string} userId - User being escalated
 * @param {string} reason - Reason for escalation
 * @param {string} assignedCounselor - Counselor ID assigned
 */
function createEmergencyCase(userId, reason, assignedCounselor) {
  const cases = JSON.parse(localStorage.getItem('emergencyCases') || '[]');
  const newCase = {
    id: 'EC-' + Date.now(),
    userId,
    reason,
    assignedCounselor,
    timestamp: new Date().toISOString(),
    status: 'active',
    adminName: 'Rohan Kumar'
  };
  cases.unshift(newCase);
  localStorage.setItem('emergencyCases', JSON.stringify(cases));
  // Log the action
  logAdminAction('Emergency Escalation', userId, `Assigned counselor ${assignedCounselor} — ${reason}`);
  // Create alert
  createAdminAlert('critical', `Emergency escalation created for ${userId}`, userId);
  return newCase;
}

// ─── ADMIN LOGS ───
/**
 * Records an admin action in the audit log
 * @param {string} action - Action name
 * @param {string} targetId - Target user/counselor ID
 * @param {string} detail - Extra detail
 */
function logAdminAction(action, targetId, detail = '') {
  const logs = JSON.parse(localStorage.getItem('adminLogs') || '[]');
  logs.unshift({
    id: 'LOG-' + Date.now(),
    adminName: 'Rohan Kumar',
    action,
    targetId,
    detail,
    timestamp: new Date().toISOString(),
    device: navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop',
    browser: getBrowserName()
  });
  // Keep last 500 logs
  if (logs.length > 500) logs.splice(500);
  localStorage.setItem('adminLogs', JSON.stringify(logs));
}

/**
 * Returns short browser name from user agent
 */
function getBrowserName() {
  const ua = navigator.userAgent;
  if (ua.includes('Chrome')) return 'Chrome';
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Safari')) return 'Safari';
  if (ua.includes('Edge')) return 'Edge';
  return 'Unknown';
}

// ─── ADMIN ALERTS ───
/**
 * Creates an admin alert and stores it
 * @param {string} type - critical | warning | info
 * @param {string} message
 * @param {string} relatedId - Related entity ID
 */
function createAdminAlert(type, message, relatedId = '') {
  const alerts = JSON.parse(localStorage.getItem('adminAlerts') || '[]');
  alerts.unshift({
    id: 'ALT-' + Date.now(),
    type,
    message,
    relatedId,
    timestamp: new Date().toISOString(),
    read: false
  });
  if (alerts.length > 200) alerts.splice(200);
  localStorage.setItem('adminAlerts', JSON.stringify(alerts));
}

// ─── PRICING ENGINE ───
/**
 * Dynamic price calculator based on rules
 * @param {object} params - { baseRate, category, isStudent, isUrgent, counselorYears, hasScholarship, isFirstSession }
 * @returns {object} { finalPrice, breakdown }
 */
function calculateDynamicPrice(params) {
  const rules = JSON.parse(localStorage.getItem('pricingRules') || 'null') || {
    demandMultiplier: 1.0,     // 1.0 – 1.5 based on demand
    urgentSurcharge: 500,      // Fixed surcharge for urgent sessions
    experienceMultiplier: {    // Per experience tier
      '0-3': 0.8, '4-7': 1.0, '8-12': 1.2, '13+': 1.4
    },
    scholarshipDiscount: 0.6,  // 60% off for scholarship students
    freeFirstSession: true,    // First session free
    slidingFeeEnabled: false,  // Sliding fee scale
    slidingFeeMin: 200
  };

  let price = params.baseRate || 800;
  const breakdown = [{ label: 'Base Rate', amount: price }];

  // Experience multiplier
  const expTier = params.counselorYears >= 13 ? '13+' : params.counselorYears >= 8 ? '8-12' : params.counselorYears >= 4 ? '4-7' : '0-3';
  const expMult = rules.experienceMultiplier[expTier] || 1.0;
  if (expMult !== 1.0) {
    const diff = Math.round(price * (expMult - 1));
    price = Math.round(price * expMult);
    breakdown.push({ label: `Experience Multiplier (${expTier} yrs)`, amount: diff });
  }

  // Demand pricing
  if (rules.demandMultiplier > 1.0) {
    const surge = Math.round(price * (rules.demandMultiplier - 1));
    price += surge;
    breakdown.push({ label: `Demand Surge (${Math.round((rules.demandMultiplier - 1) * 100)}%)`, amount: surge });
  }

  // Urgent surcharge
  if (params.isUrgent && rules.urgentSurcharge > 0) {
    price += rules.urgentSurcharge;
    breakdown.push({ label: 'Urgent Session Surcharge', amount: rules.urgentSurcharge });
  }

  // Free first session
  if (params.isFirstSession && rules.freeFirstSession) {
    breakdown.push({ label: 'First Session Free', amount: -price });
    price = 0;
    return { finalPrice: 0, breakdown };
  }

  // Scholarship
  if (params.hasScholarship) {
    const disc = Math.round(price * rules.scholarshipDiscount);
    price -= disc;
    breakdown.push({ label: 'Scholarship Discount', amount: -disc });
  } else if (params.isStudent) {
    const disc = Math.round(price * 0.25);
    price -= disc;
    breakdown.push({ label: 'Student Discount (25%)', amount: -disc });
  }

  // Sliding fee scale
  if (rules.slidingFeeEnabled && price < rules.slidingFeeMin) {
    price = rules.slidingFeeMin;
    breakdown.push({ label: 'Sliding Fee Floor Applied', amount: 0 });
  }

  return { finalPrice: Math.max(price, 0), breakdown };
}

// ─── CHAT MODERATION ───
/**
 * Analyzes a chat message and returns moderation result
 * @param {string} text
 */
function moderateMessage(text) {
  const risk = calculateRiskScore(text);
  const bullyKeywords = ['stupid', 'loser', 'freak', 'idiot', 'ugly', 'hate you', 'kill yourself', 'nobody likes you'];
  const isBullying = bullyKeywords.some(kw => text.toLowerCase().includes(kw));

  return {
    riskLevel: risk.level,
    riskScore: risk.score,
    matchedKeywords: risk.matchedKeywords,
    isBullying,
    action: risk.level === 'critical' || isBullying ? 'remove' : risk.level === 'high' ? 'flag' : 'allow'
  };
}

// ─── AI RECOMMENDATION ENGINE ───
/**
 * Rule-based counselor matching for a user
 * @param {object} user - User profile
 * @param {array} counselors - Available counselors
 */
function recommendCounselor(user, counselors) {
  const available = counselors.filter(c => c.status === 'verified' && c.available !== false);
  if (!available.length) return null;

  // Score each counselor based on user needs
  const scored = available.map(c => {
    let score = 0;
    // Higher rating = better
    score += (c.rating || 3) * 10;
    // Completion rate
    score += (c.completionRate || 80) * 0.3;
    // If user is a student and counselor offers discount
    if (user.studentVerified && c.studentDiscount > 0) score += 20;
    // Experience bonus
    const expYrs = parseInt(c.experience) || 5;
    score += expYrs * 2;
    return { ...c, matchScore: Math.round(score) };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored;
}

/**
 * Suggests session frequency based on risk level
 * @param {string} riskLevel
 */
function suggestFrequency(riskLevel) {
  const map = {
    critical: { frequency: 'Daily', reason: 'Crisis state requires immediate and continuous support' },
    high: { frequency: '3x per week', reason: 'Elevated distress needs regular check-ins' },
    moderate: { frequency: 'Weekly', reason: 'Standard therapeutic cadence for ongoing support' },
    low: { frequency: 'Bi-weekly', reason: 'Maintenance support for stable users' }
  };
  return map[riskLevel] || map.low;
}

// ─── INIT DEFAULT DATA ───
/**
 * Seeds localStorage with default data if not present
 */
function initFeatureData() {
  // Seed emergency cases
  if (!localStorage.getItem('emergencyCases')) {
    const sample = [
      { id: 'EC-1001', userId: 'anon_4821', reason: 'Suicidal ideation detected in feedback', assignedCounselor: 'c001', timestamp: new Date(Date.now() - 3600000).toISOString(), status: 'resolved', adminName: 'Rohan Kumar' },
      { id: 'EC-1002', userId: 'anon_3341', reason: 'Panic attack reported during session', assignedCounselor: 'c002', timestamp: new Date(Date.now() - 7200000).toISOString(), status: 'active', adminName: 'Rohan Kumar' }
    ];
    localStorage.setItem('emergencyCases', JSON.stringify(sample));
  }

  // Seed admin logs
  if (!localStorage.getItem('adminLogs')) {
    const sample = [
      { id: 'LOG-1001', adminName: 'Rohan Kumar', action: 'Pricing Update', targetId: 'pricing', detail: 'Raised emergency surcharge to ₹500', timestamp: new Date(Date.now() - 1800000).toISOString(), device: 'Desktop', browser: 'Chrome' },
      { id: 'LOG-1002', adminName: 'Rohan Kumar', action: 'Counselor Approval', targetId: 'c003', detail: 'Approved Sunita Kapoor onboarding', timestamp: new Date(Date.now() - 3600000).toISOString(), device: 'Desktop', browser: 'Chrome' },
      { id: 'LOG-1003', adminName: 'Rohan Kumar', action: 'User Suspended', targetId: 'anon_5512', detail: 'Suspended due to no activity + policy violation', timestamp: new Date(Date.now() - 7200000).toISOString(), device: 'Mobile', browser: 'Safari' },
      { id: 'LOG-1004', adminName: 'Rohan Kumar', action: 'Emergency Escalation', targetId: 'anon_4821', detail: 'Assigned Dr. Meera Sharma — Suicidal ideation', timestamp: new Date(Date.now() - 9000000).toISOString(), device: 'Desktop', browser: 'Chrome' },
    ];
    localStorage.setItem('adminLogs', JSON.stringify(sample));
  }

  // Seed admin alerts
  if (!localStorage.getItem('adminAlerts')) {
    const sample = [
      { id: 'ALT-1001', type: 'critical', message: 'Critical feedback submitted by anon_4821', relatedId: 'fb002', timestamp: new Date(Date.now() - 1200000).toISOString(), read: false },
      { id: 'ALT-1002', type: 'warning', message: 'Session S-2843 cancelled by user anon_6610', relatedId: 'S-2843', timestamp: new Date(Date.now() - 3600000).toISOString(), read: false },
      { id: 'ALT-1003', type: 'critical', message: 'Emergency request raised by anon_3341', relatedId: 'EC-1002', timestamp: new Date(Date.now() - 7200000).toISOString(), read: true },
      { id: 'ALT-1004', type: 'warning', message: 'Mood score has dropped for 7 consecutive days: anon_3341', relatedId: 'anon_3341', timestamp: new Date(Date.now() - 10800000).toISOString(), read: true },
    ];
    localStorage.setItem('adminAlerts', JSON.stringify(sample));
  }

  // Seed moderated chats
  if (!localStorage.getItem('moderatedChats')) {
    const sample = [
      { id: 'MC-001', userId: 'anon_1094', message: 'I just can\'t take this anymore. What\'s the point of everything?', channel: '#general', timestamp: new Date(Date.now() - 900000).toISOString(), riskLevel: 'high', riskScore: 55, action: 'flagged', isBullying: false, matchedKeywords: [{ kw: "can't cope", level: 'high' }] },
      { id: 'MC-002', userId: 'anon_4821', message: 'I\'ve been having thoughts of hurting myself lately...', channel: '#anxiety-support', timestamp: new Date(Date.now() - 1800000).toISOString(), riskLevel: 'critical', riskScore: 90, action: 'remove', isBullying: false, matchedKeywords: [{ kw: 'self harm', level: 'critical' }] },
      { id: 'MC-003', userId: 'anon_7203', message: 'Hey guys, just wanted to share that today was a good day 🎉', channel: '#success-stories', timestamp: new Date(Date.now() - 3600000).toISOString(), riskLevel: 'low', riskScore: 0, action: 'allow', isBullying: false, matchedKeywords: [] },
      { id: 'MC-004', userId: 'anon_9927', message: 'That person is such a loser, nobody likes them', channel: '#general', timestamp: new Date(Date.now() - 5400000).toISOString(), riskLevel: 'low', riskScore: 5, action: 'remove', isBullying: true, matchedKeywords: [] },
      { id: 'MC-005', userId: 'anon_6610', message: 'Has anyone else felt completely overwhelmed by finals? I barely sleep', channel: '#academic-stress', timestamp: new Date(Date.now() - 7200000).toISOString(), riskLevel: 'moderate', riskScore: 24, action: 'flag', isBullying: false, matchedKeywords: [{ kw: 'overwhelmed', level: 'moderate' }] },
    ];
    localStorage.setItem('moderatedChats', JSON.stringify(sample));
  }

  // Seed pricing rules
  if (!localStorage.getItem('pricingRules')) {
    localStorage.setItem('pricingRules', JSON.stringify({
      demandMultiplier: 1.15,
      urgentSurcharge: 500,
      experienceMultiplier: { '0-3': 0.8, '4-7': 1.0, '8-12': 1.2, '13+': 1.4 },
      scholarshipDiscount: 0.6,
      freeFirstSession: true,
      slidingFeeEnabled: true,
      slidingFeeMin: 200
    }));
  }
}

// Run on load
document.addEventListener('DOMContentLoaded', initFeatureData);
