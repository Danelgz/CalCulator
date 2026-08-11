"use client";

import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowRight, Check, Globe2, LockKeyhole, Sparkles } from "lucide-react";
import CalCulatorApp from "@/components/CalCulatorApp";
import { auth, db, firebaseConfigured } from "@/lib/firebase";
import { defaultPreferences, type AppPreferences } from "@/lib/i18n";
import { calculatePlan, type ActivityLevel, type DailyGoals, type GoalType, type PlanInputs, type Sex, type UserPlan } from "@/lib/plan";

type AuthMode = "login" | "signup";

const authMessages: Record<string, string> = {
  "auth/invalid-credential": "El email o la contraseña no son correctos.",
  "auth/invalid-email": "Introduce un email válido.",
  "auth/email-already-in-use": "Ya existe una cuenta con este email.",
  "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
  "auth/popup-closed-by-user": "Se cerró la ventana de Google antes de terminar.",
  "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo de nuevo.",
  "auth/operation-not-allowed": "Activa este método de acceso en Firebase Console.",
};

function getAuthMessage(error: unknown) {
  if (error && typeof error === "object" && "code" in error) {
    return authMessages[String(error.code)] || "No se pudo completar el acceso. Inténtalo de nuevo.";
  }
  return error instanceof Error ? error.message : "No se pudo completar el acceso.";
}

function ConfigNotice() {
  return (
    <main className="auth-shell auth-shell--single">
      <section className="config-card">
        <div className="brand-mark">CalCulator</div>
        <div className="config-icon"><LockKeyhole size={24} /></div>
        <span className="kicker">Configuración pendiente</span>
        <h1>Conecta Firebase para empezar</h1>
        <p>La aplicación ya está preparada para Google y email. Añade las variables públicas de Firebase en Vercel y activa ambos proveedores de acceso en Firebase Console.</p>
        <code>NEXT_PUBLIC_FIREBASE_API_KEY<br />NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN<br />NEXT_PUBLIC_FIREBASE_PROJECT_ID<br />NEXT_PUBLIC_FIREBASE_APP_ID</code>
      </section>
    </main>
  );
}

function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleEmailAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "signup") await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (authError) {
      setError(getAuthMessage(authError));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (!auth) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (authError) {
      setError(getAuthMessage(authError));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (!auth || !email.trim()) {
      setError("Escribe tu email para recibir el enlace de recuperación.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice("Te hemos enviado un enlace para restablecer la contraseña.");
    } catch (authError) {
      setError(getAuthMessage(authError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <div className="auth-visual-top"><div className="brand-mark">CalCulator</div><span>Nutrition, simplified.</span></div>
        <div className="auth-message"><span className="kicker">Your everyday food companion</span><h1>Know what you eat.<br /><em>Feel in control.</em></h1><p>Scan your meal, discover its nutrition and build a plan that fits your real life.</p></div>
        <div className="auth-orbit"><div className="auth-orbit-core"><Sparkles size={26} /><strong>AI-powered</strong><span>food insights</span></div><span className="orbit-label orbit-label--one">Calories</span><span className="orbit-label orbit-label--two">Macros</span><span className="orbit-label orbit-label--three">Progress</span></div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-heading"><span className="kicker">Welcome back</span><h2>{mode === "login" ? "Sign in to CalCulator" : "Create your account"}</h2><p>{mode === "login" ? "Your personal nutrition dashboard is waiting." : "Start with a plan made for you."}</p></div>
          <button type="button" className="provider-button" onClick={handleGoogleAuth} disabled={busy}><Globe2 size={18} /> Continue with Google</button>
          <div className="auth-divider"><span>or continue with email</span></div>
          <form className="auth-form" onSubmit={handleEmailAuth}>
            <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
            <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={6} required /></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <button type="submit" className="dark-button auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={16} /></button>
          </form>
          {mode === "login" && <button type="button" className="text-button auth-reset" onClick={handleReset} disabled={busy}>Forgot your password?</button>}
          <p className="auth-switch">{mode === "login" ? "New to CalCulator?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); setNotice(null); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></p>
          <small className="auth-legal">By continuing, you agree to use CalCulator as a personal nutrition estimate tool.</small>
        </div>
      </section>
    </main>
  );
}

function OnboardingScreen({ user, onComplete }: { user: User; onComplete: (inputs: PlanInputs) => Promise<void> }) {
  const [form, setForm] = useState<PlanInputs>({ name: user.displayName || "", age: 30, sex: "other", heightCm: 170, weightKg: 70, activity: "moderate", goal: "maintain" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const update = <K extends keyof PlanInputs>(key: K, value: PlanInputs[K]) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onComplete({ ...form, name: form.name.trim() || "Mi plan" });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar tu plan.");
      setBusy(false);
    }
  };

  return (
    <main className="onboarding-shell">
      <div className="onboarding-card">
        <div className="onboarding-progress"><span className="brand-mark">CalCulator</span><span>Step 1 of 1</span></div>
        <div className="onboarding-heading"><span className="kicker">Your personal starting point</span><h1>Build your plan.</h1><p>Answer a few questions and we’ll set your daily calories and macros. You can adjust them later.</p></div>
        <form className="onboarding-form" onSubmit={submit}>
          <label className="onboarding-field onboarding-field--wide">Your name<input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="How should we call you?" autoComplete="name" /></label>
          <div className="onboarding-grid"><label className="onboarding-field">Age<input type="number" min="13" max="100" value={form.age} onChange={(event) => update("age", Number(event.target.value))} required /></label><label className="onboarding-field">Sex<select value={form.sex} onChange={(event) => update("sex", event.target.value as Sex)}><option value="female">Female</option><option value="male">Male</option><option value="other">Prefer not to say</option></select></label><label className="onboarding-field">Height (cm)<input type="number" min="120" max="230" value={form.heightCm} onChange={(event) => update("heightCm", Number(event.target.value))} required /></label><label className="onboarding-field">Weight (kg)<input type="number" min="35" max="300" value={form.weightKg} onChange={(event) => update("weightKg", Number(event.target.value))} required /></label></div>
          <div className="onboarding-section-label">How active are you?</div>
          <div className="choice-grid">{([ ["low", "Mostly seated", "Little structured exercise"], ["moderate", "Active", "Exercise a few times a week"], ["high", "Very active", "Frequent training or active work"] ] as const).map(([value, label, description]) => <button key={value} type="button" className={`choice-card ${form.activity === value ? "choice-card--active" : ""}`} onClick={() => update("activity", value as ActivityLevel)}><span>{label}</span><small>{description}</small></button>)}</div>
          <div className="onboarding-section-label">What is your main goal?</div>
          <div className="choice-grid choice-grid--goals">{([ ["lose", "Lose weight", "A steady calorie deficit"], ["maintain", "Maintain", "Stay close to your needs"], ["gain", "Build strength", "A gentle calorie surplus"] ] as const).map(([value, label, description]) => <button key={value} type="button" className={`choice-card ${form.goal === value ? "choice-card--active" : ""}`} onClick={() => update("goal", value as GoalType)}><span>{label}</span><small>{description}</small></button>)}</div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <div className="onboarding-actions"><span><Check size={15} /> Your plan is private to your account</span><button type="submit" className="dark-button" disabled={busy}>{busy ? "Creating plan…" : "Create my plan"}<ArrowRight size={16} /></button></div>
        </form>
        <p className="onboarding-note">CalCulator provides estimates for general wellness and does not replace professional medical advice.</p>
      </div>
    </main>
  );
}

export default function AuthGate() {
  const [user, setUser] = useState<User | null>(null);
  const [plan, setPlan] = useState<UserPlan | null>(null);
  const [preferences, setPreferences] = useState<AppPreferences>(defaultPreferences);
  const [authReady, setAuthReady] = useState(!firebaseConfigured);
  const [planLoading, setPlanLoading] = useState(false);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !db) {
        setPlan(null);
        setPreferences(defaultPreferences);
        setPlanLoading(false);
        setAuthReady(true);
        return;
      }
      setPlanLoading(true);
      void (async () => {
        try {
          const snapshot = await getDoc(doc(db, "users", nextUser.uid, "profile", "plan"));
          const preferencesSnapshot = await getDoc(doc(db, "users", nextUser.uid, "profile", "preferences"));
          setPlan(snapshot.exists() ? snapshot.data() as UserPlan : null);
          setPreferences(preferencesSnapshot.exists() ? { ...defaultPreferences, ...(preferencesSnapshot.data() as Partial<AppPreferences>) } : defaultPreferences);
        } catch {
          setPlan(null);
          setPreferences(defaultPreferences);
        } finally {
          setPlanLoading(false);
          setAuthReady(true);
        }
      })();
    });
  }, []);

  const savePlan = async (inputs: PlanInputs) => {
    if (!user || !db) throw new Error("Firebase todavía no está conectado.");
    const nextPlan = calculatePlan(inputs);
    await setDoc(doc(db, "users", user.uid, "profile", "plan"), { ...nextPlan, updatedAt: serverTimestamp() }, { merge: true });
    setPlan(nextPlan);
    return nextPlan;
  };

  const createPlan = async (inputs: PlanInputs) => {
    await savePlan(inputs);
  };

  const updateGoals = async (goals: DailyGoals) => {
    if (!user || !db || !plan) return;
    await setDoc(doc(db, "users", user.uid, "profile", "plan"), { ...goals, updatedAt: serverTimestamp() }, { merge: true });
    setPlan((current) => current ? { ...current, ...goals } : current);
  };

  const savePreferences = async (nextPreferences: AppPreferences) => {
    if (!user || !db) throw new Error("Firebase todavía no está conectado.");
    await setDoc(doc(db, "users", user.uid, "profile", "preferences"), { ...nextPreferences, updatedAt: serverTimestamp() }, { merge: true });
    setPreferences(nextPreferences);
  };

  if (!firebaseConfigured || !auth || !db) return <ConfigNotice />;
  if (!authReady || (user && planLoading)) return <main className="app-loading"><div className="loading-mark">CalCulator</div><div className="processing-spinner" /><p>Preparing your personal space…</p></main>;
  if (!user) return <AuthScreen />;
  if (!plan) return <OnboardingScreen user={user} onComplete={createPlan} />;
  return <CalCulatorApp user={user} plan={plan} preferences={preferences} onPreferencesSave={savePreferences} onPlanSave={updateGoals} onInterviewSave={savePlan} onSignOut={() => { if (auth) void signOut(auth); }} />;
}
