export type Board = 'CBSE' | 'ICSE' | 'IGCSE';
export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type UserRole = 'STUDENT' | 'TEACHER' | 'SUPER_ADMIN';

export type PlanTier = 'FREE' | 'LITE' | 'PLUS' | 'GOLD' | 'TRIAL';
export type SubscriptionStatus = 'NONE' | 'PENDING_VERIFICATION' | 'ACTIVE' | 'EXPIRED' | 'REVOKED';

export type LevelNode = 'FOUNDATION' | 'CONCEPT' | 'EXAM_READY' | 'OLYMPIAD';

export interface Learner {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  parentName?: string;
  parentEmail?: string;
  parentPin?: string;
  board: Board;
  grade: Grade;
  role: UserRole;
  isActive: boolean;
  createdAt: string;

  // Geographic & School Context
  country?: string;
  city?: string;
  schoolName?: string;

  // Quota & Gate enforcement
  quizzesCompletedCount: number;
  levelsCompletedCount: number;
  hasActiveSubscription?: boolean;
  activePlan?: 'LITE' | 'PLUS' | 'GOLD' | 'TRIAL' | null;
  subscriptionExpiresAt?: string | null;
  subscriptionId?: string | null;
  activeSub?: any;

  // Class Change Governance
  classChangesUsedPremium: number; // Max 1 during active premium
  classChangesUsedPostExpiry: number; // Max 1 post-expiry

  // Gamification & Referral
  referralCode: string;
  referredBy?: string;
  referralQualified: boolean; // Becomes true after 1st quiz
  lastSpinTimestampUtc?: string; // 24-hr UTC cooldown

  // Streaks
  currentStreakDays: number;
  longestStreakDays: number;
  lastStudyDate?: string;
  streakFreezesAvailable: number;

  // Real-time coin cache (source of truth is ledger)
  coinBalance: number;
  avatarFrame?: string;
  doubleCoinUntil?: string | null;
  activeTitle?: string | null;
  unlockedCosmeticsJson?: string | null;

  // AI Quota & Cap
  dailyAiMessagesUsed?: number;
  lastAiMessageDateUtc?: string;
  bonusAiMessages?: number;

  // Metadata
  metadataJson?: string;
}

export interface Subscription {
  id: string;
  learnerId: string;
  planTier: 'LITE' | 'PLUS' | 'GOLD' | 'TRIAL';
  status: SubscriptionStatus;
  paymentMethod: 'UPI_QR' | 'ACODE_SCHOLARSHIP' | 'ADMIN_TRIAL' | 'CONCEPT_BOOSTER_AUTO';
  utrReference?: string;
  payerUpiId?: string;
  amountInr: number;
  durationDays: number;
  startsAt?: string;
  expiresAt?: string;
  verifiedByAdmin?: string;
  verifiedAt?: string;
  createdAt: string;
  invoiceNumber?: string;
}

export type CoinTransactionType = 'CREDIT' | 'DEBIT';

export type CoinReasonCode =
  | 'LEVEL_COMPLETED_REWARD' // +25
  | 'QUIZ_PERFECT_SCORE' // +10
  | 'REFERRAL_SIGNUP_QUALIFIED' // +40 to referrer
  | 'DAILY_SPIN_WHEEL' // +2, +3, +5, +40
  | 'QOTD_COMPLETION' // +1
  | 'POKEMON_GUESS_REWARD' // +1
  | 'MALL_PURCHASE' // -X
  | 'GIFT_STORE_REDEMPTION' // -X
  | 'MISTAKE_VAULT_MASTERY' // +10
  | 'QUIZ_DUEL_WIN' // +X
  | 'QUIZ_DUEL_ENTRY' // -X
  | 'LEAGUE_PROMOTION_REWARD' // +25, +50, +100
  | 'DAILY_QUESTS_COMPLETE' // +20
  | 'STREAK_FREEZE_PURCHASE' // -50
  | 'ADMIN_ADJUSTMENT'; // +/-X

export interface MistakeVaultEntry {
  id: string;
  learnerId: string;
  questionId: string;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  chosenOptionIndex: number;
  explanation: string;
  subjectId: string;
  board: string;
  grade: number;
  chapterId?: string;
  mistakeCount: number;
  consecutiveCorrect: number;
  isMastered: boolean;
  lastAttemptedAt: string;
  masteredAt?: string;
}

export interface QuizDuel {
  id: string;
  challengerId: string;
  challengerName: string;
  opponentId: string;
  opponentName: string;
  subjectId: string;
  wagerCoins: number;
  winnerId: string | null;
  challengerScore: number;
  opponentScore: number;
  status: 'COMPLETED' | 'IN_PROGRESS';
  createdAt: string;
  roomCode?: string;
  isFriendChallenge?: boolean;
}

export interface DailyQuest {
  id: 'QUIZ_PLAY' | 'DUEL_PLAY' | 'VAULT_PRACTICE';
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  rewardCoins: number;
  completed: boolean;
  claimed: boolean;
  iconName: string;
}

export interface DailyQuestState {
  dateKey: string;
  quests: DailyQuest[];
  allCompletedBonusClaimed: boolean;
  streakFreezeEquipped: boolean;
  streakFreezeCount: number;
}

export interface ParentWeeklyReport {
  learnerName: string;
  grade: number;
  board: string;
  weeklyQuizzesCount: number;
  weeklyQuestionsSolved: number;
  weeklyAccuracyPercent: number;
  weeklyCoinsEarned: number;
  currentStreakDays: number;
  leagueTier: ScholarLeagueTier;
  leagueRank: number;
  topSubject: string;
  weakAreaToFocus: string;
  novaFeedback: string;
  generatedDate: string;
}

export type ScholarLeagueTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'DIAMOND';

export interface ScholarLeagueStanding {
  learnerId: string;
  learnerName: string;
  tier: ScholarLeagueTier;
  weeklyCoinsEarned: number;
  rank: number;
  avatarFrame?: string | null;
  isCurrentUser?: boolean;
}

export interface CoinLedgerEntry {
  entryId: string;
  learnerId: string;
  amount: number;
  transactionType: CoinTransactionType;
  reasonCode: CoinReasonCode;
  balanceAfter: number;
  metadata?: Record<string, any>;
  timestampUtc: string;
  signatureHash: string;
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  grades: Grade[];
  boards: Board[];
}

export interface CourseLevel {
  id: string;
  subjectId: string;
  board: Board;
  grade: Grade;
  node: LevelNode;
  title: string;
  description: string;
  questionCount: number;
  estimatedMinutes: number;
  topics: string[];
}

export interface Question {
  id: string;
  board: Board;
  grade: Grade;
  subjectId: string;
  levelNode: LevelNode;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topicTag: string;
  chapterId?: string;
  source?: 'GEMINI_LIVE' | 'CURATED_OFFLINE';
}

export interface QuizAttempt {
  id: string;
  learnerId: string;
  subjectId: string;
  levelNode: LevelNode;
  board: Board;
  grade: Grade;
  totalQuestions: number;
  correctCount: number;
  accuracyPercent: number;
  totalDurationSeconds: number;
  antiCheatPassed: boolean;
  completedAt: string;
}

export interface LevelProgress {
  learnerId: string;
  board: Board;
  grade: Grade;
  subjectId: string;
  levelNode: LevelNode;
  isCompleted: boolean;
  bestScorePercent: number;
  coinRewardClaimed: boolean;
  completedAt?: string;
  calendarYear: number;
}

export type CertificateType = 'LEVEL_MASTERY' | 'ANNUAL_MASTER';

export interface Certificate {
  certificateId: string;
  learnerId: string;
  learnerName: string;
  certificateType: CertificateType;
  board: Board;
  grade: Grade;
  subjectName?: string;
  levelName?: string;
  academicYear: string;
  issuedAt: string;
  verificationToken: string;
}

export interface ACode {
  code: string; // 'AL-XXXX-XXXX'
  planTier: 'LITE' | 'PLUS' | 'GOLD';
  durationDays: number;
  isRedeemed: boolean;
  redeemedBy?: string;
  redeemedAt?: string;
  createdBy: string;
  expiresAt: string;
  createdAt: string;
  maxUses?: number;
  usedCount?: number;
  usesRemaining?: number;
}

export interface Friendship {
  id: string;
  requesterId: string;
  receiverId: string;
  requesterName: string;
  receiverName: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'BLOCKED';
  createdAt: string;
}

export interface StudentPackMessage {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  content: string;
  flaggedForReview: boolean;
  flagReason?: string;
  isDelivered: boolean;
  sentAt: string;
}

export interface GiftRequest {
  id: string;
  learnerId: string;
  learnerName: string;
  itemTitle: string;
  coinsCost: number;
  shippingAddress: string;
  contactPhone: string;
  status: 'PENDING_APPROVAL' | 'APPROVED_DISPATCHED' | 'REJECTED' | 'ORDERED' | 'SHIPPED' | 'DELIVERED';
  adminNotes?: string;
  voucherCode?: string;
  trackingId?: string;
  courierName?: string;
  isPhysical?: boolean;
  requestedAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestampUtc: string;
  actorEmail: string;
  actionType: string;
  targetId: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  details: string;
}

export interface ScholarshipAwardRank {
  learnerId: string;
  learnerName: string;
  learnerEmail?: string;
  accuracy: number;
  coins: number;
  acode: string;
  awardedAt: string;
}

export interface ScholarshipAwards {
  first?: ScholarshipAwardRank;
  second?: ScholarshipAwardRank;
  third?: ScholarshipAwardRank;
}

export interface Scholarship {
  id: string;
  title: string;
  description: string;
  targetQuizCount: number;
  rewardCoins: number;
  durationDays: number;
  targetGrade?: number | 'ALL';
  targetBoard?: Board | 'ALL';
  badgeTitle?: string;
  maxRecipients?: number; // 0 for unlimited
  claimedCount: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  acode?: string;
  awards?: ScholarshipAwards;
  awardsJson?: string;
}

export interface ScholarshipClaim {
  id: string;
  scholarshipId: string;
  scholarshipTitle?: string;
  learnerId: string;
  learnerName?: string;
  learnerEmail?: string;
  coinsAwarded: number;
  claimedAt: string;
  accuracy?: number;
  awardedRank?: '1st' | '2nd' | '3rd' | 'PARTICIPANT';
  acodeAwarded?: string;
}

export interface SystemMetrics {
  totalLearners: number;
  activeSubscriptions: number;
  pendingVerifications: number;
  totalCoinVolume: number;
  quizzesCompleted24h: number;
  offlineFallbackHits: number;
}

export interface QuizReportQuestionDetail {
  questionId: string;
  questionText: string;
  options: string[];
  chosenIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  topicTag: string;
  explanation: string;
}

export interface QuizReportDetail {
  quizTitle: string;
  board: Board;
  grade: Grade;
  subjectId: string;
  levelNode: LevelNode;
  score: number;
  totalQuestions: number;
  accuracyPercent: number;
  passed: boolean;
  coinsEarned: number;
  antiCheatPassed: boolean;
  timeSpentSeconds: number;
  masteredTopics: string[];
  weakTopics: string[];
  aiTutorFeedback: string;
  completedAt: string;
  questions: QuizReportQuestionDetail[];
}

export interface MailboxMessage {
  id: string;
  learnerId: string;
  sender: 'NOVA_AI' | 'ACADEMIC_LEVEL' | 'SYSTEM';
  senderName: string;
  senderAvatar?: string;
  subject: string;
  preview: string;
  body: string;
  category: 'QUIZ_REPORT' | 'ACHIEVEMENT' | 'SYSTEM' | 'REWARD' | 'NOVA_NOTE';
  isRead: boolean;
  isStarred?: boolean;
  createdAt: string;
  quizReport?: QuizReportDetail;
  quizActionSubject?: string;
  isCuteNote?: boolean;
}
