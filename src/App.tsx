import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { GoldParticles } from './components/GoldParticles';
import { EFFECTS_CATALOG, getEffectById } from './engine/effectsCatalog';
import {
  applySecretInput,
  canAccessEffect,
  createHistoryEntry,
  createSession,
  requestReveal,
  resetSession,
  startPerformance,
} from './engine/effectEngine';
import type {
  AppRoute,
  AuthUser,
  EffectCategory,
  PerformanceHistoryEntry,
  PerformanceSession,
  SecretPayload,
  SessionMode,
} from './engine/types';
import { enigmaApi, type AuthStatusResponse } from './lib/api';
import {
  clearLocalPerformanceData,
  loadFavourites,
  loadHistory,
  loadOnboardingDone,
  loadPracticeChecks,
  loadPreferences,
  saveFavourites,
  saveHistory,
  saveOnboardingDone,
  savePracticeChecks,
  savePreferences,
  type UserPreferences,
} from './lib/storage';
import { AcademyView } from './views/AcademyView';
import { AdminView } from './views/AdminView';
import { AuthView } from './views/AuthView';
import { DashboardView } from './views/DashboardView';
import { EffectDetailView } from './views/EffectDetailView';
import { FavouritesView } from './views/FavouritesView';
import { InvisibleView } from './views/InvisibleView';
import { LibraryView } from './views/LibraryView';
import { MentalistView } from './views/MentalistView';
import { OnboardingView } from './views/OnboardingView';
import { PerformanceView } from './views/PerformanceView';
import { PracticeView } from './views/PracticeView';
import { ProfileView } from './views/ProfileView';
import { RevealView } from './views/RevealView';
import { SplashView } from './views/SplashView';
import { SubscriptionView } from './views/SubscriptionView';

const PAGE_TITLES: Record<AppRoute, string> = {
  splash: 'ENIGMA',
  onboarding: 'Welcome',
  auth: 'Sign In',
  dashboard: 'Studio Dashboard',
  invisible: 'ENIGMA Invisible',
  mentalist: 'AI Mentalist',
  library: 'Effects Library',
  detail: 'Routine Briefing',
  session: 'Live Performance',
  reveal: 'Prediction Reveal',
  practice: 'Practice Mode',
  academy: 'Academy',
  favourites: 'Favourites',
  profile: 'Profile & Settings',
  subscription: 'Membership',
  admin: 'Admin Console',
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>('splash');
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [selectedEffectId, setSelectedEffectId] = useState<string>('word-prediction');
  const [libraryCategory, setLibraryCategory] = useState<'All' | EffectCategory>('All');
  const [session, setSession] = useState<PerformanceSession>(() => createSession('word-prediction', 'standard'));
  const [secretDraft, setSecretDraft] = useState<Partial<SecretPayload>>({ primaryValue: '' });
  const [sessionError, setSessionError] = useState<string>('');

  const [favourites, setFavourites] = useState<string[]>(() => loadFavourites());
  const [history, setHistory] = useState<PerformanceHistoryEntry[]>(() => loadHistory());
  const [practiceChecks, setPracticeChecks] = useState<Record<string, number[]>>(() => loadPracticeChecks());
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());

  const refreshAuthStatus = () => {
    enigmaApi
      .getAuthStatus()
      .then(setAuthStatus)
      .catch(() => setAuthStatus(null));
  };

  useEffect(() => {
    refreshAuthStatus();

    // Support ?autostart=1 to jump directly into the dashboard for testing / fast launch
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      enigmaApi
        .demoLogin('Guest Mentalist', 'master')
        .then((res) => {
          setAuthToken(res.token);
          setUser(res.user);
          saveOnboardingDone(true);
          setRoute('dashboard');
        })
        .catch(() => setRoute('auth'));
    }
  }, []);

  const currentEffect = useMemo(
    () => getEffectById(selectedEffectId) || EFFECTS_CATALOG[0],
    [selectedEffectId]
  );

  const handleAuthenticated = (token: string, authenticatedUser: AuthUser) => {
    setAuthToken(token);
    setUser(authenticatedUser);
    saveOnboardingDone(true);
    setRoute('dashboard');
  };

  const handleSkipToDemo = async () => {
    try {
      const res = await enigmaApi.demoLogin('Guest Mentalist', 'master');
      handleAuthenticated(res.token, res.user);
    } catch {
      setRoute('auth');
    }
  };

  const handleSplashContinue = () => {
    if (loadOnboardingDone()) {
      setRoute(user ? 'dashboard' : 'auth');
    } else {
      setRoute('onboarding');
    }
  };

  const handleToggleFavourite = (effectId: string) => {
    setFavourites((prev) => {
      const next = prev.includes(effectId) ? prev.filter((id) => id !== effectId) : [...prev, effectId];
      saveFavourites(next);
      return next;
    });
  };

  const handleStartEffect = (effectId: string, mode: SessionMode = 'standard') => {
    const effect = getEffectById(effectId);
    if (!effect) return;
    if (user && !canAccessEffect(user.tier, effect.requiredTier)) {
      setRoute('subscription');
      return;
    }
    setSelectedEffectId(effectId);
    setSession(createSession(effectId, mode));
    setSecretDraft({ primaryValue: '' });
    setSessionError('');
    setRoute(mode === 'invisible' ? 'invisible' : 'session');
  };

  const handleSelectInvisibleEffect = (effectId: string) => {
    setSelectedEffectId(effectId);
    setSession(createSession(effectId, 'invisible'));
    setSecretDraft({ primaryValue: '' });
    setSessionError('');
  };

  const handleArmSecret = (effectId = selectedEffectId, mode: SessionMode = session.mode) => {
    const effect = getEffectById(effectId) || currentEffect;
    const baseSession = session.effectId === effect.id ? session : createSession(effect.id, mode);
    const result = applySecretInput(baseSession, effect, secretDraft);
    if (result.error) {
      setSessionError(result.error);
      return;
    }
    setSessionError('');
    setSession(result.session);
    enigmaApi.recordPerformanceEvent(authToken, effect.id, 'session_started');
  };

  const handleStartPerforming = () => {
    const result = startPerformance(session);
    if (result.error) {
      setSessionError(result.error);
      return;
    }
    setSessionError('');
    setSession(result.session);
    if (route === 'invisible') {
      setRoute('session');
    }
  };

  const handleRequestReveal = () => {
    const result = requestReveal(session, Boolean(user));
    if (result.error) {
      setSessionError(result.error);
      return;
    }
    setSessionError('');
    setSession(result.session);
    const effect = getEffectById(result.session.effectId) || currentEffect;
    const entry = createHistoryEntry(effect, result.session);
    setHistory((prev) => {
      const next = [entry, ...prev];
      saveHistory(next);
      return next;
    });
    enigmaApi.recordPerformanceEvent(authToken, effect.id, 'reveal_completed');
    setRoute('reveal');
  };

  const handleResetCurrent = (stayInInvisible = false) => {
    const nextMode: SessionMode = stayInInvisible ? 'invisible' : 'standard';
    setSession(resetSession(selectedEffectId, nextMode));
    setSecretDraft({ primaryValue: '' });
    setSessionError('');
    if (!stayInInvisible) {
      setRoute('session');
    }
  };

  const handleTogglePracticeCheck = (effectId: string, index: number) => {
    setPracticeChecks((prev) => {
      const currentList = prev[effectId] || [];
      const nextList = currentList.includes(index)
        ? currentList.filter((i) => i !== index)
        : [...currentList, index];
      const nextMap = { ...prev, [effectId]: nextList };
      savePracticeChecks(nextMap);
      return nextMap;
    });
  };

  const handleResetPracticeChecks = (effectId: string) => {
    setPracticeChecks((prev) => {
      const nextMap = { ...prev, [effectId]: [] };
      savePracticeChecks(nextMap);
      return nextMap;
    });
  };

  const handleUpdatePreferences = (next: UserPreferences) => {
    setPreferences(next);
    savePreferences(next);
  };

  const handleClearHistory = () => {
    clearLocalPerformanceData();
    setHistory([]);
    setPracticeChecks({});
  };

  const handleSignOut = async () => {
    await enigmaApi.logout(authToken).catch(() => ({ ok: true }));
    setAuthToken(null);
    setUser(null);
    setSession(createSession('word-prediction', 'standard'));
    setSecretDraft({ primaryValue: '' });
    setRoute('auth');
  };

  const showParticles = preferences.showParticles && !preferences.reducedMotion;

  if (route === 'splash') {
    return (
      <>
        <GoldParticles enabled={showParticles} density="subtle" />
        <SplashView onContinue={handleSplashContinue} onSkipToDemo={handleSkipToDemo} />
      </>
    );
  }

  if (route === 'onboarding') {
    return (
      <>
        <GoldParticles enabled={showParticles} density="subtle" />
        <OnboardingView
          onFinish={() => {
            saveOnboardingDone(true);
            setRoute(user ? 'dashboard' : 'auth');
          }}
        />
      </>
    );
  }

  if (!user || route === 'auth') {
    return (
      <>
        <GoldParticles enabled={showParticles} density="subtle" />
        <AuthView authStatus={authStatus} onAuthenticated={handleAuthenticated} />
      </>
    );
  }

  return (
    <>
      <GoldParticles enabled={showParticles && route !== 'reveal'} density="subtle" />
      <AppShell
        route={route}
        pageTitle={PAGE_TITLES[route]}
        user={user}
        favouritesCount={favourites.length}
        onNavigate={(next) => {
          setSessionError('');
          setRoute(next);
        }}
        onQuickStart={() => handleStartEffect('word-prediction', 'standard')}
      >
        {route === 'dashboard' && (
          <DashboardView
            user={user}
            effects={EFFECTS_CATALOG}
            favourites={favourites}
            history={history}
            onOpenEffect={(id) => {
              setSelectedEffectId(id);
              setRoute('detail');
            }}
            onStartEffect={(id) => handleStartEffect(id, 'standard')}
            onToggleFavourite={handleToggleFavourite}
            onNavigate={setRoute}
            onSelectCategory={(cat) => {
              setLibraryCategory(cat);
              setRoute('library');
            }}
          />
        )}

        {route === 'invisible' && (
          <InvisibleView
            user={user}
            effects={EFFECTS_CATALOG}
            session={session}
            selectedEffectId={selectedEffectId}
            draft={secretDraft}
            error={sessionError}
            onSelectEffect={handleSelectInvisibleEffect}
            onDraftChange={setSecretDraft}
            onArmSecret={handleArmSecret}
            onStartRoutine={handleStartPerforming}
            onRevealResult={handleRequestReveal}
            onResetSession={() => handleResetCurrent(true)}
            onReturnHome={() => setRoute('dashboard')}
            onOpenSubscription={() => setRoute('subscription')}
          />
        )}

        {route === 'mentalist' && (
          <MentalistView
            user={user}
            authToken={authToken}
            effects={EFFECTS_CATALOG}
            onStartEffect={(id) => handleStartEffect(id, 'standard')}
            onOpenEffect={(id) => {
              setSelectedEffectId(id);
              setRoute('detail');
            }}
            onOpenSubscription={() => setRoute('subscription')}
          />
        )}

        {route === 'library' && (
          <LibraryView
            key={libraryCategory}
            user={user}
            effects={EFFECTS_CATALOG}
            favourites={favourites}
            initialCategory={libraryCategory}
            onOpenEffect={(id) => {
              setSelectedEffectId(id);
              setRoute('detail');
            }}
            onStartEffect={(id) => handleStartEffect(id, 'standard')}
            onToggleFavourite={handleToggleFavourite}
            onOpenSubscription={() => setRoute('subscription')}
          />
        )}

        {route === 'detail' && (
          <EffectDetailView
            user={user}
            effect={currentEffect}
            isFavourite={favourites.includes(currentEffect.id)}
            onBack={() => setRoute('library')}
            onToggleFavourite={() => handleToggleFavourite(currentEffect.id)}
            onStartPerformance={() => handleStartEffect(currentEffect.id, 'standard')}
            onOpenPractice={() => setRoute('practice')}
            onOpenSubscription={() => setRoute('subscription')}
          />
        )}

        {route === 'session' && (
          <PerformanceView
            effect={currentEffect}
            session={session}
            draft={secretDraft}
            error={sessionError}
            onDraftChange={setSecretDraft}
            onArmSecret={() => handleArmSecret(currentEffect.id, session.mode)}
            onStartPerforming={handleStartPerforming}
            onRequestReveal={handleRequestReveal}
            onReset={() => handleResetCurrent(false)}
            onBack={() => setRoute('dashboard')}
          />
        )}

        {route === 'reveal' && (
          <RevealView
            effect={currentEffect}
            session={session}
            particlesEnabled={showParticles}
            onResetAndRepeat={() => handleResetCurrent(false)}
            onReturnToDashboard={() => setRoute('dashboard')}
          />
        )}

        {route === 'practice' && (
          <PracticeView
            effects={EFFECTS_CATALOG}
            practiceChecks={practiceChecks}
            initialEffectId={selectedEffectId}
            onToggleCheck={handleTogglePracticeCheck}
            onResetChecks={handleResetPracticeChecks}
            onLaunchEffect={(id) => handleStartEffect(id, 'practice')}
          />
        )}

        {route === 'academy' && (
          <AcademyView user={user} onOpenSubscription={() => setRoute('subscription')} />
        )}

        {route === 'favourites' && (
          <FavouritesView
            effects={EFFECTS_CATALOG}
            favourites={favourites}
            onToggleFavourite={handleToggleFavourite}
            onStartEffect={(id) => handleStartEffect(id, 'standard')}
            onBrowseLibrary={() => setRoute('library')}
          />
        )}

        {route === 'profile' && (
          <ProfileView
            user={user}
            preferences={preferences}
            historyCount={history.length}
            supabaseConfigured={Boolean(authStatus?.supabaseConfigured)}
            onUpdatePreferences={handleUpdatePreferences}
            onClearHistory={handleClearHistory}
            onSignOut={handleSignOut}
          />
        )}

        {route === 'subscription' && <SubscriptionView user={user} authToken={authToken} />}

        {route === 'admin' && (
          <AdminView
            user={user}
            authToken={authToken}
            authStatus={authStatus}
            onAdminAuthenticated={(token, adminUser) => {
              setAuthToken(token);
              setUser(adminUser);
            }}
            onRefreshStatus={refreshAuthStatus}
          />
        )}
      </AppShell>
    </>
  );
}
