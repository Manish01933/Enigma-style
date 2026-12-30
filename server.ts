import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

type UserRole = 'performer' | 'admin';
type Tier = 'free' | 'pro' | 'master';

interface StoredUser {
  id: string;
  email: string;
  displayName: string;
  stageName: string;
  role: UserRole;
  tier: Tier;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  lastActiveAt: string;
}

interface SessionRecord {
  token: string;
  userId: string;
  email: string;
  displayName: string;
  stageName: string;
  role: UserRole;
  tier: Tier;
  isDemo: boolean;
  expiresAt: number;
}

interface AuditEntry {
  id: string;
  actorEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  detail: string;
  createdAt: string;
}

interface AdminEffectConfig {
  id: string;
  title: string;
  category: string;
  requiredTier: Tier;
  published: boolean;
  offlineReady: boolean;
  version: number;
}

interface AdminTutorialItem {
  id: string;
  title: string;
  chapter: string;
  requiredTier: Tier;
  durationMinutes: number;
  published: boolean;
}

interface AppConfig {
  platformName: string;
  tagline: string;
  demoModeEnabled: boolean;
  aiScriptAssistantEnabled: boolean;
  maintenanceMode: boolean;
  offlineSyncEnabled: boolean;
  defaultCurrency: string;
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const users = new Map<string, StoredUser>();
const sessions = new Map<string, SessionRecord>();
const auditLogs: AuditEntry[] = [];

let claimedAdminSalt = '';
let claimedAdminHash = '';

const appConfig: AppConfig = {
  platformName: 'ENIGMA',
  tagline: 'Beyond What You See. Beyond What You Know.',
  demoModeEnabled: true,
  aiScriptAssistantEnabled: true,
  maintenanceMode: false,
  offlineSyncEnabled: true,
  defaultCurrency: 'USD',
};

const adminEffects: AdminEffectConfig[] = [
  { id: 'word-prediction', title: 'Word Prediction', category: 'Prediction', requiredTier: 'free', published: true, offlineReady: true, version: 3 },
  { id: 'number-prediction', title: 'Number Prediction', category: 'Numerical', requiredTier: 'free', published: true, offlineReady: true, version: 2 },
  { id: 'colour-prediction', title: 'Colour Prediction', category: 'Perception', requiredTier: 'free', published: true, offlineReady: true, version: 1 },
  { id: 'object-prediction', title: 'Object Prediction', category: 'Prediction', requiredTier: 'pro', published: true, offlineReady: true, version: 1 },
  { id: 'name-prediction', title: 'Name Prediction', category: 'Psychological', requiredTier: 'pro', published: true, offlineReady: true, version: 1 },
  { id: 'location-prediction', title: 'Location Prediction', category: 'Psychological', requiredTier: 'pro', published: true, offlineReady: true, version: 1 },
  { id: 'symbol-prediction', title: 'Symbol Prediction', category: 'Perception', requiredTier: 'pro', published: true, offlineReady: true, version: 2 },
  { id: 'drawing-duplication', title: 'Drawing Duplication', category: 'Visual', requiredTier: 'master', published: true, offlineReady: true, version: 1 },
  { id: 'final-prediction', title: 'Final Prediction', category: 'Stage', requiredTier: 'master', published: true, offlineReady: true, version: 2 },
];

const adminTutorials: AdminTutorialItem[] = [
  { id: 'tut-ethics', title: 'Ethical Framing & Transparent Mentalism', chapter: 'Chapter 1', requiredTier: 'free', durationMinutes: 8, published: true },
  { id: 'tut-word-staging', title: 'Staging the Sealed Word Reveal', chapter: 'Chapter 2', requiredTier: 'free', durationMinutes: 12, published: true },
  { id: 'tut-invisible-cadence', title: 'Natural Control With ENIGMA Invisible', chapter: 'Chapter 3', requiredTier: 'pro', durationMinutes: 15, published: true },
  { id: 'tut-drawing-timing', title: 'Dramatic Pacing in Drawing Duplication', chapter: 'Chapter 4', requiredTier: 'master', durationMinutes: 18, published: true },
  { id: 'tut-finale-architecture', title: 'Building a Closing Confabulation Act', chapter: 'Chapter 5', requiredTier: 'master', durationMinutes: 22, published: true },
];

const performanceStats = {
  sessionsStarted: 0,
  revealsCompleted: 0,
  byEffect: new Map<string, number>(),
};

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function verifySecretString(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function recordAudit(actorEmail: string, action: string, resourceType: string, resourceId: string, detail: string) {
  auditLogs.unshift({
    id: crypto.randomUUID(),
    actorEmail,
    action,
    resourceType,
    resourceId,
    detail,
    createdAt: new Date().toISOString(),
  });
  if (auditLogs.length > 200) auditLogs.length = 200;
}

function isSupabaseConfigured(): boolean {
  return Boolean(process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY);
}

function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function isPlayBillingConfigured(): boolean {
  return Boolean(process.env.GOOGLE_PLAY_PACKAGE_NAME);
}

function hasEnvAdminPasscode(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

function isAdminSetupComplete(): boolean {
  return hasEnvAdminPasscode() || Boolean(claimedAdminHash && claimedAdminSalt);
}

function createSession(payload: Omit<SessionRecord, 'token' | 'expiresAt'>): SessionRecord {
  const token = crypto.randomBytes(32).toString('hex');
  const session: SessionRecord = {
    ...payload,
    token,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  sessions.set(token, session);
  return session;
}

function getBearerSession(req: Request): SessionRecord | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  const record = sessions.get(token);
  if (!record) return null;
  if (Date.now() > record.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return record;
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = getBearerSession(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  (req as Request & { enigmaSession: SessionRecord }).enigmaSession = session;
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = getBearerSession(req);
  if (!session) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  if (session.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges are required for this resource.' });
    return;
  }
  (req as Request & { enigmaSession: SessionRecord }).enigmaSession = session;
  next();
}

function publicSessionView(session: SessionRecord) {
  return {
    token: session.token,
    user: {
      id: session.userId,
      email: session.email,
      displayName: session.displayName,
      stageName: session.stageName,
      role: session.role,
      tier: session.tier,
      isDemo: session.isDemo,
    },
  };
}

// Seed one deterministic non-admin showcase record so the Admin console starts meaningful
recordAudit('system@enigma.app', 'SYSTEM_BOOT', 'platform', 'enigma-server', 'ENIGMA runtime initialized in local demo persistence mode.');

const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

// Minimal security headers compatible with iframe preview
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  const allowedOrigin = process.env.APP_URL;
  const origin = req.headers.origin;
  if (origin && allowedOrigin && origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  next();
});

// Railway Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'enigma-mentalism',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    supabaseConfigured: isSupabaseConfigured(),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    razorpayConfigured: isRazorpayConfigured(),
    playBillingConfigured: isPlayBillingConfigured(),
  });
});

// Auth Status
app.get('/api/auth/status', (_req, res) => {
  res.json({
    supabaseConfigured: isSupabaseConfigured(),
    demoModeEnabled: appConfig.demoModeEnabled,
    adminConfigured: isAdminSetupComplete(),
    adminUsesEnvPasscode: hasEnvAdminPasscode(),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    razorpayConfigured: isRazorpayConfigured(),
    playBillingConfigured: isPlayBillingConfigured(),
  });
});

// Demo Performer Login (explicitly marked demo, never fakes Supabase auth or payment)
const demoSchema = z.object({
  displayName: z.string().trim().min(1).max(60).optional(),
  tier: z.enum(['free', 'pro', 'master']).optional(),
});

app.post('/api/auth/demo', (req, res) => {
  if (!appConfig.demoModeEnabled) {
    res.status(403).json({ error: 'Demo mode is currently disabled by the administrator.' });
    return;
  }
  const parsed = demoSchema.safeParse(req.body ?? {});
  const displayName = parsed.success && parsed.data.displayName ? parsed.data.displayName : 'Guest Mentalist';
  const tier: Tier = parsed.success && parsed.data.tier ? parsed.data.tier : 'master';
  const userId = `demo-${crypto.randomUUID().slice(0, 8)}`;
  const session = createSession({
    userId,
    email: 'demo@enigma.local',
    displayName,
    stageName: displayName,
    role: 'performer',
    tier,
    isDemo: true,
  });
  recordAudit(session.email, 'DEMO_LOGIN', 'session', userId, `Started performer demo session (${tier})`);
  res.status(200).json(publicSessionView(session));
});

// Local Register (when Supabase is not configured)
const registerSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(128),
  displayName: z.string().trim().min(2).max(60),
  stageName: z.string().trim().max(60).optional(),
});

app.post('/api/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid name, email address, and password (at least 8 characters).' });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  if (users.has(email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }
  const { salt, hash } = hashPassword(parsed.data.password);
  const now = new Date().toISOString();
  const user: StoredUser = {
    id: crypto.randomUUID(),
    email,
    displayName: parsed.data.displayName,
    stageName: parsed.data.stageName?.trim() || parsed.data.displayName,
    role: 'performer',
    tier: 'free',
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: now,
    lastActiveAt: now,
  };
  users.set(email, user);
  const session = createSession({
    userId: user.id,
    email: user.email,
    displayName: user.displayName,
    stageName: user.stageName,
    role: user.role,
    tier: user.tier,
    isDemo: !isSupabaseConfigured(),
  });
  recordAudit(user.email, 'USER_REGISTER', 'profile', user.id, 'Registered performer account');
  res.status(201).json(publicSessionView(session));
});

// Local Login
const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(128),
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email and password.' });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const user = users.get(email);
  if (!user || !verifyPassword(parsed.data.password, user.passwordSalt, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  user.lastActiveAt = new Date().toISOString();
  const session = createSession({
    userId: user.id,
    email: user.email,
    displayName: user.displayName,
    stageName: user.stageName,
    role: user.role,
    tier: user.tier,
    isDemo: !isSupabaseConfigured(),
  });
  recordAudit(user.email, 'USER_LOGIN', 'session', user.id, 'Signed in');
  res.status(200).json(publicSessionView(session));
});

// One-time Admin Setup (only when ADMIN_PASSCODE is unset and no admin hash claimed yet)
const adminSetupSchema = z.object({
  password: z.string().min(10, 'Admin password must be at least 10 characters.').max(128),
  email: z.string().trim().email().max(120).optional(),
});

app.post('/api/auth/admin/setup', (req, res) => {
  if (isAdminSetupComplete()) {
    res.status(409).json({ error: 'Admin access is already configured. Please sign in with your admin password.' });
    return;
  }
  const parsed = adminSetupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Password must be at least 10 characters.' });
    return;
  }
  const { salt, hash } = hashPassword(parsed.data.password);
  claimedAdminSalt = salt;
  claimedAdminHash = hash;
  const adminEmail = parsed.data.email?.toLowerCase() || 'admin@enigma.app';
  const session = createSession({
    userId: 'enigma-admin',
    email: adminEmail,
    displayName: 'ENIGMA Administrator',
    stageName: 'Director',
    role: 'admin',
    tier: 'master',
    isDemo: false,
  });
  recordAudit(adminEmail, 'ADMIN_SETUP_CLAIMED', 'admin', 'enigma-admin', 'Initial administrator credentials configured.');
  res.status(201).json(publicSessionView(session));
});

// Admin Login (verifies env ADMIN_PASSCODE first, or claimed scrypt hash)
const adminLoginSchema = z.object({
  password: z.string().min(1).max(128),
});

app.post('/api/auth/admin/login', (req, res) => {
  if (!isAdminSetupComplete()) {
    res.status(409).json({ error: 'Admin password has not been configured yet. Complete initial setup first.' });
    return;
  }
  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter the administrator password.' });
    return;
  }
  const valid = hasEnvAdminPasscode()
    ? verifySecretString(parsed.data.password, process.env.ADMIN_PASSCODE!.trim())
    : verifyPassword(parsed.data.password, claimedAdminSalt, claimedAdminHash);

  if (!valid) {
    res.status(401).json({ error: 'Administrator password did not match.' });
    return;
  }
  const session = createSession({
    userId: 'enigma-admin',
    email: 'admin@enigma.app',
    displayName: 'ENIGMA Administrator',
    stageName: 'Director',
    role: 'admin',
    tier: 'master',
    isDemo: false,
  });
  recordAudit(session.email, 'ADMIN_LOGIN', 'session', 'enigma-admin', 'Administrator signed into console');
  res.status(200).json(publicSessionView(session));
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const session = (req as Request & { enigmaSession: SessionRecord }).enigmaSession;
  res.json(publicSessionView(session));
});

app.post('/api/auth/logout', (req, res) => {
  const session = getBearerSession(req);
  if (session) {
    sessions.delete(session.token);
  }
  res.json({ ok: true });
});

// Track performance telemetry (counts only, never secret words!)
const eventSchema = z.object({
  effectId: z.string().trim().min(1).max(60),
  event: z.enum(['session_started', 'reveal_completed']),
});

app.post('/api/telemetry/performance', requireAuth, (req, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid performance event payload.' });
    return;
  }
  if (parsed.data.event === 'session_started') {
    performanceStats.sessionsStarted += 1;
  } else {
    performanceStats.revealsCompleted += 1;
  }
  performanceStats.byEffect.set(
    parsed.data.effectId,
    (performanceStats.byEffect.get(parsed.data.effectId) || 0) + 1
  );
  res.json({ ok: true });
});

// Server-side Gemini AI Script Assistant (never claims mind-reading!)
const scriptRequestSchema = z.object({
  effectTitle: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(40),
  audienceStyle: z.enum(['close-up', 'parlor', 'corporate', 'stage']).default('parlor'),
  tone: z.enum(['enigmatic', 'conversational', 'theatrical', 'minimalist']).default('enigmatic'),
  durationSeconds: z.number().int().min(30).max(600).default(150),
});

app.post('/api/ai/script', requireAuth, async (req, res) => {
  if (!appConfig.aiScriptAssistantEnabled) {
    res.status(403).json({ error: 'The AI Script Assistant is currently disabled in platform configuration.' });
    return;
  }
  const parsed = scriptRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please specify a valid effect title, audience setting, and tone.' });
    return;
  }
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Gemini script generation requires GEMINI_API_KEY to be configured in Settings > Secrets.',
      code: 'AI_NOT_CONFIGURED',
    });
    return;
  }

  try {
    const client =
      aiClient ||
      new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

    const { effectTitle, category, audienceStyle, tone, durationSeconds } = parsed.data;
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a theatrical scriptwriter for stage mentalists and magicians. Write concise, refined performance patter for transparent, performer-controlled stage illusions. NEVER claim that AI or technology can actually read minds or perform supernatural feats. Frame every script as theatrical storytelling, psychology, and showmanship. Return strict JSON matching the requested schema.',
      input: `Draft a ${durationSeconds}-second ${tone} ${audienceStyle} performance script for the routine "${effectTitle}" (category: ${category}). Include an opening hook, two spectator direction lines, a tension-building beat before the reveal, and a closing line plus one rehearsal tip.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            openingHook: { type: 'string' },
            directionLines: {
              type: 'array',
              items: { type: 'string' },
            },
            revealBeat: { type: 'string' },
            closingLine: { type: 'string' },
            rehearsalTip: { type: 'string' },
          },
          required: ['openingHook', 'directionLines', 'revealBeat', 'closingLine', 'rehearsalTip'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'The script generator returned an empty response. Please try again.' });
      return;
    }
    const script = JSON.parse(raw);
    res.json({ script });
  } catch (err) {
    console.error('[ENIGMA AI Script Error]', err);
    res.status(502).json({
      error: 'Unable to generate a performance script right now. Check your Gemini API key and try again.',
    });
  }
});

// Payment Architecture Readiness (Razorpay Web & Google Play Billing Android)
app.get('/api/payments/config', (_req, res) => {
  res.json({
    razorpay: {
      configured: isRazorpayConfigured(),
      keyIdPresent: Boolean(process.env.RAZORPAY_KEY_ID),
      webhookConfigured: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
    },
    googlePlay: {
      configured: isPlayBillingConfigured(),
      packageName: process.env.GOOGLE_PLAY_PACKAGE_NAME || null,
    },
    plans: [
      { id: 'free', name: 'Free', monthlyUsd: 0, annualUsd: 0, effectsLimit: 3 },
      { id: 'pro', name: 'Pro', monthlyUsd: 19, annualUsd: 180, effectsLimit: 7 },
      { id: 'master', name: 'Master', monthlyUsd: 49, annualUsd: 468, effectsLimit: 9 },
    ],
  });
});

const orderSchema = z.object({
  tier: z.enum(['pro', 'master']),
  billingCycle: z.enum(['monthly', 'annual']),
  provider: z.enum(['razorpay', 'google_play']),
});

app.post('/api/payments/create-order', requireAuth, (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Select a valid subscription tier, billing cycle, and payment provider.' });
    return;
  }
  const { provider, tier, billingCycle } = parsed.data;
  if (provider === 'razorpay' && !isRazorpayConfigured()) {
    res.status(503).json({
      code: 'PAYMENT_NOT_CONFIGURED',
      error: 'Razorpay credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on this server. No charge was attempted.',
      integrationTarget: {
        tier,
        billingCycle,
        provider: 'razorpay',
        webhookEndpoint: '/api/payments/razorpay/webhook',
      },
    });
    return;
  }
  if (provider === 'google_play' && !isPlayBillingConfigured()) {
    res.status(503).json({
      code: 'PAYMENT_NOT_CONFIGURED',
      error: 'Google Play Billing requires the Android React Native build and GOOGLE_PLAY_PACKAGE_NAME configuration. No charge was attempted.',
      integrationTarget: {
        tier,
        billingCycle,
        provider: 'google_play',
        sku: `enigma_${tier}_${billingCycle}`,
      },
    });
    return;
  }
  res.status(501).json({
    code: 'PAYMENT_HANDOFF_REQUIRED',
    error: 'Live provider checkout handler awaits merchant webhook activation. No payment was processed.',
  });
});

// Protected Admin Dashboard Routes
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const registeredUsers = Array.from(users.values()).map((u) => ({
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    stageName: u.stageName,
    role: u.role,
    tier: u.tier,
    createdAt: u.createdAt,
    lastActiveAt: u.lastActiveAt,
  }));

  const activeDemoSessions = Array.from(sessions.values()).filter((s) => s.role !== 'admin').length;
  const publishedEffects = adminEffects.filter((e) => e.published).length;

  const effectBreakdown = adminEffects.map((e) => ({
    id: e.id,
    title: e.title,
    category: e.category,
    runs: performanceStats.byEffect.get(e.id) || 0,
  }));

  res.json({
    config: appConfig,
    metrics: {
      totalUsers: registeredUsers.length,
      activeSessions: activeDemoSessions,
      publishedEffects,
      totalEffects: adminEffects.length,
      sessionsStarted: performanceStats.sessionsStarted,
      revealsCompleted: performanceStats.revealsCompleted,
      verifiedRevenueUsd: 0,
      pendingInvoices: 0,
    },
    users: registeredUsers,
    effects: adminEffects,
    tutorials: adminTutorials,
    effectBreakdown,
    auditLogs: auditLogs.slice(0, 50),
    subscriptionsSummary: [
      { tier: 'free', count: registeredUsers.filter((u) => u.tier === 'free').length, mrrUsd: 0 },
      { tier: 'pro', count: registeredUsers.filter((u) => u.tier === 'pro').length, mrrUsd: 0 },
      { tier: 'master', count: registeredUsers.filter((u) => u.tier === 'master').length, mrrUsd: 0 },
    ],
    integrations: {
      supabaseConfigured: isSupabaseConfigured(),
      razorpayConfigured: isRazorpayConfigured(),
      playBillingConfigured: isPlayBillingConfigured(),
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    },
  });
});

const updateConfigSchema = z.object({
  demoModeEnabled: z.boolean().optional(),
  aiScriptAssistantEnabled: z.boolean().optional(),
  maintenanceMode: z.boolean().optional(),
  offlineSyncEnabled: z.boolean().optional(),
  tagline: z.string().trim().min(4).max(120).optional(),
});

app.patch('/api/admin/config', requireAdmin, (req, res) => {
  const session = (req as Request & { enigmaSession: SessionRecord }).enigmaSession;
  const parsed = updateConfigSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid configuration update.' });
    return;
  }
  Object.assign(appConfig, parsed.data);
  recordAudit(session.email, 'CONFIG_UPDATED', 'app_config', 'global', JSON.stringify(parsed.data));
  res.json({ config: appConfig });
});

const updateEffectSchema = z.object({
  published: z.boolean().optional(),
  requiredTier: z.enum(['free', 'pro', 'master']).optional(),
});

app.patch('/api/admin/effects/:id', requireAdmin, (req, res) => {
  const session = (req as Request & { enigmaSession: SessionRecord }).enigmaSession;
  const effect = adminEffects.find((item) => item.id === req.params.id);
  if (!effect) {
    res.status(404).json({ error: 'Effect not found.' });
    return;
  }
  const parsed = updateEffectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid effect update.' });
    return;
  }
  if (typeof parsed.data.published === 'boolean') effect.published = parsed.data.published;
  if (parsed.data.requiredTier) effect.requiredTier = parsed.data.requiredTier;
  effect.version += 1;
  recordAudit(session.email, 'EFFECT_UPDATED', 'effects', effect.id, `Updated v${effect.version}`);
  res.json({ effect });
});

const updateUserTierSchema = z.object({
  tier: z.enum(['free', 'pro', 'master']),
});

app.patch('/api/admin/users/:id/tier', requireAdmin, (req, res) => {
  const session = (req as Request & { enigmaSession: SessionRecord }).enigmaSession;
  const user = Array.from(users.values()).find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  const parsed = updateUserTierSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid subscription tier.' });
    return;
  }
  user.tier = parsed.data.tier;
  recordAudit(session.email, 'SUBSCRIPTION_UPDATED', 'subscriptions', user.id, `Set tier to ${user.tier}`);
  res.json({ user: { id: user.id, email: user.email, tier: user.tier } });
});

const createTutorialSchema = z.object({
  title: z.string().trim().min(3).max(90),
  chapter: z.string().trim().min(2).max(30),
  requiredTier: z.enum(['free', 'pro', 'master']),
  durationMinutes: z.number().int().min(1).max(120),
});

app.post('/api/admin/tutorials', requireAdmin, (req, res) => {
  const session = (req as Request & { enigmaSession: SessionRecord }).enigmaSession;
  const parsed = createTutorialSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all tutorial fields.' });
    return;
  }
  const item: AdminTutorialItem = {
    id: `tut-${crypto.randomUUID().slice(0, 6)}`,
    title: parsed.data.title,
    chapter: parsed.data.chapter,
    requiredTier: parsed.data.requiredTier,
    durationMinutes: parsed.data.durationMinutes,
    published: true,
  };
  adminTutorials.push(item);
  recordAudit(session.email, 'TUTORIAL_CREATED', 'tutorials', item.id, item.title);
  res.status(201).json({ tutorial: item });
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(503).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ENIGMA server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ENIGMA server:', err);
  process.exit(1);
});
