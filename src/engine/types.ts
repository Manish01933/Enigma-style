export type SubscriptionTier = 'free' | 'pro' | 'master';
export type UserRole = 'performer' | 'admin';
export type EffectCategory = 'Prediction' | 'Numerical' | 'Perception' | 'Psychological' | 'Visual' | 'Stage';
export type EffectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Signature';
export type SessionStatus = 'draft' | 'armed' | 'performing' | 'revealed' | 'reset';
export type SessionMode = 'standard' | 'invisible' | 'practice';

export type SecretInputType =
  | 'word'
  | 'number'
  | 'colour'
  | 'object'
  | 'name'
  | 'location'
  | 'symbol'
  | 'drawing'
  | 'triple';

export interface SecretPayload {
  kind: SecretInputType;
  primaryValue: string;
  secondaryValue?: string;
  tertiaryValue?: string;
  accentColor?: string;
  drawingDataUrl?: string;
  performerCue?: string;
  updatedAt: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface SpectatorContent {
  headline: string;
  instruction: string;
  steps: string[];
  revealLeadIn: string;
}

export interface PerformerContent {
  methodTitle: string;
  methodSummary: string;
  transparencyNote: string;
  secretLabel: string;
  secretPlaceholder: string;
  instructions: string[];
  rehearsalChecklist: string[];
  presetSuggestions: string[];
}

export interface RevealPresentation {
  displayTitle: string;
  mainValue: string;
  subValues: string[];
  accentColor?: string;
  drawingDataUrl?: string;
  footerNote: string;
}

export interface EffectDefinition {
  id: string;
  title: string;
  shortTitle: string;
  category: EffectCategory;
  difficulty: EffectDifficulty;
  requiredTier: SubscriptionTier;
  durationMinutes: number;
  featured: boolean;
  offlineCapable: boolean;
  imageUrl?: string;
  accentMotif: 'envelope' | 'chronos' | 'prism' | 'compass' | 'silhouette' | 'pin' | 'zener' | 'sketch' | 'crown';
  summary: string;
  secretInputType: SecretInputType;
  spectator: SpectatorContent;
  performer: PerformerContent;
}

export interface PerformanceSession {
  id: string;
  effectId: string;
  mode: SessionMode;
  status: SessionStatus;
  secret: SecretPayload | null;
  startedAt: string | null;
  revealedAt: string | null;
  venueNote: string;
}

export interface PerformanceHistoryEntry {
  id: string;
  effectId: string;
  effectTitle: string;
  category: EffectCategory;
  mode: SessionMode;
  venueNote: string;
  durationSeconds: number;
  performedAt: string;
  revealPreview: string;
}

export interface AcademyTutorial {
  id: string;
  chapter: string;
  title: string;
  durationMinutes: number;
  requiredTier: SubscriptionTier;
  summary: string;
  keyTakeaways: string[];
  bodyParagraphs: string[];
  imageUrl?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  stageName: string;
  role: UserRole;
  tier: SubscriptionTier;
  isDemo: boolean;
}

export interface GeneratedScript {
  openingHook: string;
  directionLines: string[];
  revealBeat: string;
  closingLine: string;
  rehearsalTip: string;
}

export type AppRoute =
  | 'splash'
  | 'onboarding'
  | 'auth'
  | 'dashboard'
  | 'invisible'
  | 'mentalist'
  | 'library'
  | 'detail'
  | 'session'
  | 'reveal'
  | 'practice'
  | 'academy'
  | 'favourites'
  | 'profile'
  | 'subscription'
  | 'admin';
