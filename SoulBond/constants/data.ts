export const COMPATIBILITY_QUESTIONS = [
  {
    id: 'q1',
    category: 'Family Values',
    question: 'How important is family in your life?',
    options: ['Very Important', 'Important', 'Somewhat', 'Not Much'],
  },
  {
    id: 'q2',
    category: 'Family Values',
    question: 'Would you like to live with your parents after marriage?',
    options: ['Yes, definitely', 'Maybe', 'No, prefer independence', 'Undecided'],
  },
  {
    id: 'q3',
    category: 'Financial',
    question: 'What is your financial goal in the next 5 years?',
    options: ['Save & invest', 'Live comfortably', 'Travel & experience', 'Build a business'],
  },
  {
    id: 'q4',
    category: 'Financial',
    question: 'How important is financial stability?',
    options: ['Very important', 'Important', 'Moderate', 'Not concerned'],
  },
  {
    id: 'q5',
    category: 'Lifestyle',
    question: 'Ideal holiday destination preference?',
    options: ['Mountains/Adventure', 'Beach/Relaxation', 'Culture/History', 'City exploration'],
  },
  {
    id: 'q6',
    category: 'Lifestyle',
    question: 'How often should we spend time with friends?',
    options: ['Weekly hangouts', 'Bi-weekly', 'Monthly', 'Minimal social time'],
  },
  {
    id: 'q7',
    category: 'Children',
    question: 'Do you want children?',
    options: ['Yes, definitely', 'Maybe', 'Undecided', 'No, not interested'],
  },
  {
    id: 'q8',
    category: 'Children',
    question: 'How many children do you want?',
    options: ['1', '2', '3+', 'No children'],
  },
  {
    id: 'q9',
    category: 'Religion & Values',
    question: 'How religious are you?',
    options: ['Very religious', 'Moderately religious', 'Spiritual but not religious', 'Not religious'],
  },
  {
    id: 'q10',
    category: 'Religion & Values',
    question: 'Is inter-religion marriage acceptable to you?',
    options: ['Yes', 'Only with certain religions', 'No', 'Flexible'],
  },
  {
    id: 'q11',
    category: 'Living Style',
    question: 'Preferred living arrangement?',
    options: ['Nuclear family', 'Joint family', 'Extended family', 'Flexible'],
  },
  {
    id: 'q12',
    category: 'Communication',
    question: 'How do you handle conflicts?',
    options: ['Direct & open discussion', 'Take time then discuss', 'Seek third opinion', 'Avoid confrontation'],
  },
];

export const RELATIONSHIP_INTENTS = [
  { id: 'marriage_intent', label: 'Looking for a Life Partner', desc: 'Seeking serious long-term relationship' },
  { id: 'dating_to_marry', label: 'Dating to Marry', desc: 'Open to dating with marriage potential' },
  { id: 'marriage_soon', label: 'Marriage Ready', desc: 'Looking to settle down soon' },
];

export const MARRIAGE_TIMELINES = [
  { id: 'within_1_year', label: 'Within 1 Year', months: 12 },
  { id: '1_to_2_years', label: '1-2 Years', months: 24 },
  { id: 'over_2_years', label: '2+ Years', months: 24 },
  { id: 'flexible', label: 'Flexible', months: 36 },
];

export const RELIGIONS = [
  'Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Parsi', 'Other', 'Prefer not to say'
];

export const EDUCATION_LEVELS = [
  'High School',
  'Bachelor\'s Degree',
  'Master\'s Degree',
  'PhD',
  'Professional Degree',
  'Other',
];

export const PROFESSIONS = [
  'Software Engineer',
  'Doctor',
  'Lawyer',
  'Business Owner',
  'Consultant',
  'Finance Professional',
  'Teacher',
  'Manager',
  'Artist/Creative',
  'Government Employee',
  'Other',
];

export const INCOME_RANGES = [
  { min: 0, max: 5, label: '< 5 LPA' },
  { min: 5, max: 10, label: '5-10 LPA' },
  { min: 10, max: 20, label: '10-20 LPA' },
  { min: 20, max: 50, label: '20-50 LPA' },
  { min: 50, max: 100, label: '50-100 LPA' },
  { min: 100, max: 999, label: '> 100 LPA' },
];

export const REPORT_REASONS = [
  { id: 'fake_profile', label: 'Fake profile' },
  { id: 'harassment', label: 'Harassment or abuse' },
  { id: 'scammer', label: 'Scammer or fraud' },
  { id: 'inappropriate', label: 'Inappropriate content' },
  { id: 'other', label: 'Other reason' },
];

export const ICEBREAKER_QUESTIONS = [
  'If you could travel anywhere tomorrow, where would you go?',
  'What\'s your hidden talent?',
  'What\'s the best advice you\'ve ever received?',
  'What\'s on your bucket list?',
  'What is your favorite memory?',
  'What movie or book character do you relate to most?',
  'What\'s your biggest dream?',
  'What made you smile today?',
  'What\'s your favorite way to spend a weekend?',
  'If you could have dinner with anyone, who would it be?',
];
