export const NAV_SECTIONS = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: 'LayoutDashboard' },
      { label: 'Discover Notes', to: '/notes', icon: 'BookOpen' },
      { label: 'My Library', to: '/library', icon: 'Bookmark' },
      { label: 'Exam Prep Mode', to: '/exam-prep', icon: 'GraduationCap' },
    ],
  },
  {
    title: 'Collaborate',
    items: [
      { label: 'Study Communities', to: '/groups', icon: 'Users' },
      { label: 'Doubt Solving', to: '/doubts', icon: 'HelpCircle' },
      { label: 'Real-Time Chat', to: '/chat', icon: 'MessageSquare' },
      { label: 'Focus Rooms', to: '/focus-rooms', icon: 'Headphones' },
      { label: 'Collab Notes', to: '/collab-docs', icon: 'FileEdit' },
      { label: 'Peer Mentorship', to: '/mentorship', icon: 'UserCheck' },
    ],
  },
  {
    title: 'Mastery & AI',
    items: [
      { label: 'AI Assistant', to: '/ai', icon: 'Sparkles' },
      { label: 'Quizzes & Tests', to: '/quizzes', icon: 'CheckSquare' },
      { label: 'Flashcards', to: '/flashcards', icon: 'Layers' },
      { label: 'Knowledge Graph', to: '/knowledge-graph', icon: 'Network' },
      { label: 'Study Planner', to: '/planner', icon: 'CalendarClock' },
      { label: 'Leaderboard', to: '/leaderboard', icon: 'Trophy' },
    ],
  },
];

export const APP_NAV_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);

export const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];
export const COMMON_SUBJECTS = [
  'Operating Systems',
  'Data Structures & Algorithms',
  'Database Management Systems',
  'Computer Networks',
  'Machine Learning',
  'Software Engineering',
  'Discrete Mathematics',
  'Linear Algebra',
];
