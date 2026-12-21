export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  details?: unknown;
};

export type UserRole = "user" | "admin" | "student" | "institution_admin" | "teacher";

export type UserSession = {
  id: string;
  name?: string;
  email?: string;
  role: UserRole;
  plan: "free" | "small" | "pro" | "ultra" | "diamond" | "standard" | string;
  verified?: boolean;
  phone?: string;
  institute?: string;
  instituteLogo?: string;
  instituteBranding?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthPayload = {
  user: UserSession;
  accessToken: string;
  refreshToken: string;
};

export type DashboardData = {
  stats: {
    totalPapers: number;
    papersRemaining: number;
    currentPlan: string;
    planCode?: string;
    totalQuestions?: number;
    totalQuestionsLimit?: number;
    subscriptionExpiry: string;
    totalDownloads: number;
    questionBankCount: number;
  };
  charts: {
    papersCreated: Array<{ month: string; value: number }>;
    downloads: Array<{ month: string; value: number }>;
  };
  recentActivity: string[];
};

export type Plan = {
  code: string;
  name: string;
  price: number;
  interval: "lifetime" | "month" | "year" | "day" | string;
  duration?: string;
  durationDays?: number;
  paperLimit: number;
  questionLimit: number;
  totalQuestionsLimit: number;
  exports: Array<"pdf" | "docx">;
  importQuestion: boolean;
  watermark: boolean;
  questionBank: boolean;
  branding: boolean;
  randomGenerator: boolean;
  multipleVersions: boolean;
  description?: string;
  isActive?: boolean;
};

export type Paper = {
  id: string;
  ownerId?: string;
  name: string;
  subject: string;
  className: string;
  examType: string;
  duration: string;
  totalMarks: number;
  institute?: string;
  instructions?: string;
  questionNumberStyle: "numeric" | "upper-alpha" | "lower-alpha" | "roman";
  optionLabelStyle: "upper-alpha" | "bangla" | "lower-alpha" | "numeric";
  questionsPerPage: number;
  layout: "single" | "split";
  cqLayout?: "single" | "split";
  setName?: string;
  mcqSectionTitle?: string;
  cqSectionTitle?: string;
  sectionFlow?: "separate" | "single";
  status: "draft" | "published" | "archived";
  questions: Array<{
    id: string;
    number?: string;
    title: string;
    subtitle?: string;
    imageUrl?: string;
    marks: number;
    explanation?: string;
    type?: "mcq" | "cq";
    options: Array<{ id: string; label: string; text: string; isCorrect: boolean }>;
    subQuestions?: Array<{ id: string; label?: string; text: string; marks: number; answer?: string; explanation?: string }>;
  }>;
};

export type Notification = {
  id: string;
  type: string;
  title: string;
  read: boolean;
};

export type TicketMessage = {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "user" | "admin";
  message: string;
  createdAt: string;
};

export type SupportTicket = {
  id: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  subject: string;
  category?: "billing" | "paper_generation" | "math_formatting" | "feature_request" | "general";
  priority?: "low" | "medium" | "high";
  status: "open" | "in_progress" | "resolved" | "closed" | string;
  replies: number;
  lastMessage?: string;
  messages?: TicketMessage[];
  createdAt?: string;
  updatedAt?: string;
};

export type BankSubQuestion = {
  id?: string;
  label: string;
  text: string;
  marks: number;
  answer?: string;
  explanation?: string;
};

export type BankQuestion = {
  id: string;
  ownerId?: string;
  classId?: string;
  subjectId?: string;
  chapterId?: string;
  className?: string;
  subject?: string;
  chapter?: string;
  category: string;
  type?: "mcq" | "cq" | "both";
  nature?: "theory" | "mathematical";
  difficulty: "easy" | "medium" | "hard" | string;
  board?: string;
  year?: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  marks?: number;
  options: string[];
  correctIndex: number;
  subQuestions?: BankSubQuestion[];
  explanation?: string;
  tags?: string[];
  usageCount: number;
  createdAt: string;
  updatedAt?: string;
};

export type BankCategory = {
  name: string;
  count: number;
};

export type BankTag = {
  name: string;
  count: number;
};

export type BankBoard = {
  name: string;
  count: number;
};

export type BankYear = {
  name: string;
  count: number;
};

export type BankPaginatedResponse = {
  items: BankQuestion[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
};

export type ChapterHierarchy = {
  id?: string;
  classId?: string;
  subjectId?: string;
  chapterNumber?: number;
  name: string;
  nameBn?: string;
  mcqCount: number;
  cqCount: number;
  totalCount: number;
};

export type SubjectHierarchy = {
  id?: string;
  classId?: string;
  name: string;
  nameBn?: string;
  code?: string;
  category?: string;
  mcqCount: number;
  cqCount: number;
  totalCount: number;
  chapters: ChapterHierarchy[];
};

export type ClassHierarchy = {
  id?: string;
  className: string;
  nameBn?: string;
  code?: string;
  mcqCount: number;
  cqCount: number;
  totalCount: number;
  subjects: SubjectHierarchy[];
};

export type AcademicClass = {
  id: string;
  name: string;
  nameBn?: string;
  code: string;
  aliases: string[];
  order: number;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
  subjectsCount?: number;
  chaptersCount?: number;
  questionsCount?: number;
};

export type AcademicClassDetail = AcademicClass & {
  subjects: Array<SubjectEntity & { chaptersCount: number; questionsCount: number }>;
  totalSubjects: number;
  totalChapters: number;
  totalQuestions: number;
  mcqCount: number;
  cqCount: number;
};

export type SubjectEntity = {
  id: string;
  classId: string;
  className?: string;
  name: string;
  nameBn?: string;
  code: string;
  category: string;
  aliases: string[];
  order: number;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
  chaptersCount?: number;
  questionsCount?: number;
};

export type SubjectDetail = SubjectEntity & {
  class?: AcademicClass | null;
  chapters: Array<ChapterEntity & { mcqCount: number; cqCount: number; totalCount: number }>;
  totalChapters: number;
  totalQuestions: number;
  mcqCount: number;
  cqCount: number;
};

export type ChapterEntity = {
  id: string;
  classId: string;
  className?: string;
  subjectId: string;
  subjectName?: string;
  chapterNumber: number;
  name: string;
  nameBn?: string;
  aliases?: string[];
  order: number;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
  mcqCount?: number;
  cqCount?: number;
  totalCount?: number;
};

export type ChapterDetail = ChapterEntity & {
  subject?: SubjectEntity | null;
  class?: AcademicClass | null;
  totalQuestions?: number;
  sampleQuestions?: Array<{ id: string; title: string; type?: string; difficulty?: string }>;
};

export type CurriculumStats = {
  totalClasses: number;
  activeClasses: number;
  totalSubjects: number;
  activeSubjects: number;
  totalChapters: number;
  activeChapters: number;
  totalQuestions: number;
  linkedQuestions: number;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  plan: "free" | "small" | "pro" | "ultra" | "diamond" | "standard";
  verified: boolean;
  paperCount: number;
  createdAt: string;
  updatedAt?: string;
};

export type AdminPaperItem = {
  id: string;
  name: string;
  subject: string;
  className: string;
  examType: string;
  duration: string;
  totalMarks: number;
  layout: "single" | "split";
  status: "draft" | "published" | "archived";
  questionsCount: number;
  mcqCount: number;
  cqCount: number;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  ownerPlan: "free" | "small" | "pro" | "ultra" | "diamond" | "standard";
  createdAt?: string;
  updatedAt?: string;
};

export type AdminDashboard = {
  totals: {
    users: number;
    papers: number;
    questions: number;
    sharedLinks: number;
    sharedVisits?: number;
    protectedSharedLinks?: number;
    openTickets: number;
    pendingPaymentRequests?: number;
    revenue: number;
  };
  plans: {
    free: number;
    small?: number;
    pro: number;
    ultra: number;
    diamond?: number;
    standard?: number;
  };
  system?: {
    nodeVersion: string;
    platform: string;
    uptimeSeconds: number;
    uptimeFormatted: string;
    memory: {
      rssMb: number;
      heapUsedMb: number;
      heapTotalMb: number;
      externalMb: number;
    };
    database: {
      status: "connected" | "disconnected";
      name: string;
      host: string;
    };
  };
  questionBankAnalytics?: {
    bySubject: Array<{
      subject: string;
      className: string;
      count: number;
      chapters: number;
      mcqCount: number;
      cqCount: number;
    }>;
    byType: {
      mcq: number;
      cq: number;
    };
    byDifficulty: {
      easy: number;
      medium: number;
      hard: number;
    };
    byNature: {
      theory: number;
      mathematical: number;
    };
  };
  popularPaperSubjects?: Array<{
    subject: string;
    count: number;
  }>;
  activityFeed?: Array<{
    id: string;
    type: "user_signup" | "paper_created" | "support_ticket" | "shared_link";
    title: string;
    subtitle: string;
    timestamp: string;
    badge?: string;
  }>;
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: "user" | "admin";
    plan: "free" | "small" | "pro" | "ultra" | "diamond" | "standard";
    createdAt: string;
  }>;
  recentTickets: Array<{
    id: string;
    userName: string;
    userEmail: string;
    subject: string;
    status: string;
    category: string;
    priority: string;
    replies: number;
    updatedAt: string;
  }>;
};

export type SharedLink = {
  id: string;
  token?: string;
  paperId?: string;
  paperName?: string;
  subject?: string;
  className?: string;
  url: string;
  mode: "view_only" | "download_pdf" | string;
  protected: boolean;
  visits: number;
  createdAt?: string;
};

export type PublicSharedPaperResponse = {
  isProtected: boolean;
  paperName?: string;
  subject?: string;
  className?: string;
  mode?: "view_only" | "download_pdf";
  visits?: number;
  paper?: Paper;
};

export type QuestionImportResult = {
  totalReceived: number;
  inserted: number;
  updated: number;
  skipped: number;
  errors: Array<{ index: number; title?: string; error: string }>;
  sampleInserted: Array<{ id: string; title: string; type: string; subject: string; className: string }>;
};

export type PaymentOption = {
  id: string;
  title: string;
  subtitle: string;
  number: string;
  instruction?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type PaymentRequestStatus = "pending" | "approved" | "rejected";

export type PaymentRequest = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  planCode: "small" | "pro" | "ultra" | "diamond" | "standard";
  planName: string;
  amount: number;
  paymentOptionId: string;
  paymentOptionTitle: string;
  paymentOptionSubtitle: string;
  paymentOptionNumber: string;
  transactionId: string;
  senderNumber?: string;
  customerNote?: string;
  status: PaymentRequestStatus;
  adminNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt?: string;
  user?: AdminUser | null;
  userPaperCount?: number;
};

// ─── STUDENT MODULE TYPES ──────────────────────────────────────────────────

export type StudentProfile = {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  studentRoll?: string;
  institutionId?: string;
  institutionName: string;
  classId?: string;
  className: string;
  section?: string;
  academicSession?: string;
  enrolledSubjects: string[];
  guardianName?: string;
  guardianPhone?: string;
  leaderboardOptIn?: boolean;
  enrollments: Array<{
    id: string;
    institutionName: string;
    className: string;
    section: string;
    academicSession: string;
    status: string;
    enrolledAt: string;
  }>;
};

export type StudentExamCard = {
  id: string;
  title: string;
  description?: string;
  subjectName: string;
  className: string;
  section?: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  scheduledStart: string;
  scheduledEnd: string;
  status?: string;
  state: "upcoming" | "available" | "in_progress" | "submitted" | "results_ready" | "closed";
  resultsPublished: boolean;
  attemptId?: string;
  score?: number | null;
  obtainedMarks?: number | null;
  attemptStatus?: string;
};

export type StudentStreakAndStanding = {
  currentStreakDays: number;
  longestStreakDays: number;
  solvedTodayCount: number;
  totalActiveDaysLast14: number;
  leaderboardOptIn: boolean;
  batchStanding?: {
    cohortSize: number;
    percentile: number;
    studentAvgPercent: number;
    batchAvgPercent: number;
    className: string;
  } | null;
};

export type StudentDashboardData = {
  student: {
    name: string;
    studentRoll?: string;
    classId?: string;
    className: string;
    section?: string;
    institutionName: string;
  };
  exams: {
    active: StudentExamCard[];
    upcoming: StudentExamCard[];
    completed: StudentExamCard[];
  };
  masteryOverview: {
    totalSkillsTracked: number;
    strongEvidenceCount: number;
    developingCount: number;
    needsPracticeCount: number;
    insufficientDataCount: number;
  };
  dailySprint?: {
    dueMistakeCount: number;
    unresolvedMistakeCount: number;
    masteredMistakeCount: number;
    averageRetention: number;
  };
  streakAndStanding?: StudentStreakAndStanding;
  recommendations: Array<{
    type: string;
    subjectId: string;
    subjectName: string;
    chapterId?: string;
    chapterName?: string;
    title: string;
    objective: string;
    recommendedQuestionIds: string[];
  }>;
};

export type AttemptQuestionOption = {
  id: string;
  label: string;
  text: string;
};

export type AttemptQuestion = {
  questionId: string;
  originalOrder: number;
  shuffledOrder: number;
  type: "mcq" | "cq" | "both";
  nature?: "theory" | "mathematical";
  title: string;
  subtitle?: string;
  imageUrl?: string;
  marks: number;
  options: AttemptQuestionOption[];
  subQuestions?: Array<{
    id: string;
    label: string;
    text: string;
    marks: number;
  }>;
};

export type AttemptStudentResponse = {
  questionId: string;
  selectedOptionId?: string;
  selectedOptionIndex?: number;
  confidence?: "very_confident" | "somewhat_confident" | "guessing";
  textAnswer?: string;
  cqAnswers?: Array<{
    partLabel: string;
    textAnswer: string;
    imageUrl?: string;
    marksAwarded?: number;
    maxMarks: number;
    teacherComments?: string;
    missingComponents?: string[];
  }>;
  isFlagged?: boolean;
};

export type ExamAttemptClient = {
  id: string;
  assignmentId: string;
  studentName: string;
  startedAt: string;
  expiresAt: string;
  status: "in_progress" | "submitted" | "evaluating" | "graded" | "published";
  remainingSeconds: number;
  questions: AttemptQuestion[];
  responses: AttemptStudentResponse[];
};

export type ExamResultQuestion = {
  questionId: string;
  type: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  marks: number;
  marksAwarded: number;
  options: AttemptQuestionOption[];
  selectedOptionId?: string;
  selectedOptionIndex?: number;
  confidence?: "very_confident" | "somewhat_confident" | "guessing";
  correctOptionId: string;
  correctOptionIndex: number;
  isCorrect?: boolean;
  explanation?: string;
  cqAnswers?: Array<{
    partLabel: string;
    textAnswer: string;
    marksAwarded?: number;
    maxMarks: number;
    teacherComments?: string;
    missingComponents?: string[];
  }>;
  teacherFeedback?: string;
  subQuestions?: any[];
};

export type ExamResultData = {
  published: boolean;
  message?: string;
  assignmentTitle?: string;
  subjectName?: string;
  className?: string;
  totalScore?: number;
  maxPossibleScore?: number;
  percentage?: number;
  passMarks?: number;
  isPassed?: boolean;
  submittedAt?: string;
  teacherNotes?: string;
  questions?: ExamResultQuestion[];
};

export type StudentLearningProfileData = {
  hasSufficientData: boolean;
  totalSkillsTracked: number;
  subjects: Array<{
    subjectId: string;
    skillsCount: number;
    masteredCount: number;
    developingCount: number;
    needsPracticeCount: number;
    skills: Array<{
      id: string;
      chapterId: string;
      skillOrTopic: string;
      masteryProbability: number;
      totalAttempts: number;
      correctAttempts: number;
      status: "insufficient_data" | "needs_practice" | "developing" | "strong_evidence";
      confidence: number;
      lastAssessedAt: string;
    }>;
  }>;
  misconceptionsSummary: {
    totalDetected: number;
    unresolved: number;
  };
  empiricalMetrics?: {
    sampleSize: number;
    brierScore: number | null;
    logLoss: number | null;
    accuracy: number | null;
    calibratedQuestionsCount: number;
  } | null;
};

export type StudentMisconceptionItem = {
  id: string;
  code: string;
  name: string;
  subjectId: string;
  occurrenceCount: number;
  status: "detected" | "confirmed_by_teacher" | "rejected_by_teacher" | "resolved";
  detectedAt: string;
  teacherNotes?: string;
};

export type PracticeQuestionItem = {
  questionId: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  type?: "mcq" | "cq" | "both";
  options: string[];
  correctIndex: number;
  explanation?: string;
  difficulty: "easy" | "medium" | "hard";
  nature?: "theory" | "mathematical";
  chapterName?: string;
  userAnswerIndex?: number;
  isCorrect?: boolean;
  confidence?: "very_confident" | "somewhat_confident" | "guessing";
  timeSpentSeconds?: number;
  cqSelfScore?: number;
  cqMaxMarks?: number;
  cqSelfNotes?: string;
  subQuestions?: any[];
};

export type QuestionDetailAndSimilarData = {
  question: {
    id: string;
    title: string;
    subtitle?: string;
    imageUrl?: string;
    type: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    chapter?: string;
    subject?: string;
    subQuestions?: any[];
  };
  similarQuestions: Array<{
    id: string;
    title: string;
    subtitle?: string;
    imageUrl?: string;
    type: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    chapter?: string;
  }>;
};

export type PracticeSessionData = {
  id: string;
  type: string;
  subjectId: string;
  subjectName: string;
  chapterName?: string;
  title: string;
  objective: string;
  questions: PracticeQuestionItem[];
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  completed: boolean;
  startedAt: string;
  completedAt?: string;
};

export type QuestionIssueReport = {
  id: string;
  questionId: string;
  assignmentId?: string;
  reason: string;
  explanation: string;
  status: "submitted" | "under_review" | "accepted" | "rejected" | "resolved";
  teacherResolutionNote?: string;
  policyAction?: string;
  resolvedAt?: string;
  createdAt: string;
};

export type TeacherAssignmentItem = {
  id: string;
  paperId: string;
  title: string;
  description?: string;
  className: string;
  section?: string;
  subjectName: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  scheduledStart: string;
  scheduledEnd: string;
  entryKey?: string;
  shareToken?: string;
  paper?: Paper;
  status: string;
  resultsPublished: boolean;
  totalAttempts: number;
  submittedCount: number;
  pendingEvaluationCount: number;
  createdAt: string;
};

export type QuestionMistakeStat = {
  questionId: string;
  order: number;
  title: string;
  type: string;
  marks: number;
  chapterName: string;
  explanation: string;
  correctOption: string;
  correctOptionLabel: string;
  totalEligible: number;
  answeredCount: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  mistakePercentage: number;
  correctPercentage: number;
  mostCommonDistractor?: string | null;
};

export type ConceptWeaknessStat = {
  concept: string;
  questionCount: number;
  totalMistakes: number;
  errorRate: number;
  severity: "critical" | "moderate" | "low";
  recommendation: string;
};

export type ScoreDistributionStat = {
  label: string;
  range: string;
  count: number;
  color: string;
};

export type StudentMistakeDetail = {
  questionId: string;
  questionTitle: string;
  chapterName: string;
  studentAnswer: string;
  correctAnswer: string;
  explanation: string;
};

export type StudentMLRecommendation = {
  concept: string;
  mistakeCount: number;
  priority: "High Priority" | "Medium Priority";
  advice: string;
  remediation: string;
};

export type StudentMistakeAnalysisItem = {
  attemptId: string;
  studentId: string;
  studentName: string;
  studentRoll: string;
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  status: string;
  submittedAt?: string;
  mistakeCount: number;
  mistakes: StudentMistakeDetail[];
  weakConcepts: string[];
  mlRecommendations: StudentMLRecommendation[];
  bktMastery: "strong_evidence" | "developing" | "needs_practice";
};

export type ExamAnalyticsData = {
  assignment: {
    id: string;
    title: string;
    subjectName: string;
    className: string;
    section?: string;
    durationMinutes: number;
    totalMarks: number;
    passMarks: number;
    scheduledStart: string;
    scheduledEnd: string;
    entryKey: string;
    shareToken: string;
    resultsPublished: boolean;
  };
  overview: {
    totalParticipants: number;
    submittedCount: number;
    inProgressCount: number;
    avgScore: number;
    highestScore: number;
    lowestScore: number;
    passCount: number;
    failCount: number;
    passRate: number;
  };
  mostMissedQuestions: QuestionMistakeStat[];
  conceptWeaknesses: ConceptWeaknessStat[];
  scoreDistribution: ScoreDistributionStat[];
  studentMistakeAnalysis: StudentMistakeAnalysisItem[];
};

export type PublicExamDetails = {
  id: string;
  title: string;
  description?: string;
  className: string;
  section?: string;
  subjectName: string;
  academicSession: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  questionCount: number;
  scheduledStart: string;
  scheduledEnd: string;
  requiresEntryKey: boolean;
  isExpired: boolean;
  isUpcoming: boolean;
  isAvailable: boolean;
  status: string;
};

// ─── Student Learning Intelligence Types ───────────────────────────────────

export type KnowledgeGraphNode = {
  id: string;
  name: string;
  subjectId: string;
  chapterId: string;
  boardWeightage: number;
  bloomLevel: string;
  bktProbability: number;
  status: "strong_evidence" | "developing" | "needs_practice" | "untested";
  totalAttempts: number;
  isBottleneck: boolean;
  bottleneckReason?: string;
  prerequisites: string[];
  coreRuleSummary?: string;
  tier1Hint?: string;
};

export type KnowledgeGraphLink = {
  source: string;
  target: string;
};

export type KnowledgeGraphData = {
  subjectId: string;
  subjectName: string;
  overallMastery: number;
  nodes: KnowledgeGraphNode[];
  links: KnowledgeGraphLink[];
  criticalBottlenecks: Array<{
    topicId: string;
    topicName: string;
    failingPrerequisiteId: string;
    failingPrerequisiteName: string;
    prerequisiteMastery: number;
  }>;
};

export type MistakeVaultItem = {
  id: string;
  studentId: string;
  questionId: string;
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
  topic: string;
  questionTitle: string;
  questionSubtitle?: string;
  imageUrl?: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  difficulty?: "easy" | "medium" | "hard";
  studentAnswerIndex: number;
  studentConfidence?: "very_confident" | "somewhat_confident" | "guessing";
  errorCategory: "conceptual_void" | "misconception_trap" | "calculation_slip" | "pacing_rush";
  cognitiveReason: string;
  sourceType: "exam" | "practice";
  sourceId: string;
  consecutiveSuccessCount: number;
  intervalDays: number;
  nextReviewDate: string;
  memoryStability: number;
  fsrsDifficulty?: number;
  lapses?: number;
  status: "unresolved" | "learning" | "mastered";
  lastReviewedAt?: string;
  retentionPercent: number;
  isDecayWarning: boolean;
  daysElapsed: number;
  isDue: boolean;
};

export type MistakeVaultData = {
  totalCount: number;
  unresolvedCount: number;
  learningCount: number;
  masteredCount: number;
  dueTodayCount: number;
  averageRetention: number;
  items: MistakeVaultItem[];
};

export type RevisionRoadmapData = {
  studentId: string;
  generatedAt: string;
  priorityMatrix: {
    criticalVulnerabilities: Array<{
      topicId: string;
      topicName: string;
      subjectId: string;
      boardWeightage: number;
      masteryPercent: number;
      priorityScore: number;
    }>;
    quickWins: Array<{
      topicId: string;
      topicName: string;
      subjectId: string;
      boardWeightage: number;
      masteryPercent: number;
      priorityScore: number;
    }>;
    prerequisiteBottlenecks: Array<{
      topicId: string;
      topicName: string;
      blockedTopicName: string;
      masteryPercent: number;
    }>;
    examReadyStrengths: Array<{
      topicId: string;
      topicName: string;
      masteryPercent: number;
    }>;
  };
  sevenDayPlan: Array<{
    dayNumber: number;
    dayLabel: string;
    focusType: "critical_gap" | "prerequisite_fix" | "quick_win" | "mistake_vault" | "comprehensive_test";
    title: string;
    description: string;
    estimatedMinutes: number;
    targetTopicId?: string;
    targetTopicName?: string;
    subjectId: string;
    chapterId?: string;
    recommendedQuestionIds: string[];
    completed: boolean;
  }>;
};

export type ExamReadinessData = {
  studentId: string;
  scopedSubjects?: string[];
  activeSubjectFilter?: string;
  overallReadinessIndex: number;
  projectedExamScore: number;
  projectedGrade: "A+" | "A" | "A-" | "B" | "C" | "D" | "F";
  gradePoint: number;
  syllabusCoveragePercent: number;
  totalTopicsEvaluated: number;
  masteredTopicsCount: number;
  laggingTopicsCount: number;
  criticalLaggingTopics: Array<{
    topicId: string;
    topicName: string;
    subjectId?: string;
    subjectName: string;
    boardWeightage: number;
    currentMastery: number;
    projectedGainIfMastered: number;
  }>;
  simulation?: {
    simulatedScore: number;
    simulatedGrade: "A+" | "A" | "A-" | "B" | "C" | "D" | "F";
    simulatedGradePoint: number;
    scoreBoost: number;
  };
};

export type SocraticTutorResponse = {
  reply: string;
  guidingQuestion: string;
  hintLevelUsed: "socratic" | "step_by_step";
  poweredBy: "gemini" | "grounded_fallback";
};

export type CQEvaluateResponse = {
  estimatedScore: number;
  maxMarks: number;
  suggestedRatio: number;
  feedback: string;
  matchedPoints: string[];
  missingPoints: string[];
  poweredBy: "gemini" | "rubric_matcher";
};

export type GuardianDigestData = {
  generatedAt: string;
  studentName: string;
  className: string;
  guardianName: string;
  guardianPhone: string;
  periodDays: number;
  weeklyQuestionsSolved: number;
  weeklyAccuracyPercent: number;
  currentStreakDays: number;
  projectedBoardScore: number;
  projectedGrade: string;
  dueMistakesCount: number;
  averageRetentionPercent: number;
  topFocusTopic: string;
  shareableTextEn: string;
  shareableTextBn: string;
};

export type ExamAutopsyItem = {
  questionId: string;
  questionNumber: number;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  options: string[];
  correctIndex: number;
  studentAnswerIndex: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
  confidence?: "very_confident" | "somewhat_confident" | "guessing";
  isHighConfidenceError?: boolean;
  cognitiveError?: {
    category: "conceptual_void" | "misconception_trap" | "calculation_slip" | "pacing_rush";
    categoryLabel: string;
    reason: string;
    pedagogicalAdvice: string;
  };
  socraticHints: {
    tier1Concept: string;
    tier2Method: string;
    tier3Resolution: string;
  };
  distractorAnalysis?: {
    chosenOptionText: string;
    trapExplanation: string;
  };
};

export type ExamAutopsyData = {
  assignmentId: string;
  examTitle: string;
  totalQuestions: number;
  correctCount: number;
  accuracyPercent: number;
  timeEfficiency: {
    totalSeconds: number;
    averageSecondsPerQuestion: number;
    rushedQuestionsCount: number;
  };
  staminaAnalysis?: {
    firstHalfAccuracy: number;
    secondHalfAccuracy: number;
    firstHalfAvgSeconds: number;
    secondHalfAvgSeconds: number;
    fatigueDetected: boolean;
    summary: string;
  };
  errorDistribution: {
    conceptualVoid: number;
    misconceptionTrap: number;
    calculationSlip: number;
    pacingRush: number;
  };
  questions: ExamAutopsyItem[];
};




