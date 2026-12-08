import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = process.env.DB_PATH || (process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'academiclevel_prod.db') : path.resolve(__dirname, './data/academiclevel_prod.db'));
const DATA_STORE_JSON = path.resolve(__dirname, '../data-store.json');

// Ensure data folder exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);

// Enable WAL mode and high-performance settings for massive concurrent student concurrency
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA synchronous = NORMAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA busy_timeout = 5000;');
db.exec('PRAGMA cache_size = -64000;');
db.exec('PRAGMA temp_store = MEMORY;');

export function initDatabaseSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS learners (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      fullName TEXT NOT NULL,
      phone TEXT,
      parentName TEXT,
      parentEmail TEXT,
      parentPin TEXT,
      board TEXT NOT NULL,
      grade INTEGER NOT NULL,
      role TEXT NOT NULL DEFAULT 'STUDENT',
      isActive INTEGER NOT NULL DEFAULT 1,
      quizzesCompletedCount INTEGER NOT NULL DEFAULT 0,
      levelsCompletedCount INTEGER NOT NULL DEFAULT 0,
      classChangesUsedPremium INTEGER NOT NULL DEFAULT 0,
      classChangesUsedPostExpiry INTEGER NOT NULL DEFAULT 0,
      referralCode TEXT UNIQUE NOT NULL,
      referredBy TEXT,
      referralQualified INTEGER NOT NULL DEFAULT 0,
      currentStreakDays INTEGER NOT NULL DEFAULT 1,
      longestStreakDays INTEGER NOT NULL DEFAULT 1,
      lastStudyDate TEXT,
      streakFreezesAvailable INTEGER NOT NULL DEFAULT 1,
      coinBalance INTEGER NOT NULL DEFAULT 10,
      avatarFrame TEXT,
      lastSpinTimestampUtc TEXT,
      passwordHash TEXT,
      passwordSalt TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);

  // Automated schema evolution for password fields
  try {
    const learnerCols = db.prepare('PRAGMA table_info(learners)').all().map(c => c.name);
    if (!learnerCols.includes('passwordHash')) {
      db.exec('ALTER TABLE learners ADD COLUMN passwordHash TEXT;');
    }
    if (!learnerCols.includes('passwordSalt')) {
      db.exec('ALTER TABLE learners ADD COLUMN passwordSalt TEXT;');
    }
    if (!learnerCols.includes('doubleCoinUntil')) {
      db.exec('ALTER TABLE learners ADD COLUMN doubleCoinUntil TEXT;');
    }
    if (!learnerCols.includes('activeTitle')) {
      db.exec('ALTER TABLE learners ADD COLUMN activeTitle TEXT;');
    }
    if (!learnerCols.includes('unlockedCosmeticsJson')) {
      db.exec('ALTER TABLE learners ADD COLUMN unlockedCosmeticsJson TEXT;');
    }
  } catch {}

  db.exec(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      planTier TEXT NOT NULL,
      status TEXT NOT NULL,
      paymentMethod TEXT NOT NULL,
      utrReference TEXT,
      payerUpiId TEXT,
      amountInr REAL NOT NULL,
      durationDays INTEGER NOT NULL,
      startsAt TEXT,
      expiresAt TEXT,
      verifiedByAdmin TEXT,
      verifiedAt TEXT,
      invoiceNumber TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coin_ledger (
      entryId TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      amount INTEGER NOT NULL,
      transactionType TEXT NOT NULL,
      reasonCode TEXT NOT NULL,
      balanceAfter INTEGER NOT NULL,
      metadataJson TEXT,
      timestampUtc TEXT NOT NULL,
      signatureHash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gift_requests (
      id TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      learnerName TEXT NOT NULL,
      itemTitle TEXT NOT NULL,
      coinsCost INTEGER NOT NULL,
      shippingAddress TEXT NOT NULL,
      contactPhone TEXT NOT NULL,
      status TEXT NOT NULL,
      voucherCode TEXT,
      requestedAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      board TEXT NOT NULL,
      grade INTEGER NOT NULL,
      subjectId TEXT NOT NULL,
      levelNode TEXT NOT NULL,
      score INTEGER NOT NULL,
      maxScore INTEGER NOT NULL,
      passed INTEGER NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS course_progress (
      id TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      board TEXT NOT NULL,
      grade INTEGER NOT NULL,
      subjectId TEXT NOT NULL,
      levelNode TEXT NOT NULL,
      accuracy REAL NOT NULL,
      passed INTEGER NOT NULL,
      completedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      learnerName TEXT NOT NULL,
      certificateType TEXT NOT NULL,
      subjectId TEXT NOT NULL,
      grade INTEGER NOT NULL,
      board TEXT NOT NULL,
      academicYear TEXT NOT NULL,
      issueDate TEXT NOT NULL,
      verificationToken TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS acodes (
      code TEXT PRIMARY KEY,
      planTier TEXT NOT NULL,
      durationDays INTEGER NOT NULL,
      isRedeemed INTEGER NOT NULL DEFAULT 0,
      redeemedBy TEXT,
      createdBy TEXT NOT NULL,
      expiresAt TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS security_audit_logs (
      id TEXT PRIMARY KEY,
      timestampUtc TEXT NOT NULL,
      actorEmail TEXT NOT NULL,
      actionType TEXT NOT NULL,
      targetId TEXT NOT NULL,
      severity TEXT NOT NULL,
      details TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      expiresAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS friendships (
      id TEXT PRIMARY KEY,
      requesterId TEXT NOT NULL,
      receiverId TEXT NOT NULL,
      requesterName TEXT NOT NULL,
      receiverName TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS student_messages (
      id TEXT PRIMARY KEY,
      senderId TEXT NOT NULL,
      receiverId TEXT NOT NULL,
      senderName TEXT NOT NULL,
      content TEXT NOT NULL,
      flaggedForReview INTEGER DEFAULT 0,
      flagReason TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chat_breaks (
      learnerId TEXT PRIMARY KEY,
      startedAt INTEGER NOT NULL,
      expiresAt INTEGER NOT NULL,
      datePrefix TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_learners_email ON learners(email);
    CREATE INDEX IF NOT EXISTS idx_learners_role ON learners(role);
    CREATE INDEX IF NOT EXISTS idx_subs_learner ON subscriptions(learnerId);
    CREATE INDEX IF NOT EXISTS idx_subs_status ON subscriptions(status);
    CREATE INDEX IF NOT EXISTS idx_ledger_learner ON coin_ledger(learnerId);
    CREATE INDEX IF NOT EXISTS idx_coin_ledger_learner_ts ON coin_ledger(learnerId, timestampUtc DESC);
    CREATE INDEX IF NOT EXISTS idx_gifts_learner ON gift_requests(learnerId);
    CREATE INDEX IF NOT EXISTS idx_gift_requests_status ON gift_requests(status);
    CREATE INDEX IF NOT EXISTS idx_progress_learner ON course_progress(learnerId);
    CREATE INDEX IF NOT EXISTS idx_course_progress_comp ON course_progress(learnerId, subjectId, levelNode);
    CREATE INDEX IF NOT EXISTS idx_attempts_learner ON quiz_attempts(learnerId);
    CREATE INDEX IF NOT EXISTS idx_quiz_attempts_comp ON quiz_attempts(learnerId, createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_quiz_attempts_topic ON quiz_attempts(subjectId, levelNode, passed);
    CREATE INDEX IF NOT EXISTS idx_certs_learner ON certificates(learnerId);
    CREATE INDEX IF NOT EXISTS idx_acodes_created ON acodes(createdBy, isRedeemed);
    CREATE INDEX IF NOT EXISTS idx_friendships_req ON friendships(requesterId);
    CREATE INDEX IF NOT EXISTS idx_friendships_rec ON friendships(receiverId);
    CREATE INDEX IF NOT EXISTS idx_messages_sender ON student_messages(senderId);
    CREATE INDEX IF NOT EXISTS idx_messages_receiver ON student_messages(receiverId);
    CREATE INDEX IF NOT EXISTS idx_sessions_learner ON sessions(learnerId);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expiresAt);

    CREATE TABLE IF NOT EXISTS scholarships (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      targetQuizCount INTEGER NOT NULL,
      rewardCoins INTEGER NOT NULL,
      durationDays INTEGER NOT NULL DEFAULT 7,
      targetGrade INTEGER,
      targetBoard TEXT,
      badgeTitle TEXT,
      maxRecipients INTEGER DEFAULT 0,
      claimedCount INTEGER NOT NULL DEFAULT 0,
      isActive INTEGER NOT NULL DEFAULT 1,
      startDate TEXT NOT NULL,
      endDate TEXT NOT NULL,
      createdBy TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scholarship_claims (
      id TEXT PRIMARY KEY,
      scholarshipId TEXT NOT NULL,
      learnerId TEXT NOT NULL,
      coinsAwarded INTEGER NOT NULL,
      claimedAt TEXT NOT NULL,
      UNIQUE(scholarshipId, learnerId)
    );

    CREATE INDEX IF NOT EXISTS idx_claims_scholarship ON scholarship_claims(scholarshipId, learnerId);
    CREATE INDEX IF NOT EXISTS idx_scholarship_claims_learner ON scholarship_claims(learnerId);
    CREATE INDEX IF NOT EXISTS idx_scholarship_claims_sch ON scholarship_claims(scholarshipId);

    CREATE TABLE IF NOT EXISTS question_bank (
      id TEXT PRIMARY KEY,
      board TEXT NOT NULL,
      grade INTEGER NOT NULL,
      subjectId TEXT NOT NULL,
      levelNode TEXT NOT NULL,
      text TEXT NOT NULL,
      optionsJson TEXT NOT NULL,
      correctIndex INTEGER NOT NULL,
      explanation TEXT,
      hint TEXT,
      difficulty TEXT,
      topicTag TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_qb_lookup ON question_bank(board, grade, subjectId, levelNode);

    CREATE TABLE IF NOT EXISTS school_tests (
      id TEXT PRIMARY KEY,
      teacherId TEXT NOT NULL,
      teacherName TEXT NOT NULL,
      schoolName TEXT,
      title TEXT NOT NULL,
      grade INTEGER NOT NULL,
      subject TEXT NOT NULL,
      durationMinutes INTEGER NOT NULL DEFAULT 20,
      pinCode TEXT UNIQUE NOT NULL,
      networkIp TEXT NOT NULL,
      requireSameWifi INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'LIVE',
      questionsJson TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      endedAt TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_st_teacher ON school_tests(teacherId);

    CREATE TABLE IF NOT EXISTS wifi_account_logs (
      id TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      email TEXT NOT NULL,
      planTier TEXT NOT NULL DEFAULT 'FREE',
      wifiIp TEXT NOT NULL,
      source TEXT DEFAULT 'SPECIAL49_WEB',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_wifi_acc_ip ON wifi_account_logs(wifiIp);

    CREATE TABLE IF NOT EXISTS sunday_tournament_entries (
      id TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      grade INTEGER NOT NULL,
      tournamentDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ENTERED',
      score INTEGER DEFAULT 0,
      totalQuestions INTEGER DEFAULT 10,
      timeSpentSeconds INTEGER DEFAULT 0,
      rankPosition INTEGER DEFAULT 0,
      coinsWon INTEGER DEFAULT 0,
      badgeAwarded TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      UNIQUE(learnerId, tournamentDate)
    );
    CREATE INDEX IF NOT EXISTS idx_sunday_tourney ON sunday_tournament_entries(tournamentDate, grade);
    CREATE INDEX IF NOT EXISTS idx_st_pin ON school_tests(pinCode);

    CREATE TABLE IF NOT EXISTS school_test_submissions (
      id TEXT PRIMARY KEY,
      testId TEXT NOT NULL,
      studentId TEXT,
      studentName TEXT NOT NULL,
      rollNumber TEXT,
      studentNetworkIp TEXT NOT NULL,
      answersJson TEXT NOT NULL,
      score INTEGER NOT NULL,
      maxScore INTEGER NOT NULL,
      accuracy REAL NOT NULL,
      submittedAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sts_test ON school_test_submissions(testId);

    CREATE TABLE IF NOT EXISTS weekly_challenges (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subjectId TEXT NOT NULL,
      durationMinutes INTEGER NOT NULL,
      rewardCoins INTEGER NOT NULL,
      description TEXT NOT NULL,
      targetBoard TEXT,
      targetGrade INTEGER,
      startsAt TEXT NOT NULL,
      endsAt TEXT NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS challenge_completions (
      id TEXT PRIMARY KEY,
      challengeId TEXT NOT NULL,
      learnerId TEXT NOT NULL,
      learnerName TEXT NOT NULL,
      scorePercent REAL NOT NULL,
      timeSpentSeconds INTEGER NOT NULL,
      coinsAwarded INTEGER NOT NULL,
      completedAt TEXT NOT NULL,
      UNIQUE(challengeId, learnerId)
    );

    CREATE INDEX IF NOT EXISTS idx_cc_challenge ON challenge_completions(challengeId);
    CREATE INDEX IF NOT EXISTS idx_cc_learner ON challenge_completions(learnerId);

    CREATE TABLE IF NOT EXISTS mailbox_messages (
      id TEXT PRIMARY KEY,
      learnerId TEXT NOT NULL,
      sender TEXT NOT NULL DEFAULT 'NOVA_AI',
      senderName TEXT NOT NULL DEFAULT 'Nova AI Tutor',
      senderAvatar TEXT,
      subject TEXT NOT NULL,
      preview TEXT,
      body TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'QUIZ_REPORT',
      isRead INTEGER NOT NULL DEFAULT 0,
      isStarred INTEGER NOT NULL DEFAULT 0,
      quizReportJson TEXT,
      createdAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_mailbox_learner ON mailbox_messages(learnerId, createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_mailbox_unread ON mailbox_messages(learnerId, isRead);
  `);

  // Safe additive schema migrations for full synchronization
  const addColumnSafe = (table, colDef) => {
    try {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${colDef}`);
    } catch {}
  };
  addColumnSafe('course_progress', 'bestScorePercent REAL');
  addColumnSafe('course_progress', 'isCompleted INTEGER DEFAULT 0');
  addColumnSafe('course_progress', 'coinRewardClaimed INTEGER DEFAULT 0');
  addColumnSafe('course_progress', 'calendarYear INTEGER');

  addColumnSafe('quiz_attempts', 'totalQuestions INTEGER');
  addColumnSafe('quiz_attempts', 'correctCount INTEGER');
  addColumnSafe('quiz_attempts', 'accuracyPercent REAL');
  addColumnSafe('quiz_attempts', 'totalDurationSeconds INTEGER');
  addColumnSafe('quiz_attempts', 'antiCheatPassed INTEGER DEFAULT 1');

  addColumnSafe('certificates', 'certificateId TEXT');
  addColumnSafe('certificates', 'subjectName TEXT');
  addColumnSafe('certificates', 'levelName TEXT');
  addColumnSafe('certificates', 'issuedAt TEXT');

  addColumnSafe('scholarships', 'acode TEXT');
  addColumnSafe('scholarships', 'awardsJson TEXT');
  addColumnSafe('scholarship_claims', 'accuracy REAL DEFAULT 0');
  addColumnSafe('scholarship_claims', 'awardedRank TEXT');
  addColumnSafe('scholarship_claims', 'acodeAwarded TEXT');

  // AI Message Quotas & Coin Recharge Fields
  addColumnSafe('learners', 'dailyAiMessagesUsed INTEGER DEFAULT 0');
  addColumnSafe('learners', 'lastAiMessageDateUtc TEXT');
  addColumnSafe('learners', 'bonusAiMessages INTEGER DEFAULT 0');

  // Worldwide Geographic & School Fields
  addColumnSafe('learners', "country TEXT DEFAULT 'India'");
  addColumnSafe('learners', 'city TEXT');
  addColumnSafe('learners', 'schoolName TEXT');

  // ACodes and scholarships are managed via admin portal and persisted in database.
  // Never re-seed deleted inaugural scholarships.
  const defaultAdminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

  // Seed default ACodes if empty
  const countACodes = db.prepare('SELECT count(*) as cnt FROM acodes').get().cnt;
  if (countACodes === 0) {
    const insertAcode = db.prepare(`
      INSERT INTO acodes (code, planTier, durationDays, isRedeemed, createdBy, expiresAt, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertAcode.run('AL-SCHOLAR-2026', 'PLUS', 180, 0, defaultAdminEmail, '2027-12-31T23:59:59.000Z', new Date().toISOString());
    insertAcode.run('AL-CBSE-TOPPER', 'LITE', 60, 0, defaultAdminEmail, '2027-12-31T23:59:59.000Z', new Date().toISOString());
  }

  // Seed super-admin learner record if missing
  const superAdmin = db.prepare("SELECT * FROM learners WHERE id = 'usr_super_admin_001' OR referralCode = 'AL-ADMIN-VAULT' OR (email = ? AND email != '')").get(defaultAdminEmail);
  if (!superAdmin && defaultAdminEmail) {
    db.prepare(`
      INSERT OR IGNORE INTO learners (
        id, email, fullName, board, grade, role, isActive,
        referralCode, referralQualified, currentStreakDays, longestStreakDays,
        coinBalance, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'usr_super_admin_001',
      defaultAdminEmail,
      'Administrator (Super-Admin)',
      'CBSE',
      12,
      'SUPER_ADMIN',
      1,
      'AL-ADMIN-VAULT',
      1,
      99,
      99,
      9999,
      new Date().toISOString(),
      new Date().toISOString()
    );
  }

  // Seed permanent Class 12 QA test scholar account if missing
  const test12Email = 'test12scholar@academiclevel.in';
  const existingTest12 = db.prepare('SELECT id FROM learners WHERE id = ? OR email = ?').get('lrn_test12_scholar_001', test12Email);
  if (!existingTest12) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync('Test12@2026', salt, 10000, 64, 'sha512').toString('hex');
    const nowIso = new Date().toISOString();
    db.prepare(`
      INSERT OR IGNORE INTO learners (
        id, email, fullName, board, grade, role, isActive,
        referralCode, referralQualified, currentStreakDays, longestStreakDays,
        lastStudyDate, streakFreezesAvailable, coinBalance, passwordHash, passwordSalt,
        createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'lrn_test12_scholar_001',
      test12Email,
      'Test Class 12 Scholar',
      'CBSE',
      12,
      'STUDENT',
      1,
      'AL-TEST12-QA',
      0,
      3,
      3,
      nowIso.split('T')[0],
      1,
      500,
      hash,
      salt,
      nowIso,
      nowIso
    );
  }

  // Migrate existing data from data-store.json if present
  migrateFromJsonStore();
}

function migrateFromJsonStore() {
  if (!fs.existsSync(DATA_STORE_JSON)) return;
  try {
    const raw = fs.readFileSync(DATA_STORE_JSON, 'utf8');
    const data = JSON.parse(raw || '{}');

    // 1. Migrate Learners
    const learners = data['al_prod_learners_v1'] || [];
    const insertLearner = db.prepare(`
      INSERT OR REPLACE INTO learners (
        id, email, fullName, phone, parentName, parentEmail, parentPin,
        board, grade, role, isActive, quizzesCompletedCount, levelsCompletedCount,
        classChangesUsedPremium, classChangesUsedPostExpiry, referralCode, referredBy,
        referralQualified, currentStreakDays, longestStreakDays, lastStudyDate,
        streakFreezesAvailable, coinBalance, avatarFrame, lastSpinTimestampUtc,
        createdAt, updatedAt
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?
      )
    `);

    learners.forEach(l => {
      insertLearner.run(
        l.id,
        l.email.toLowerCase(),
        l.fullName,
        l.phone || null,
        l.parentName || null,
        l.parentEmail || null,
        l.parentPin || '1234',
        l.board || 'CBSE',
        Number(l.grade || 10),
        l.role || 'STUDENT',
        l.isActive !== false ? 1 : 0,
        Number(l.quizzesCompletedCount || 0),
        Number(l.levelsCompletedCount || 0),
        Number(l.classChangesUsedPremium || 0),
        Number(l.classChangesUsedPostExpiry || 0),
        l.referralCode,
        l.referredBy || null,
        l.referralQualified ? 1 : 0,
        Number(l.currentStreakDays || 1),
        Number(l.longestStreakDays || 1),
        l.lastStudyDate || null,
        Number(l.streakFreezesAvailable || 1),
        Number(l.coinBalance || 10),
        l.avatarFrame || null,
        l.lastSpinTimestampUtc || null,
        l.createdAt || new Date().toISOString(),
        new Date().toISOString()
      );
    });

    // 2. Migrate Subscriptions
    const subscriptions = data['al_prod_subscriptions_v1'] || [];
    const insertSub = db.prepare(`
      INSERT OR REPLACE INTO subscriptions (
        id, learnerId, planTier, status, paymentMethod,
        utrReference, payerUpiId, amountInr, durationDays,
        startsAt, expiresAt, verifiedByAdmin, verifiedAt,
        invoiceNumber, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    subscriptions.forEach(s => {
      insertSub.run(
        s.id,
        s.learnerId,
        s.planTier,
        s.status,
        s.paymentMethod || 'UPI_QR',
        s.utrReference || null,
        s.payerUpiId || null,
        Number(s.amountInr || 0),
        Number(s.durationDays || 60),
        s.startsAt || null,
        s.expiresAt || null,
        s.verifiedByAdmin || null,
        s.verifiedAt || null,
        s.invoiceNumber || 'INV-000',
        s.createdAt || new Date().toISOString()
      );
    });

    // 3. Migrate Coin Ledger
    const coinEntries = data['al_prod_coin_ledger_v1'] || [];
    const insertLedger = db.prepare(`
      INSERT OR REPLACE INTO coin_ledger (
        entryId, learnerId, amount, transactionType, reasonCode,
        balanceAfter, metadataJson, timestampUtc, signatureHash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    coinEntries.forEach(tx => {
      insertLedger.run(
        tx.entryId,
        tx.learnerId,
        Number(tx.amount || 0),
        tx.transactionType || 'CREDIT',
        tx.reasonCode || 'MIGRATION',
        Number(tx.balanceAfter || 0),
        tx.metadata ? JSON.stringify(tx.metadata) : null,
        tx.timestampUtc || new Date().toISOString(),
        tx.signatureHash || 'SIG_MIGRATED'
      );
    });

    // 4. Migrate Gift Requests
    const giftRequests = data['al_prod_gift_requests_v1'] || [];
    const insertGift = db.prepare(`
      INSERT OR REPLACE INTO gift_requests (
        id, learnerId, learnerName, itemTitle, coinsCost,
        shippingAddress, contactPhone, status, voucherCode,
        requestedAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    giftRequests.forEach(g => {
      insertGift.run(
        g.id,
        g.learnerId,
        g.learnerName,
        g.itemTitle,
        Number(g.coinsCost || 0),
        g.shippingAddress,
        g.contactPhone || '',
        g.status || 'PENDING_APPROVAL',
        g.voucherCode || null,
        g.requestedAt || new Date().toISOString(),
        g.updatedAt || new Date().toISOString()
      );
    });

    // 5. Migrate Audit Logs
    const auditLogs = data['al_prod_security_audit_logs_v1'] || [];
    const insertAudit = db.prepare(`
      INSERT OR REPLACE INTO security_audit_logs (
        id, timestampUtc, actorEmail, actionType, targetId, severity, details
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    auditLogs.forEach(a => {
      insertAudit.run(
        a.id,
        a.timestampUtc || new Date().toISOString(),
        a.actorEmail,
        a.actionType,
        a.targetId || 'SYSTEM',
        a.severity || 'INFO',
        a.details || ''
      );
    });

    // 5.5 Migrate Mailbox Messages
    const mailboxMessages = data['al_prod_mailbox_messages_v1'] || [];
    const insertMailbox = db.prepare(`
      INSERT OR REPLACE INTO mailbox_messages (
        id, learnerId, sender, senderName, senderAvatar, subject, preview, body, category, isRead, isStarred, quizReportJson, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    mailboxMessages.forEach(m => {
      insertMailbox.run(
        m.id,
        m.learnerId,
        m.sender || 'NOVA_AI',
        m.senderName || 'Nova AI Tutor',
        m.senderAvatar || null,
        m.subject,
        m.preview || '',
        m.body || '',
        m.category || 'QUIZ_REPORT',
        m.isRead ? 1 : 0,
        m.isStarred ? 1 : 0,
        m.quizReport ? JSON.stringify(m.quizReport) : null,
        m.createdAt || new Date().toISOString()
      );
    });

    // 6. Seed Question Bank in SQLite if empty (Preserving exactly 3,600 master questions)
    try {
      const qbCount = db.prepare('SELECT count(*) as c FROM question_bank').get().c;
      if (qbCount === 0) {
        const qbPath = path.resolve(__dirname, '../src/data/curatedQuestionBank.json');
        if (fs.existsSync(qbPath)) {
          const rawQ = fs.readFileSync(qbPath, 'utf8');
          const questions = JSON.parse(rawQ);
          const insertStmt = db.prepare(`
            INSERT OR REPLACE INTO question_bank (
              id, board, grade, subjectId, levelNode, text,
              optionsJson, correctIndex, explanation, hint, difficulty, topicTag
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);

          db.exec('BEGIN TRANSACTION');
          for (const q of questions) {
            insertStmt.run(
              q.id,
              q.board,
              q.grade,
              q.subjectId,
              q.levelNode,
              q.text,
              JSON.stringify(q.options),
              q.correctIndex,
              q.explanation || '',
              q.hint || '',
              q.difficulty || 'MEDIUM',
              q.topicTag || ''
            );
          }
          db.exec('COMMIT');
          console.log(`[Database] Seeded ${questions.length} curriculum questions into SQLite question_bank.`);
        }
      }
    } catch (qbErr) {
      console.error('[Database Question Bank Error]:', qbErr);
    }

    // 7. Seed Weekly Challenges in SQLite if empty
    try {
      const wcCount = db.prepare('SELECT count(*) as c FROM weekly_challenges').get().c;
      if (wcCount === 0) {
        const now = new Date();
        const nextWeek = new Date(Date.now() + 7 * 86400000);
        const insertWc = db.prepare(`
          INSERT OR REPLACE INTO weekly_challenges (
            id, title, subjectId, durationMinutes, rewardCoins, description,
            targetBoard, targetGrade, startsAt, endsAt, isActive
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        insertWc.run(
          'wc_math_sprint',
          'All-India Numerical Sprint Challenge',
          'math',
          20,
          35,
          'Solve 15 non-routine arithmetic and algebraic questions against the live clock.',
          'ALL',
          null,
          now.toISOString(),
          nextWeek.toISOString(),
          1
        );
        insertWc.run(
          'wc_science_olympiad',
          'National Science Diagnostic Cup',
          'science',
          25,
          50,
          'Experimental design, assertion-reasoning, and scientific inquiry scenarios.',
          'ALL',
          null,
          now.toISOString(),
          nextWeek.toISOString(),
          1
        );
        insertWc.run(
          'wc_logic_blitz',
          'Mental Aptitude & Spatial Logic Championship',
          'reasoning',
          15,
          30,
          'Pattern completion, syllogisms, and rapid algorithmic problem solving.',
          'ALL',
          null,
          now.toISOString(),
          nextWeek.toISOString(),
          1
        );
      }
    } catch (wcErr) {
      console.error('[Database Weekly Challenges Error]:', wcErr);
    }

    // 8. Migrate System Settings (CMS config, 5 API keys, pricing, ads, legal)
    try {
      const systemSettings = data['al_prod_system_settings_v1'] || [];
      const insertSetting = db.prepare(`
        INSERT OR REPLACE INTO system_settings (key, value, updatedAt)
        VALUES (?, ?, ?)
      `);

      systemSettings.forEach(s => {
        insertSetting.run(
          s.key,
          typeof s.value === 'object' ? JSON.stringify(s.value) : String(s.value),
          s.updatedAt || new Date().toISOString()
        );
      });

      // Seed default CMS settings in SQLite if not present
      const defaultSettingsMap = {
        cfg_pricing: JSON.stringify({
          litePriceInr: 49,
          liteDurationDays: 60,
          plusPriceInr: 129,
          plusDurationDays: 180,
          upiVpa: 'theattirebbsr@okicici',
          merchantName: 'Academic Level',
          discountBadge: 'Special Launch Offer (95% Off)',
          liteFeatures: [
            'Unlimited Quizzes & Adaptive Assessments',
            'Full Access to All 4 Progression Levels',
            'Nova — Your Friendly 24/7 Study Buddy',
            'Level Mastery Certificates',
            'Max 1 Class Change during active cycle'
          ],
          plusFeatures: [
            'Everything in Lite, Extended to 180 Days',
            'Olympiad & Competitive Reasoning Track',
            'Annual Master Certificate Eligibility',
            'Offline Question Bank Full Synchronization',
            'Bonus 40-Coin Referral Jackpot eligibility',
            'Max 1 Class Change during active cycle'
          ]
        }),
        cfg_home: JSON.stringify({
          heroTitle: 'Master Your School Curriculum with Adaptive AI Quizzes',
          heroSubtitle: 'CBSE Classes 1 to 10 ✨ Learn alongside Nova, your cozy 24/7 study buddy — with friendly step-by-step hints, certificates, and Study Coins!',
          announcementActive: true,
          announcementText: '🚀 3,600+ CBSE Questions for Classes 1-10 live! Unlimited Concept Booster pass included with every signup.',
          statsStudents: '10,000+',
          statsQuizzes: '500,000+',
          statsPassRate: '99.4%',
          bannerCtaText: 'Start Free Practice Now'
        }),
        cfg_legal: JSON.stringify({
          contactEmail: 'https://academiclevel.in/help/helprotocol/zingquark/help.html',
          lastUpdatedDate: 'November 2026',
          privacyPolicyHeading: 'AcademicLevel Privacy & Data Protection Policy',
          privacySummary: 'We collect only what is strictly necessary for academic assessment, certificate generation, and parent reporting. Learner data is never sold or used for third-party ad tracking.',
          termsHeading: 'AcademicLevel Terms of Service & Learner Agreement',
          termsSummary: 'Subscriptions grant non-transferable access for the specified duration. Study Coins are gamified reward tokens redeemable for verified gift cards and platform cosmetics according to published rules.',
          refundPolicySummary: 'Subscriptions are eligible for a 100% full refund within 20 minutes of purchase for accidental transactions, incorrect plan selections, or duplicate payments. Contact our Help Center (https://academiclevel.in/help/helprotocol/zingquark/help.html — Live Chat, Email & WhatsApp) with your transaction UTR.'
        }),
        cfg_ads: JSON.stringify({
          mainHeading: 'Score 95%+ in School Exams Without Expensive Tuitions',
          subHeading: 'CBSE Classes 1 to 10: Cozy daily quizzes, Nova your friendly 24/7 study buddy, and real Study Coin rewards.',
          offerPriceInr: 49,
          originalPriceInr: 999,
          discountPercent: 95,
          guaranteeDays: 60,
          timerHours: 48,
          ctaText: 'Claim 60-Day Unlimited Pass for ₹49',
          urgentNotice: '⚡ FLASH OFFER: Only 17 spots remaining at ₹49 for today\'s cohort.'
        })
      };

      let seededCount = 0;
      Object.entries(defaultSettingsMap).forEach(([key, val]) => {
        const existing = db.prepare('SELECT key FROM system_settings WHERE key = ?').get(key);
        if (!existing) {
          insertSetting.run(key, val, new Date().toISOString());
          seededCount++;
        }
      });

      console.log(`[Database] System settings initialized: ${systemSettings.length} migrated from JSON, ${seededCount} seeded with defaults.`);
      if (!data['al_prod_system_settings_v1'] || seededCount > 0) {
        exportDbToJsonStore();
      }
    } catch (ssErr) {
      console.error('[Database System Settings Error]:', ssErr);
    }

    console.log(`[Database] Initialized and migrated data: ${learners.length} learners, ${subscriptions.length} subs, ${giftRequests.length} gifts.`);
  } catch (err) {
    console.error('[Database Migration Error]:', err);
  }
}

export function exportDbToJsonStore() {
  try {
    const learners = db.prepare(`
      SELECT * FROM learners
      WHERE email NOT LIKE '%@example.com'
        AND email NOT LIKE '%@test.com'
        AND email NOT LIKE '%@al.test'
        AND email NOT LIKE '%naitrik%'
        AND email NOT LIKE '%naitikfriend%'
    `).all();
    const validLearnerIds = new Set(learners.map(l => l.id));
    const subscriptions = db.prepare('SELECT * FROM subscriptions').all().filter(s => validLearnerIds.has(s.learnerId));
    const coin_ledger = db.prepare('SELECT * FROM coin_ledger').all().filter(c => validLearnerIds.has(c.learnerId));
    const acodes = db.prepare('SELECT * FROM acodes').all().filter(a => !a.code.includes('TEST') && (!a.createdBy || validLearnerIds.has(a.createdBy) || a.createdBy === 'SYSTEM_SCHOLARSHIP'));
    const gift_requests = db.prepare('SELECT * FROM gift_requests').all().filter(g => validLearnerIds.has(g.learnerId));
    const security_audit_logs = db.prepare('SELECT * FROM security_audit_logs').all();
    const system_settings = db.prepare('SELECT * FROM system_settings').all();

    const data = {
      al_prod_learners_v1: learners,
      al_prod_subscriptions_v1: subscriptions,
      al_prod_coin_ledger_v1: coin_ledger,
      al_prod_acodes_v1: acodes,
      al_prod_gift_requests_v1: gift_requests,
      al_prod_security_audit_logs_v1: security_audit_logs,
      al_prod_system_settings_v1: system_settings
    };

    fs.writeFileSync(DATA_STORE_JSON, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.warn('[Database] exportDbToJsonStore warning:', err.message);
    return false;
  }
}
