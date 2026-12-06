import { Learner, Board, Grade, Subscription, GiftRequest, CoinLedgerEntry, QuizAttempt, LevelProgress, Certificate, Friendship, StudentPackMessage, Scholarship, ScholarshipClaim, MailboxMessage } from '../types';

const BASE_URL = '/api';

export class ApiClient {
  private static getAdminToken(): string {
    if (typeof window === 'undefined') return '';
    try {
      return sessionStorage.getItem('al_admin_token') || localStorage.getItem('al_admin_token') || '';
    } catch {
      return '';
    }
  }

  private static getStudentToken(): string {
    if (typeof window === 'undefined') return '';
    try {
      return localStorage.getItem('al_student_token') || sessionStorage.getItem('al_student_token') || '';
    } catch {
      return '';
    }
  }

  private static adminHeaders(adminEmail?: string): Record<string, string> {
    const token = this.getAdminToken();
    const passkey = typeof window !== 'undefined'
      ? (sessionStorage.getItem('al_admin_passkey') || localStorage.getItem('al_admin_passkey') || '')
      : '';
    const email = adminEmail || (typeof window !== 'undefined'
      ? (sessionStorage.getItem('al_admin_email') || localStorage.getItem('al_admin_email') || '')
      : '');
    return {
      ...(email ? { 'x-admin-email': email } : {}),
      ...(token ? { 'x-admin-token': token } : {}),
      ...(passkey ? { 'x-admin-passkey': passkey } : {})
    };
  }

  public static getAuthHeaders(): Record<string, string> {
    const adminToken = this.getAdminToken();
    const studentToken = this.getStudentToken();
    const adminPasskey = typeof window !== 'undefined'
      ? (sessionStorage.getItem('al_admin_passkey') || localStorage.getItem('al_admin_passkey') || '')
      : '';
    const adminEmail = typeof window !== 'undefined'
      ? (sessionStorage.getItem('al_admin_email') || localStorage.getItem('al_admin_email') || '')
      : '';
    return {
      'Content-Type': 'application/json',
      ...(adminToken ? { 'x-admin-token': adminToken } : {}),
      ...(adminPasskey ? { 'x-admin-passkey': adminPasskey } : {}),
      ...(adminEmail ? { 'x-admin-email': adminEmail } : {}),
      ...(studentToken ? { 'x-session-token': studentToken } : {})
    };
  }

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const adminToken = this.getAdminToken();
    const studentToken = this.getStudentToken();
    const adminPasskey = typeof window !== 'undefined'
      ? (sessionStorage.getItem('al_admin_passkey') || localStorage.getItem('al_admin_passkey') || '')
      : '';
    const adminEmail = typeof window !== 'undefined'
      ? (sessionStorage.getItem('al_admin_email') || localStorage.getItem('al_admin_email') || '')
      : '';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(adminToken ? { 'x-admin-token': adminToken } : {}),
      ...(adminPasskey ? { 'x-admin-passkey': adminPasskey } : {}),
      ...(adminEmail ? { 'x-admin-email': adminEmail } : {}),
      ...(studentToken ? { 'x-session-token': studentToken } : {}),
      ...((options.headers as Record<string, string>) || {})
    };

    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}: Request failed`);
    }
    return data as T;
  }

  // ==========================================
  // Authentication
  // ==========================================
  public static async register(params: {
    fullName: string;
    email: string;
    password?: string;
    board: Board;
    grade: Grade;
    parentName?: string;
    parentPin?: string;
    referredByCode?: string;
    planTier?: string;
    utrReference?: string;
    accountType?: 'STUDENT' | 'TEACHER';
    schoolName?: string;
  }): Promise<{ success: boolean; learner: Learner; token: string }> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public static async login(email: string, password?: string): Promise<{ success: boolean; learner: Learner; token: string; activeSub?: Subscription | null }> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  public static async getMe(learnerId?: string, email?: string): Promise<{ success: boolean; learner: Learner; activeSub?: Subscription | null }> {
    const query = learnerId ? `?learnerId=${encodeURIComponent(learnerId)}` : `?email=${encodeURIComponent(email || '')}`;
    return this.request(`/auth/me${query}`);
  }

  public static async logout(): Promise<{ success: boolean }> {
    try {
      return await this.request('/auth/logout', { method: 'POST' });
    } catch {
      return { success: true };
    }
  }

  public static async deleteMyAccount(confirmation?: string): Promise<{ success: boolean; message: string }> {
    return this.request('/auth/delete-account', {
      method: 'POST',
      body: JSON.stringify({ confirmation })
    });
  }

  public static async requestPublicAccountDeletion(payload: {
    emailOrPhone: string;
    learnerName?: string;
    parentPin?: string;
    password?: string;
    reason?: string;
  }): Promise<{ success: boolean; referenceId?: string; message: string; immediate?: boolean }> {
    return this.request('/public/request-account-deletion', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  // ==========================================
  // Student Actions & Quotas
  // ==========================================
  public static async getStudent(id: string): Promise<{
    success: boolean;
    learner: Learner;
    activeSub: Subscription | null;
    pendingSub: Subscription | null;
  }> {
    return this.request(`/students/${id}`);
  }

  public static async updateCurriculum(id: string, board: Board, grade: Grade): Promise<{ success: boolean; learner: Learner }> {
    return this.request(`/students/${id}/curriculum`, {
      method: 'PATCH',
      body: JSON.stringify({ board, grade })
    });
  }

  public static async updateStudentProgressCounters(
    id: string,
    counters: { quizzesCompletedCount?: number; levelsCompletedCount?: number }
  ): Promise<{ success: boolean; learner?: Learner }> {
    return this.request(`/students/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(counters)
    });
  }

  public static async updateAvatarFrame(
    id: string,
    avatarFrame: string
  ): Promise<{ success: boolean; learner?: Learner }> {
    return this.request(`/students/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ avatarFrame })
    });
  }

  public static async spinWheel(id: string): Promise<{
    success: boolean;
    coinsWon: number;
    newBalance: number;
    isJackpot: boolean;
  }> {
    return this.request(`/students/${id}/spin`, {
      method: 'POST'
    });
  }

  // ==========================================
  // Quiz Attempts & Progress Tracking
  // ==========================================
  public static async recordQuizAttempt(attempt: QuizAttempt): Promise<{
    success: boolean;
    attemptId: string;
    quizzesCompletedCount: number;
    referralBonusAwarded?: boolean;
  }> {
    return this.request('/quizzes/attempt', {
      method: 'POST',
      body: JSON.stringify({
        learnerId: attempt.learnerId,
        board: attempt.board,
        grade: attempt.grade,
        subjectId: attempt.subjectId,
        levelNode: attempt.levelNode,
        score: attempt.correctCount,
        maxScore: attempt.totalQuestions,
        passed: attempt.accuracyPercent >= 70,
        totalDurationSeconds: attempt.totalDurationSeconds,
        antiCheatPassed: attempt.antiCheatPassed
      })
    });
  }

  public static async recordLevelProgress(progress: LevelProgress): Promise<{
    success: boolean;
    progressId: string;
    newlyCompleted: boolean;
  }> {
    return this.request('/progress/level', {
      method: 'POST',
      body: JSON.stringify({
        learnerId: progress.learnerId,
        board: progress.board,
        grade: progress.grade,
        subjectId: progress.subjectId,
        levelNode: progress.levelNode,
        accuracy: progress.bestScorePercent,
        passed: progress.isCompleted,
        bestScorePercent: progress.bestScorePercent,
        calendarYear: progress.calendarYear
      })
    });
  }

  public static async getLearnerProgress(learnerId: string): Promise<{
    success: boolean;
    progress: LevelProgress[];
    attempts: QuizAttempt[];
  }> {
    return this.request(`/progress/${learnerId}`);
  }

  // ==========================================
  // Certificates
  // ==========================================
  public static async issueCertificate(cert: Certificate): Promise<{
    success: boolean;
    certificateId: string;
  }> {
    return this.request('/certificates/issue', {
      method: 'POST',
      body: JSON.stringify(cert)
    });
  }

  public static async getCertificates(learnerId: string): Promise<{
    success: boolean;
    certificates: Certificate[];
  }> {
    return this.request(`/certificates/${learnerId}`);
  }

  // ==========================================
  // ACode Scholarships
  // ==========================================
  public static async redeemACode(learnerId: string, code: string): Promise<{
    success: boolean;
    message: string;
    subscription: Subscription;
  }> {
    return this.request('/acodes/redeem', {
      method: 'POST',
      body: JSON.stringify({ learnerId, code })
    });
  }

  // ==========================================
  // Payments
  // ==========================================
  public static async submitPayment(
    learnerId: string,
    tier: 'LITE' | 'PLUS' | 'GOLD',
    payerUpiId: string,
    utrReference?: string
  ): Promise<{ success: boolean; message: string; subscription: Subscription }> {
    return this.request('/payments/submit', {
      method: 'POST',
      body: JSON.stringify({ learnerId, tier, payerUpiId, utrReference })
    });
  }

  public static async getMySubscriptions(learnerId: string): Promise<{ success: boolean; subscriptions: Subscription[] }> {
    return this.request(`/payments/my-subscriptions?learnerId=${encodeURIComponent(learnerId)}`);
  }

  // ==========================================
  // Coins & Gift Store
  // ==========================================
  public static async transactCoins(
    learnerId: string,
    amount: number,
    transactionType: string,
    reasonCode: string,
    metadata?: any
  ): Promise<{ success: boolean; newBalance: number; entryId: string }> {
    return this.request('/coins/transact', {
      method: 'POST',
      body: JSON.stringify({ learnerId, amount, transactionType, reasonCode, metadata })
    });
  }

  public static async getCoinLedger(learnerId: string): Promise<{ success: boolean; entries: CoinLedgerEntry[] }> {
    return this.request(`/coins/${learnerId}/ledger`);
  }

  public static async redeemGift(params: {
    learnerId: string;
    level: number;
    brand: string;
    rsAmount: number;
    coinsCost: number;
    deliveryEmail: string;
    deliveryPhone: string;
    upiId?: string;
  }): Promise<{ success: boolean; reqId: string; newBalance: number; targetEmail: string; message: string }> {
    return this.request('/gifts/redeem', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public static async getMyGifts(learnerId: string): Promise<{ success: boolean; requests: GiftRequest[] }> {
    return this.request(`/gifts/my-requests?learnerId=${encodeURIComponent(learnerId)}`);
  }

  // ==========================================
  // StudentPacks — Real-Time Peer & Messaging
  // ==========================================
  public static async getDiscoverablePeers(learnerId: string): Promise<{ success: boolean; peers: Learner[] }> {
    return this.request(`/student-packs/peers?learnerId=${encodeURIComponent(learnerId)}`);
  }

  public static async getFriendships(learnerId: string): Promise<{ success: boolean; friends: Friendship[] }> {
    return this.request(`/student-packs/friends?learnerId=${encodeURIComponent(learnerId)}`);
  }

  public static async sendFriendRequest(requesterId: string, receiverId: string): Promise<{
    success: boolean;
    friendship?: Friendship;
    message: string;
  }> {
    return this.request('/student-packs/request', {
      method: 'POST',
      body: JSON.stringify({ requesterId, receiverId })
    });
  }

  public static async respondToFriendRequest(
    learnerId: string,
    friendshipId: string,
    action: 'ACCEPT' | 'DECLINE' | 'BLOCK'
  ): Promise<{ success: boolean; friendship?: Friendship; message: string }> {
    return this.request('/student-packs/respond', {
      method: 'POST',
      body: JSON.stringify({ learnerId, friendshipId, action })
    });
  }

  public static async getStudentMessages(learnerId: string, peerId: string): Promise<{ success: boolean; messages: any[] }> {
    return this.request(`/student-packs/messages?learnerId=${encodeURIComponent(learnerId)}&peerId=${encodeURIComponent(peerId)}`);
  }

  public static async sendStudentMessage(
    senderId: string,
    receiverId: string,
    content: string
  ): Promise<{ success: boolean; message: any; warning?: string }> {
    return this.request('/student-packs/message', {
      method: 'POST',
      body: JSON.stringify({ senderId, receiverId, content })
    });
  }

  // ==========================================
  // Super-Admin Control Plane
  // ==========================================
  public static async adminGetLearners(adminEmail: string): Promise<{
    success: boolean;
    learners: Learner[];
    activeSubscriptions: Subscription[];
    pendingSubscriptions: Subscription[];
  }> {
    return this.request('/admin/learners', {
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminGrantPremium(
    adminEmail: string,
    learnerId: string,
    tier: 'LITE' | 'PLUS' | 'GOLD',
    durationDays: number,
    note?: string
  ): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/learners/${learnerId}/grant-premium`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify({ tier, durationDays, note })
    });
  }

  public static async adminRevokePremium(
    adminEmail: string,
    learnerId: string
  ): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/learners/${learnerId}/revoke-premium`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminAdjustCoins(
    adminEmail: string,
    learnerId: string,
    amount: number,
    note?: string
  ): Promise<{ success: boolean; newBalance: number; message: string }> {
    return this.request(`/admin/learners/${learnerId}/adjust-coins`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify({ amount, note })
    });
  }

  public static async adminOverrideCurriculum(
    adminEmail: string,
    learnerId: string,
    board: Board,
    grade: Grade
  ): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/learners/${learnerId}/override-curriculum`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify({ board, grade })
    });
  }

  public static async adminResetLocks(adminEmail: string, learnerId: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/learners/${learnerId}/reset-locks`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminResetQuotas(adminEmail: string, learnerId: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/learners/${learnerId}/reset-quotas`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminToggleSuspend(adminEmail: string, learnerId: string): Promise<{ success: boolean; isActive: boolean }> {
    return this.request(`/admin/learners/${learnerId}/toggle-suspend`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminDeleteLearner(adminEmail: string, learnerId: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/learners/${learnerId}`, {
      method: 'DELETE',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async getPublicConfig(): Promise<{ success: boolean; config: any }> {
    return this.request('/config/public');
  }

  public static async adminGetSettings(adminEmail: string, group: string): Promise<{ success: boolean; group: string; data: any }> {
    return this.request(`/admin/settings/${group}`, {
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminUpdateSettings(adminEmail: string, group: string, data: any): Promise<{ success: boolean; message: string; data: any }> {
    return this.request(`/admin/settings/${group}`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify(data)
    });
  }

  public static async adminGetPaymentsQueue(adminEmail: string): Promise<{ success: boolean; subscriptions: Subscription[] }> {
    return this.request('/admin/payments/queue', {
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminApprovePayment(adminEmail: string, subId: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/payments/${subId}/approve`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminRejectPayment(adminEmail: string, subId: string, reason?: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/payments/${subId}/reject`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify({ reason })
    });
  }

  public static async adminGetGifts(adminEmail: string): Promise<{ success: boolean; gifts: GiftRequest[] }> {
    return this.request('/admin/gifts', {
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminDispatchGift(
    adminEmail: string,
    reqId: string,
    voucherCode?: string
  ): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/gifts/${reqId}/dispatch`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify({ voucherCode })
    });
  }

  public static async adminUpdateGiftStatus(
    adminEmail: string,
    reqId: string,
    payload: { status: string; voucherCode?: string; trackingId?: string; courierName?: string; adminNotes?: string }
  ): Promise<{ success: boolean; message: string; gift?: GiftRequest }> {
    return this.request(`/admin/gifts/${reqId}/status`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify(payload)
    });
  }

  public static async adminRejectGift(adminEmail: string, reqId: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/gifts/${reqId}/reject`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminGetAuditLogs(adminEmail: string): Promise<{ success: boolean; logs: any[] }> {
    return this.request('/admin/audit-logs', {
      headers: this.adminHeaders(adminEmail)
    });
  }

  // ==========================================
  // Worldwide Scholarships & Sprints
  // ==========================================
  public static async getScholarships(learnerId?: string): Promise<{
    success: boolean;
    scholarships: (Scholarship & {
      isClaimed: boolean;
      completedQuizzesInWindow: number;
      isExpired: boolean;
      isCapacityReached: boolean;
      canClaim: boolean;
      progressPercent: number;
    })[];
  }> {
    const query = learnerId ? `?learnerId=${encodeURIComponent(learnerId)}` : '';
    return this.request(`/scholarships${query}`);
  }

  public static async claimScholarship(scholarshipId: string, learnerId: string): Promise<{
    success: boolean;
    message: string;
    coinsAwarded: number;
    newBalance: number;
    badgeTitle?: string;
  }> {
    return this.request(`/scholarships/${scholarshipId}/claim`, {
      method: 'POST',
      body: JSON.stringify({ learnerId })
    });
  }

  public static async adminGetACodes(adminEmail: string): Promise<{
    success: boolean;
    acodes: any[];
  }> {
    return this.request('/admin/acodes', {
      headers: { 'x-admin-email': adminEmail }
    });
  }

  public static async adminGetScholarships(adminEmail: string): Promise<{
    success: boolean;
    scholarships: Scholarship[];
    claims: (ScholarshipClaim & {
      learnerName?: string;
      learnerEmail?: string;
      learnerGrade?: number;
      scholarshipTitle?: string;
    })[];
    metrics: {
      totalScholarships: number;
      activeScholarships: number;
      totalClaims: number;
      totalCoinsDisbursed: number;
    };
  }> {
    return this.request('/admin/scholarships', {
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminCreateScholarship(
    adminEmail: string,
    params: {
      title: string;
      description?: string;
      targetQuizCount: number;
      rewardCoins: number;
      durationDays?: number;
      targetGrade?: number | 'ALL';
      targetBoard?: Board | 'ALL';
      badgeTitle?: string;
      maxRecipients?: number;
    }
  ): Promise<{ success: boolean; scholarship: Scholarship; message: string }> {
    return this.request('/admin/scholarships', {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify(params)
    });
  }

  public static async adminToggleScholarship(
    adminEmail: string,
    scholarshipId: string
  ): Promise<{ success: boolean; isActive: boolean; message: string }> {
    return this.request(`/admin/scholarships/${scholarshipId}/toggle`, {
      method: 'PATCH',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminDeleteScholarship(
    adminEmail: string,
    scholarshipId: string
  ): Promise<{ success: boolean; message: string }> {
    return this.request(`/admin/scholarships/${scholarshipId}`, {
      method: 'DELETE',
      headers: this.adminHeaders(adminEmail)
    });
  }

  public static async adminAwardScholarshipPodium(
    adminEmail: string,
    scholarshipId: string,
    awards: {
      first?: { learnerId: string; coins?: number; planTier?: string; durationDays?: number; accuracy?: number };
      second?: { learnerId: string; coins?: number; planTier?: string; durationDays?: number; accuracy?: number };
      third?: { learnerId: string; coins?: number; planTier?: string; durationDays?: number; accuracy?: number };
    }
  ): Promise<{ success: boolean; message: string; awards: any }> {
    return this.request(`/admin/scholarships/${scholarshipId}/awards`, {
      method: 'POST',
      headers: this.adminHeaders(adminEmail),
      body: JSON.stringify(awards)
    });
  }

  public static async getLearnerACodes(learnerId: string): Promise<{ success: boolean; acodes: any[] }> {
    return this.request(`/learners/${learnerId}/acodes`);
  }

  public static async generateLearnerACode(
    learnerId: string,
    planTier: 'LITE' | 'PLUS' | 'GOLD' = 'LITE',
    durationDays: number = 7
  ): Promise<{ success: boolean; message: string; acode: any }> {
    return this.request(`/learners/${learnerId}/acodes/generate`, {
      method: 'POST',
      body: JSON.stringify({ planTier, durationDays })
    });
  }

  // ==========================================
  // School Institutional Pack & Teacher Operations
  // ==========================================
  public static async activateSchoolPack(params: {
    teacherId: string;
    packType?: 'PLUS_20' | 'LITE_40';
    utrRef?: string;
    schoolName?: string;
  }): Promise<{ success: boolean; packType: string; acodes: any[]; message?: string }> {
    return this.request('/school/activate-pack', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public static async getSchoolPackStatus(teacherId: string): Promise<{
    success: boolean;
    hasActiveSchoolPack: boolean;
    packType?: 'PLUS_20' | 'LITE_40';
    acodes: any[];
    totalCount: number;
    redeemedCount: number;
    availableCount: number;
  }> {
    return this.request(`/school/pack-status/${teacherId}`);
  }

  public static async redeemSchoolStudentPanel(params: {
    code: string;
    schoolName: string;
    fullName: string;
    grade: number;
    section: string;
    email?: string;
    password?: string;
    learnerId?: string;
  }): Promise<{
    success: boolean;
    message?: string;
    learner?: Learner;
    token?: string;
    generatedEmail?: string | null;
    generatedPassword?: string | null;
    error?: string;
  }> {
    return this.request('/school/student-redeem', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public static async getSchoolAnalytics(teacherId: string): Promise<{
    success: boolean;
    redeemedStudents: Array<{
      id: string;
      fullName: string;
      email: string;
      grade: number;
      schoolName?: string;
      quizzesCompletedCount: number;
      code: string;
    }>;
    liveAttempts: Array<{
      id: string;
      learnerId: string;
      name: string;
      schoolName?: string;
      grade: number;
      subject: string;
      topic: string;
      score: number;
      maxScore: number;
      accuracy: number;
      date: string;
      status: 'PASSED' | 'NEEDS_REVIEW' | 'CRITICAL';
    }>;
    weakPoints: Array<{
      id: string;
      subject: string;
      topic: string;
      grade: number;
      strugglingCount: number;
      totalStudents: number;
      avgAccuracy: number;
      severity: 'CRITICAL' | 'MODERATE' | 'GOOD';
      remedialNote: string;
    }>;
  }> {
    return this.request(`/school/analytics/${encodeURIComponent(teacherId)}`);
  }

  // ==========================================
  // In-School Same-WiFi Digital Tests
  // ==========================================
  public static async getSchoolTestBankQuestions(grade: number, subject: string, limit: number = 10): Promise<{
    success: boolean;
    questions: Array<{ id: string; text: string; options: string[]; correctIndex: number; explanation?: string; marks?: number }>;
  }> {
    return this.request(`/school-tests/bank-questions?grade=${grade}&subject=${encodeURIComponent(subject)}&limit=${limit}`);
  }

  public static async createSchoolTest(params: {
    teacherId: string;
    title: string;
    grade: number;
    subject: string;
    durationMinutes: number;
    requireSameWifi: boolean;
    questions: Array<{ id?: string; text: string; options: string[]; correctIndex: number; explanation?: string; marks?: number }>;
    schoolName?: string;
  }): Promise<{ success: boolean; test?: any; error?: string }> {
    return this.request('/school-tests/create', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public static async getTeacherSchoolTests(teacherId: string): Promise<{
    success: boolean;
    currentIp: string;
    tests: any[];
  }> {
    return this.request(`/school-tests/teacher/${encodeURIComponent(teacherId)}`);
  }

  public static async toggleSchoolTest(testId: string, action: 'END' | 'REOPEN' | 'RELOCK_WIFI'): Promise<{
    success: boolean;
    status?: string;
    networkIp?: string;
    message?: string;
  }> {
    return this.request(`/school-tests/${encodeURIComponent(testId)}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ action })
    });
  }

  public static async getSchoolTestResults(testId: string): Promise<{
    success: boolean;
    test?: any;
    submissions: any[];
  }> {
    return this.request(`/school-tests/${encodeURIComponent(testId)}/results`);
  }

  public static async joinSchoolTestByPin(pinCode: string): Promise<{
    success: boolean;
    wifiVerified?: boolean;
    studentIp?: string;
    test?: any;
    error?: string;
    wifiMismatch?: boolean;
  }> {
    return this.request('/school-tests/join', {
      method: 'POST',
      body: JSON.stringify({ pinCode })
    });
  }

  public static async submitSchoolTest(testId: string, params: {
    studentId?: string | null;
    studentName: string;
    rollNumber?: string;
    answers: Record<string, number>;
  }): Promise<{
    success: boolean;
    score?: number;
    maxScore?: number;
    accuracy?: number;
    breakdown?: any[];
    error?: string;
  }> {
    return this.request(`/school-tests/${encodeURIComponent(testId)}/submit`, {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  // ==========================================
  // Student Mailbox & Quiz Diagnostic Reports
  // ==========================================
  public static async getMailboxMessages(learnerId: string): Promise<{ success: boolean; messages: MailboxMessage[] }> {
    return this.request(`/mailbox?learnerId=${encodeURIComponent(learnerId)}`);
  }

  public static async sendMailboxMessage(message: Partial<MailboxMessage>): Promise<{ success: boolean; id: string }> {
    return this.request('/mailbox/send', {
      method: 'POST',
      body: JSON.stringify(message)
    });
  }

  public static async markMailboxRead(id: string, learnerId?: string, isRead: boolean = true): Promise<{ success: boolean }> {
    return this.request(`/mailbox/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ learnerId, isRead })
    });
  }

  public static async markAllMailboxRead(learnerId: string): Promise<{ success: boolean }> {
    return this.request('/mailbox/mark-all-read', {
      method: 'POST',
      body: JSON.stringify({ learnerId })
    });
  }

  public static async deleteMailboxMessage(id: string, learnerId?: string): Promise<{ success: boolean }> {
    const q = learnerId ? `?learnerId=${encodeURIComponent(learnerId)}` : '';
    return this.request(`/mailbox/${encodeURIComponent(id)}${q}`, {
      method: 'DELETE'
    });
  }
}
