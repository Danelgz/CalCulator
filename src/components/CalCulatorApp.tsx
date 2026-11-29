"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import type { User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { demoAnalysis, scaleAnalysis, type FoodAnalysis } from "@/lib/nutrition";
import { accentOptions, getCoachCopy, getConversationCopy, getCopy, getFoodActionCopy, getLocale, getVoiceCopy, getVoiceSettingsCopy, getWaterCopy, themeOptions, type AppCopy, type AppPreferences, type CoachCopy, type FoodActionCopy, type LanguageCode, type WaterCopy } from "@/lib/i18n";
import { db } from "@/lib/firebase";
import type { ActivityLevel, DailyGoals, GoalType, PlanInputs, Sex, UserPlan } from "@/lib/plan";
import {
  ArrowLeft,
  Barcode,
  BookOpen,
  Camera,
  ChartNoAxesCombined,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Droplets,
  Flame,
  Globe2,
  HeartPulse,
  House,
  ImagePlus,
  Info,
  LogOut,
  Menu,
  MessageCircle,
  Minus,
  MoreHorizontal,
  Mic,
  Pencil,
  Plus,
  ScanLine,
  Settings,
  Send,
  Sparkles,
  Square,
  Tags,
  Trash2,
  Utensils,
  Volume2,
  Wheat,
} from "lucide-react";

type Screen = "today" | "scan" | "result" | "manual" | "plan" | "progress" | "coach" | "settings";
type ScanMode = "food" | "label";

type FoodEntry = {
  name: string;
  image: string;
  date: string;
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

type ManualFood = { name: string; calories: number; protein: number; carbs: number; fats: number; amount: string };

async function authenticatedJsonHeaders(user: User) {
  return { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` };
}

function dateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dateFromKey(key: string) {
  return new Date(`${key}T12:00:00`);
}

function startOfWeek(date: Date) {
  const result = new Date(date);
  result.setHours(12, 0, 0, 0);
  const day = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - day);
  return result;
}

function formatDate(date: Date, options: Intl.DateTimeFormatOptions, locale = "en-US") {
  return new Intl.DateTimeFormat(locale, options).format(date);
}

function IconBadge({ children, color = "coral" }: { children: React.ReactNode; color?: string }) {
  return <span className={`icon-badge icon-badge--${color}`}>{children}</span>;
}

function Sidebar({ screen, onNavigate, user, plan, onSignOut, copy, coachCopy }: { screen: Screen; onNavigate: (next: Screen) => void; user: User; plan: UserPlan; onSignOut: () => void; copy: AppCopy; coachCopy: CoachCopy }) {
  const items = [
    { label: copy.today, icon: House, screen: "today" as const },
    { label: copy.plan, icon: CalendarIcon, screen: "plan" as const },
    { label: copy.meals, icon: Utensils, screen: "manual" as const },
    { label: copy.scanFood, icon: Camera, screen: "scan" as const },
    { label: copy.progress, icon: ChartNoAxesCombined, screen: "progress" as const },
    { label: coachCopy.label, icon: MessageCircle, screen: "coach" as const },
    { label: copy.settings, icon: Settings, screen: "settings" as const },
  ];

  return (
    <aside className="sidebar">
      <div className="brand-mark">CalCulator</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {items.map(({ label, icon: Icon, screen: destination }) => {
          const active = destination === screen;
          return (
            <button
              key={label}
              type="button"
              className={`nav-item ${active ? "nav-item--active" : ""}`}
              onClick={() => destination && onNavigate(destination)}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={21} strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
      <button type="button" className="account-card" onClick={onSignOut} title={copy.signOut}>
        <div className="avatar">{(plan.name || user.displayName || user.email || "U").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</div>
        <div>
          <strong>{plan.name || user.displayName || user.email || "Your account"}</strong>
          <span>{copy.signOut}</span>
        </div>
        <ChevronRight size={17} className="account-chevron" />
      </button>
    </aside>
  );
}

function CalendarIcon({ size, strokeWidth }: { size?: number; strokeWidth?: number }) {
  return <span className="calendar-icon" aria-hidden="true"><span>{size ? "" : ""}</span><CalendarGlyph size={size} strokeWidth={strokeWidth} /></span>;
}

function CalendarGlyph({ size = 21, strokeWidth = 1.8 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth={strokeWidth} />
      <path d="M7 3.5v3M17 3.5v3M3.5 9.5h17" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
      <path d="M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function Header({ onMenu, title }: { onMenu: () => void; title: string }) {
  return (
    <header className="topbar">
      <button type="button" className="mobile-menu" onClick={onMenu} aria-label="Open menu"><Menu size={21} /></button>
      <div className="mobile-title">{title}</div>
      <div className="topbar-actions">
        <button type="button" className="round-icon" aria-label="Help"><CircleHelp size={20} strokeWidth={1.8} /></button>
      </div>
    </header>
  );
}

function MobileNav({ screen, onNavigate, onScan, copy }: { screen: Screen; onNavigate: (next: Screen) => void; onScan: () => void; copy: AppCopy }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button type="button" className={screen === "today" ? "mobile-nav-item mobile-nav-item--active" : "mobile-nav-item"} onClick={() => onNavigate("today")}><House size={17} /><span>{copy.home}</span></button>
      <button type="button" className={`mobile-nav-item ${screen === "plan" ? "mobile-nav-item--active" : ""}`} onClick={() => onNavigate("plan")}><CalendarIcon size={17} /><span>{copy.plan}</span></button>
      <button type="button" className="mobile-scan-button" onClick={onScan} aria-label={copy.scanFood}><Camera size={18} /></button>
      <button type="button" className={`mobile-nav-item ${screen === "progress" ? "mobile-nav-item--active" : ""}`} onClick={() => onNavigate("progress")}><ChartNoAxesCombined size={17} /><span>{copy.analysis}</span></button>
      <button type="button" className={`mobile-nav-item ${screen === "settings" ? "mobile-nav-item--active" : ""}`} onClick={() => onNavigate("settings")}><Settings size={17} /><span>{copy.settings}</span></button>
    </nav>
  );
}

function DateStrip({ selectedDate, onSelectDate, locale }: { selectedDate: string; onSelectDate: (next: string) => void; locale: string }) {
  const selected = dateFromKey(selectedDate);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(selected));
  const todayKey = dateKey(new Date());
  const dates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  return (
    <div className="date-strip">
      <button type="button" className="date-arrow" aria-label="Previous week" onClick={() => setWeekStart((current) => { const next = new Date(current); next.setDate(next.getDate() - 7); return next; })}><ChevronLeft size={19} /></button>
      <div className="date-list">
        {dates.map((date) => {
          const key = dateKey(date);
          const active = key === selectedDate;
          return <button key={key} type="button" className={`date-cell ${active ? "date-cell--active" : ""}`} onClick={() => onSelectDate(key)} aria-label={formatDate(date, { weekday: "long", month: "long", day: "numeric", year: "numeric" }, locale)}>
            <span>{formatDate(date, { weekday: "short" }, locale)}</span>
            <strong>{date.getDate()}</strong>
            {key === todayKey && <i>Today</i>}
          </button>
        })}
      </div>
      <button type="button" className="date-arrow" aria-label="Next week" onClick={() => setWeekStart((current) => { const next = new Date(current); next.setDate(next.getDate() + 7); return next; })}><ChevronRight size={19} /></button>
    </div>
  );
}

function CaloriesCard({ foods, goals, copy }: { foods: FoodEntry[]; goals: DailyGoals; copy: AppCopy }) {
  const consumed = foods.reduce((total, food) => total + food.calories, 0);
  const remaining = Math.max(0, goals.calories - consumed);
  const consumedPercentage = Math.min(100, Math.round((consumed / Math.max(1, goals.calories)) * 100));
  const isOverTarget = consumed > goals.calories;
  return (
    <article className="calories-card">
      <div className="calories-copy">
        <span className="eyebrow">{copy.caloriesConsumed}</span>
        <strong className="calories-number">{consumed}</strong>
        <span className="calories-caption">{goals.calories} kcal {copy.dailyTarget}</span>
        <div className="calories-detail"><span>{copy.remaining}</span><strong>{remaining} kcal</strong></div>
        <div className="calories-track" aria-label={`${consumedPercentage}% of daily calories consumed`}><span className={isOverTarget ? "calories-track--over" : ""} style={{ width: `${consumedPercentage}%` }} /></div>
        <span className={`calories-status ${isOverTarget ? "calories-status--over" : ""}`}>{isOverTarget ? `${consumed - goals.calories} kcal ${copy.overTarget}` : `${consumedPercentage}% ${copy.budgetUsed}`}</span>
      </div>
      <div className="calories-visual">
        <div className="calories-ring" style={{ "--ring-progress": `${consumedPercentage * 3.6}deg` } as CSSProperties} aria-label={`${consumedPercentage}% of your calories consumed`}>
          <div className="ring-progress" />
          <div className="ring-center">{consumedPercentage}%</div>
        </div>
        <div className="calories-legend"><span><i className="calories-legend-dot calories-legend-dot--consumed" />{copy.consumed} {consumed}</span><span><i className="calories-legend-dot calories-legend-dot--left" />{copy.remaining} {remaining}</span></div>
      </div>
    </article>
  );
}

function MacroCard({ label, value, target, color, icon: Icon }: { label: string; value: number; target: number; color: string; icon: typeof Utensils }) {
  const percentage = Math.min(100, Math.round((value / Math.max(1, target)) * 100));
  return (
    <article className={`macro-card macro-card--${color}`}>
      <div className="macro-heading"><span>{label}</span><Icon size={19} strokeWidth={1.7} /></div>
      <strong>{value}g</strong>
      <div className="macro-ring" style={{ "--ring-progress": `${percentage * 3.6}deg` } as CSSProperties} aria-label={`${percentage}% of ${label.toLowerCase()} target`}><span>{percentage}%</span></div>
      <span className="macro-target">{value} / {target}g</span>
    </article>
  );
}

function FoodRow({ food, onSelect, onDelete, copy, actionCopy }: { food: FoodEntry; onSelect: () => void; onDelete: () => void; copy: AppCopy; actionCopy: FoodActionCopy }) {
  const [offset, setOffset] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const swipeHandled = useRef(false);
  const setRowOffset = (next: number) => setOffset(Math.min(0, Math.max(-116, next)));
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    swipeHandled.current = false;
  };
  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || confirming) return;
    const delta = event.touches[0].clientX - touchStartX.current;
    if (delta < -8) {
      swipeHandled.current = true;
      setRowOffset(delta);
    }
  };
  const handleTouchEnd = () => {
    if (touchStartX.current === null || confirming) return;
    setRowOffset(offset < -58 ? -116 : 0);
    touchStartX.current = null;
  };
  const handleRowClick = () => {
    if (swipeHandled.current || offset < 0) {
      swipeHandled.current = false;
      setRowOffset(0);
      return;
    }
    onSelect();
  };
  const startConfirmation = () => {
    setConfirming(true);
    setOffset(-220);
  };
  const cancelConfirmation = () => {
    setConfirming(false);
    setRowOffset(0);
  };

  return (
    <div className={`food-row-swipe ${confirming ? "food-row-swipe--confirming" : ""}`} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      <div className="food-row-actions">
        {!confirming ? <button type="button" className="food-row-delete-trigger" onClick={startConfirmation}><Trash2 size={16} /><span>{actionCopy.delete}</span></button> : <div className="food-row-confirmation"><strong>{actionCopy.confirmDelete}</strong><div><button type="button" className="food-row-confirm-cancel" onClick={cancelConfirmation}>{actionCopy.cancel}</button><button type="button" className="food-row-confirm-delete" onClick={onDelete}><Check size={14} /> {actionCopy.confirm}</button></div></div>}
      </div>
      <button type="button" className="food-row" onClick={handleRowClick} style={{ transform: `translateX(${confirming ? -220 : offset}px)` }}>
        <div className="food-thumbnail">{food.image ? <Image src={food.image} alt="" fill sizes="64px" unoptimized={food.image.startsWith("data:") || food.image.startsWith("blob:")} /> : <span className="food-thumbnail-placeholder"><Utensils size={19} /></span>}</div>
        <div className="food-info">
          <strong>{food.name}</strong>
          <span><Clock3 size={14} /> {food.time}</span>
          <span><Flame size={14} /> {food.calories} {copy.caloriesConsumed.toLowerCase()}</span>
        </div>
        <div className="food-macros">
          <span><b className="macro-dot macro-dot--coral" />{food.protein}g<small>{copy.protein}</small></span>
          <span><b className="macro-dot macro-dot--orange" />{food.carbs}g<small>{copy.carbs}</small></span>
          <span><b className="macro-dot macro-dot--blue" />{food.fats}g<small>{copy.fats}</small></span>
        </div>
        <ChevronRight size={20} className="food-chevron" />
      </button>
    </div>
  );
}

function WaterCard({ glasses, onChange, waterCopy }: { glasses: number; onChange: (next: number) => void; waterCopy: WaterCopy }) {
  const target = 8;
  return (
    <article className="water-card">
      <div className="water-card-copy">
        <div className="water-card-heading">
          <span className="water-card-icon"><Droplets size={19} strokeWidth={1.8} /></span>
          <div><h2>{waterCopy.title}</h2><p>{waterCopy.subtitle}</p></div>
        </div>
        <div className="water-progress" aria-label={`${glasses} ${waterCopy.glasses} / ${target}`}>
          {Array.from({ length: target }, (_, index) => <i key={index} className={index < glasses ? "water-progress--filled" : ""} />)}
        </div>
        <div className="water-meta"><strong>{glasses}</strong><span>/ {target} {waterCopy.glasses} · {waterCopy.dailyGoal}</span></div>
      </div>
      <div className="water-actions">
        <button type="button" onClick={() => onChange(Math.max(0, glasses - 1))} disabled={glasses === 0} aria-label={waterCopy.remove}><Minus size={15} /></button>
        <button type="button" className="water-add-button" onClick={() => onChange(Math.min(12, glasses + 1))} disabled={glasses >= 12} aria-label={waterCopy.add}><Plus size={15} /> {waterCopy.add}</button>
      </div>
    </article>
  );
}

function TodayScreen({ foods, goals, water, onWaterChange, waterCopy, selectedDate, onSelectDate, onScan, onManual, onSelectFood, onDeleteFood, copy, locale, actionCopy }: { foods: FoodEntry[]; goals: DailyGoals; water: number; onWaterChange: (next: number) => void; waterCopy: WaterCopy; selectedDate: string; onSelectDate: (next: string) => void; onScan: () => void; onManual: () => void; onSelectFood: () => void; onDeleteFood: (food: FoodEntry) => void; copy: AppCopy; locale: string; actionCopy: FoodActionCopy }) {
  const consumed = foods.reduce((total, food) => ({ protein: total.protein + food.protein, carbs: total.carbs + food.carbs, fats: total.fats + food.fats }), { protein: 0, carbs: 0, fats: 0 });
  const macroCards = [
    { label: copy.protein, value: consumed.protein, target: goals.protein, color: "coral", icon: Utensils },
    { label: copy.carbs, value: consumed.carbs, target: goals.carbs, color: "orange", icon: Wheat },
    { label: copy.fats, value: consumed.fats, target: goals.fats, color: "blue", icon: HeartPulse },
  ];
  return (
    <section className="screen screen--today">
      <div className="screen-heading">
        <div>
          <span className="kicker">{formatDate(dateFromKey(selectedDate), { weekday: "long", month: "long", day: "numeric", year: "numeric" }, locale)}</span>
          <h1>{copy.today}</h1>
        </div>
        <div className="screen-heading-actions"><button type="button" className="secondary-button secondary-button--compact" onClick={onManual}><Plus size={16} /> {copy.addFood}</button><button type="button" className="primary-button primary-button--compact" onClick={onScan}><Camera size={17} /> {copy.scanFood}</button></div>
      </div>
      <DateStrip selectedDate={selectedDate} onSelectDate={onSelectDate} locale={locale} />
      <div className="summary-grid">
        <CaloriesCard foods={foods} goals={goals} copy={copy} />
        {macroCards.map((card) => <MacroCard key={card.label} {...card} />)}
      </div>
      <WaterCard glasses={water} onChange={onWaterChange} waterCopy={waterCopy} />
      <section className="recent-section">
        <div className="section-heading">
          <div><span className="kicker">{copy.yourLog}</span><h2>{copy.recentlyUploaded}</h2></div>
          {foods.length > 0 && <button type="button" className="text-button" onClick={onScan}>{copy.viewAll} <ChevronRight size={16} /></button>}
        </div>
        <div className="food-list">
          {foods.length === 0 ? <div className="food-empty"><div className="food-empty-icon"><Camera size={20} /></div><div><strong>{copy.noMeals}</strong><span>{copy.noMealsDescription}</span></div><button type="button" className="secondary-button" onClick={onScan}>{copy.scanFirstMeal}</button></div> : foods.map((food) => <FoodRow key={`${food.name}-${food.time}`} food={food} onSelect={onSelectFood} onDelete={() => onDeleteFood(food)} copy={copy} actionCopy={actionCopy} />)}
        </div>
      </section>
      <section className="tip-strip">
        <div className="tip-icon"><Sparkles size={18} /></div>
        <div><strong>{copy.keepItSimple}</strong><span>{copy.keepItSimpleDescription}</span></div>
        <button type="button" className="ghost-button">{copy.seePlan}</button>
      </section>
    </section>
  );
}

function ManualScreen({ recipes, onBack, onCreate, onSaveRecipe }: { recipes: ManualFood[]; onBack: () => void; onCreate: (food: ManualFood) => void; onSaveRecipe: (food: ManualFood) => void }) {
  const [food, setFood] = useState<ManualFood>({ name: "", amount: "1 serving", calories: 0, protein: 0, carbs: 0, fats: 0 });
  const [saveRecipe, setSaveRecipe] = useState(false);
  const update = (key: keyof ManualFood, value: string) => setFood((current) => ({ ...current, [key]: key === "name" || key === "amount" ? value : Math.max(0, Number(value) || 0) }));
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!food.name.trim()) return; if (saveRecipe) onSaveRecipe(food); onCreate(food); };
  return (
    <section className="screen screen--manual">
      <div className="screen-heading"><div><span className="kicker">Your food library</span><h1>Add food</h1></div><button type="button" className="round-icon" onClick={onBack} aria-label="Go back"><ArrowLeft size={19} /></button></div>
      <div className="manual-layout">
        <form className="manual-card manual-entry-card" onSubmit={submit}>
          <div className="manual-card-intro"><div className="manual-intro-icon"><Utensils size={22} /></div><div><span className="kicker">Manual entry</span><h2>Build a meal in seconds</h2><p>Add the food, portion and nutrition. We’ll use it to update today’s totals.</p></div></div>
          <div className="manual-fields"><label>Food or recipe<input value={food.name} onChange={(event) => update("name", event.target.value)} placeholder="e.g. Chicken rice bowl" required /></label><label>Portion size<input value={food.amount} onChange={(event) => update("amount", event.target.value)} placeholder="e.g. 1 bowl" /></label></div>
          <div className="manual-section-heading"><div><span className="kicker">Nutrition per portion</span><strong>What’s on the plate?</strong></div><span>All values are estimates</span></div>
          <div className="manual-nutrients"><label><span>Calories</span><div className="manual-input-wrap"><input type="number" min="0" value={food.calories || ""} onChange={(event) => update("calories", event.target.value)} placeholder="0" /><small>kcal</small></div></label><label><span>Protein</span><div className="manual-input-wrap"><input type="number" min="0" value={food.protein || ""} onChange={(event) => update("protein", event.target.value)} placeholder="0" /><small>g</small></div></label><label><span>Carbs</span><div className="manual-input-wrap"><input type="number" min="0" value={food.carbs || ""} onChange={(event) => update("carbs", event.target.value)} placeholder="0" /><small>g</small></div></label><label><span>Fats</span><div className="manual-input-wrap"><input type="number" min="0" value={food.fats || ""} onChange={(event) => update("fats", event.target.value)} placeholder="0" /><small>g</small></div></label></div>
          <div className="manual-form-footer"><label className="recipe-check"><input type="checkbox" checked={saveRecipe} onChange={(event) => setSaveRecipe(event.target.checked)} /><span><strong>Save as a recipe</strong><small>Quickly add it next time</small></span></label><button type="submit" className="dark-button"><Check size={17} /> Review nutrition</button></div>
        </form>
        <aside className="manual-side-column"><article className="manual-card recipe-list"><div className="manual-side-heading"><div><span className="kicker">Saved recipes</span><h2>Quick add</h2></div><span className="recipe-count">{recipes.length}</span></div>{recipes.length === 0 ? <div className="recipe-empty"><div className="recipe-empty-icon"><Sparkles size={17} /></div><p>Save a meal as a recipe and it will appear here for one-tap logging.</p></div> : <div className="recipe-items">{recipes.map((recipe) => <button type="button" key={recipe.name} onClick={() => onCreate(recipe)}><span>{recipe.name}</span><small>{recipe.calories} kcal · {recipe.amount}</small><ChevronRight size={15} /></button>)}</div>}</article><article className="manual-tip"><div className="tip-icon"><Info size={17} /></div><div><strong>Keep portions consistent</strong><span>Use the same bowl, plate or serving description each time for better tracking.</span></div></article></aside>
      </div>
    </section>
  );
}

function PlanScreen({ goals, onSave }: { goals: DailyGoals; onSave: (goals: DailyGoals) => Promise<void> }) {
  const [draft, setDraft] = useState(goals);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const update = (key: keyof DailyGoals, value: string) => setDraft((current) => ({ ...current, [key]: Math.max(0, Number(value) || 0) }));
  const macroCalories = { protein: draft.protein * 4, carbs: draft.carbs * 4, fats: draft.fats * 9 };
  const macroTotal = Math.max(1, macroCalories.protein + macroCalories.carbs + macroCalories.fats);
  const macroRows = [
    { key: "protein" as const, label: "Protein", value: draft.protein, color: "coral", calories: macroCalories.protein },
    { key: "carbs" as const, label: "Carbohydrates", value: draft.carbs, color: "orange", calories: macroCalories.carbs },
    { key: "fats" as const, label: "Fats", value: draft.fats, color: "blue", calories: macroCalories.fats },
  ];
  const applyPreset = (preset: "balanced" | "protein") => {
    const ratios = preset === "protein" ? { protein: 0.35, carbs: 0.4, fats: 0.25 } : { protein: 0.3, carbs: 0.45, fats: 0.25 };
    setDraft((current) => ({ ...current, protein: Math.round((current.calories * ratios.protein) / 4), carbs: Math.round((current.calories * ratios.carbs) / 4), fats: Math.round((current.calories * ratios.fats) / 9) }));
    setSaved(false);
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); setSaving(true); setSaved(false); setError(null); try { await onSave(draft); setSaved(true); } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "No se pudieron guardar tus objetivos."); } finally { setSaving(false); } };
  return (
    <section className="screen screen--plan">
      <div className="screen-heading"><div><span className="kicker">Your personalized plan</span><h1>Daily goals</h1></div><span className="plan-status"><Check size={15} /> Synced to your profile</span></div>
      <div className="plan-hero"><div className="plan-hero-copy"><span className="kicker">A plan that moves with you</span><h2>Make your daily target feel achievable.</h2><p>Set the numbers you want to see every day. Your home screen and meal analysis will use these targets immediately.</p><div className="plan-hero-meta"><span><Sparkles size={15} /> Personalized for you</span><span><Check size={15} /> Saved securely</span></div></div><div className="plan-calorie-orb"><span>Daily budget</span><strong>{draft.calories}</strong><small>kcal</small><i style={{ "--plan-orb-progress": `${Math.min(100, Math.round((draft.calories / 3000) * 100))}%` } as CSSProperties} /></div></div>
      <div className="plan-dashboard">
        <article className="plan-target-card"><div className="plan-card-heading"><div><span className="kicker">Your current split</span><h2>Macro balance</h2></div><span className="plan-card-total">{Math.round(macroTotal / 10) * 10} kcal mapped</span></div><div className="plan-macro-stack">{macroRows.map((macro) => { const share = Math.round((macro.calories / macroTotal) * 100); return <div className="plan-macro-row" key={macro.key}><div className="plan-macro-label"><span className={`plan-macro-icon plan-macro-icon--${macro.color}`} /> <span>{macro.label}</span><strong>{macro.value}g</strong><small>{share}%</small></div><div className="plan-macro-bar"><i className={`plan-macro-bar--${macro.color}`} style={{ width: `${share}%` }} /></div></div>; })}</div><div className="plan-target-foot"><span>Calories from macros</span><strong>{Math.round(macroTotal)} kcal</strong></div></article>
        <form className="goal-card" onSubmit={submit}><div className="plan-card-heading"><div><span className="kicker">Fine tune</span><h2>Edit your targets</h2></div><span className="settings-step">Live preview</span></div><label className="goal-field goal-field--featured">Daily calories<span className="goal-input-wrap"><input type="number" min="800" max="10000" value={draft.calories} onChange={(event) => { update("calories", event.target.value); setSaved(false); }} /><small>kcal / day</small></span></label><div className="goal-input-grid"><label>Protein (g)<input type="number" min="0" value={draft.protein} onChange={(event) => { update("protein", event.target.value); setSaved(false); }} /></label><label>Carbs (g)<input type="number" min="0" value={draft.carbs} onChange={(event) => { update("carbs", event.target.value); setSaved(false); }} /></label><label>Fats (g)<input type="number" min="0" value={draft.fats} onChange={(event) => { update("fats", event.target.value); setSaved(false); }} /></label></div><div className="plan-presets"><span>Quick balance</span><button type="button" onClick={() => applyPreset("balanced")}>Balanced</button><button type="button" onClick={() => applyPreset("protein")}>Higher protein</button></div>{error && <p className="auth-error" role="alert">{error}</p>}<div className="goal-save-row"><span>{saved ? <><Check size={14} /> Changes saved</> : "These targets guide your daily dashboard."}</span><button type="submit" className="dark-button" disabled={saving}>{saving ? "Saving…" : "Save goals"} <Check size={16} /></button></div></form>
      </div>
      <div className="plan-note"><div className="tip-icon"><Info size={17} /></div><div><strong>Use the interview for a full recalculation</strong><span>If your weight, activity or main goal changes, edit the initial interview in Settings to generate a new recommendation.</span></div></div>
    </section>
  );
}

function ProgressScreen({ foods, goals }: { foods: FoodEntry[]; goals: DailyGoals }) {
  const consumed = foods.reduce((total, food) => ({ calories: total.calories + food.calories, protein: total.protein + food.protein, carbs: total.carbs + food.carbs, fats: total.fats + food.fats }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
  const stats = [{ label: "Calories", value: consumed.calories, target: goals.calories, color: "coral" }, { label: "Protein", value: consumed.protein, target: goals.protein, color: "pink" }, { label: "Carbs", value: consumed.carbs, target: goals.carbs, color: "orange" }, { label: "Fats", value: consumed.fats, target: goals.fats, color: "blue" }];
  return <section className="screen screen--progress"><div className="screen-heading"><div><span className="kicker">Last 7 days</span><h1>Progress</h1></div><span className="progress-period">Today</span></div><div className="progress-grid">{stats.map((stat) => <article className={`progress-card progress-card--${stat.color}`} key={stat.label}><span>{stat.label}</span><strong>{stat.value}<small> / {stat.target}{stat.label === "Calories" ? " kcal" : " g"}</small></strong><div className="progress-bar"><i style={{ width: `${Math.min(100, (stat.value / Math.max(1, stat.target)) * 100)}%` }} /></div></article>)}</div><section className="recent-section progress-history"><div className="section-heading"><div><span className="kicker">Your activity</span><h2>Logged meals</h2></div></div>{foods.map((food) => <div className="history-row" key={`${food.name}-${food.time}`}><span>{food.name}</span><strong>{food.calories} kcal</strong><small>{food.time}</small></div>)}</section></section>;
}

type CoachMessage = { role: "user" | "assistant"; content: string; attachmentType?: "image" | "audio" };
type CoachAttachment = { type: "image" | "audio"; dataUrl: string };
type CoachConversation = { id: string; title: string; messages: CoachMessage[]; updatedAt: number };

function CoachScreen({ user, plan, foods, language, assistantVoice, assistantVoiceEnabled, assistantRate, assistantPitch, coachCopy, conversationCopy, copy }: { user: User; plan: UserPlan; foods: FoodEntry[]; language: LanguageCode; assistantVoice: AppPreferences["assistantVoice"]; assistantVoiceEnabled: boolean; assistantRate: number; assistantPitch: number; coachCopy: CoachCopy; conversationCopy: ReturnType<typeof getConversationCopy>; copy: AppCopy }) {
  const firstMessage: CoachMessage = { role: "assistant", content: `${coachCopy.title}. ${coachCopy.subtitle}` };
  const initialConversation: CoachConversation = { id: "main", title: coachCopy.title, messages: [firstMessage], updatedAt: 0 };
  const [conversations, setConversations] = useState<CoachConversation[]>([initialConversation]);
  const [activeConversationId, setActiveConversationId] = useState("main");
  const [conversationMenuOpen, setConversationMenuOpen] = useState(false);
  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState<CoachAttachment | null>(null);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const askCoachRef = useRef<((value?: string, nextAttachment?: CoachAttachment | null) => Promise<void>) | null>(null);
  const activeConversation = conversations.find((conversation) => conversation.id === activeConversationId) || conversations[0] || initialConversation;
  const messages = activeConversation.messages;

  const normalizeMessages = (stored: unknown): CoachMessage[] => Array.isArray(stored) ? stored.filter((message): message is Record<string, unknown> => Boolean(message && typeof message === "object" && (message as Record<string, unknown>).role && typeof (message as Record<string, unknown>).content === "string")).slice(-80).map((message): CoachMessage => ({ role: message.role === "user" ? "user" : "assistant", content: String(message.content), ...(message.attachmentType === "image" || message.attachmentType === "audio" ? { attachmentType: message.attachmentType as "image" | "audio" } : {}) })) : [];

  const persistConversations = async (nextConversations: CoachConversation[], nextActiveId: string) => {
    if (!db) return;
    const savedConversations = nextConversations.slice(-12).map((conversation) => ({ id: conversation.id, title: conversation.title.slice(0, 80), updatedAt: conversation.updatedAt, messages: conversation.messages.slice(-80).map(({ role, content, attachmentType }) => ({ role, content: content.slice(0, 7000), ...(attachmentType ? { attachmentType } : {}) })) }));
    try {
      await setDoc(doc(db, "users", user.uid, "profile", "coach"), { conversations: savedConversations, activeConversationId: nextActiveId, updatedAt: serverTimestamp() }, { merge: true });
    } catch (saveError) {
      console.error("Could not save coach conversation", saveError);
    }
  };

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        if (!db) return;
        try {
          const snapshot = await getDoc(doc(db, "users", user.uid, "profile", "coach"));
          const data = snapshot.data() || {};
          const storedConversations = Array.isArray(data.conversations) ? data.conversations : [];
          const loadedConversations: CoachConversation[] = storedConversations.filter((conversation): conversation is Record<string, unknown> => Boolean(conversation && typeof conversation === "object" && typeof (conversation as Record<string, unknown>).id === "string")).map((conversation) => ({ id: String(conversation.id), title: typeof conversation.title === "string" ? conversation.title : coachCopy.title, updatedAt: typeof conversation.updatedAt === "number" ? conversation.updatedAt : Date.now(), messages: normalizeMessages(conversation.messages) })).filter((conversation) => conversation.messages.length > 0);
          if (loadedConversations.length > 0) {
            const storedActiveId = typeof data.activeConversationId === "string" && loadedConversations.some((conversation) => conversation.id === data.activeConversationId) ? data.activeConversationId : loadedConversations[0].id;
            if (active) { setConversations(loadedConversations); setActiveConversationId(storedActiveId); }
            return;
          }
          const oldMessages = normalizeMessages(data.messages);
          if (active && oldMessages.length > 0) { const migrated: CoachConversation = { id: "main", title: coachCopy.title, messages: oldMessages, updatedAt: Date.now() }; setConversations([migrated]); setActiveConversationId(migrated.id); }
        } catch (loadError) {
          console.error("Could not load coach conversation", loadError);
        }
      })();
    }, 0);
    return () => { active = false; window.clearTimeout(timer); streamRef.current?.getTracks().forEach((track) => track.stop()); window.speechSynthesis?.cancel(); };
  }, [user.uid, coachCopy.title]);

  const readFile = (file: Blob) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onloadend = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("No se pudo leer el archivo.")); reader.readAsDataURL(file); });

  const handleImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try { setAttachment({ type: "image", dataUrl: await readFile(file) }); setError(null); } catch (fileError) { setError(fileError instanceof Error ? fileError.message : "No se pudo adjuntar la foto."); }
  };

  const toggleRecording = async () => {
    if (recording) { recorderRef.current?.stop(); return; }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { setError("Tu navegador no permite grabar audio aquí."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => { if (event.data.size > 0) chunks.push(event.data); };
      recorder.onstop = async () => { const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" }); const dataUrl = await readFile(blob); stream.getTracks().forEach((track) => track.stop()); streamRef.current = null; setRecording(false); void askCoachRef.current?.("", { type: "audio", dataUrl }); };
      recorderRef.current = recorder;
      streamRef.current = stream;
      recorder.start();
      setRecording(true);
      setError(null);
    } catch { setError("No se pudo abrir el micrófono. Revisa el permiso del navegador."); }
  };

  const speak = (text: string) => {
    if (!assistantVoiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const languagePrefix = language.split("-")[0];
    const languageVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith(languagePrefix));
    const preferredVoice = assistantVoice === "soft" ? voices.find((voice) => /female|samantha|sara|monica|luciana/i.test(voice.name) && voice.lang.toLowerCase().startsWith(languagePrefix)) : assistantVoice === "deep" ? voices.find((voice) => /male|daniel|jorge|thomas|alex/i.test(voice.name) && voice.lang.toLowerCase().startsWith(languagePrefix)) : undefined;
    utterance.voice = preferredVoice || languageVoice || voices[0] || null;
    utterance.lang = getLocale(language);
    utterance.rate = assistantRate;
    utterance.pitch = assistantPitch;
    window.speechSynthesis.speak(utterance);
  };

  const askCoach = async (value = input, nextAttachment = attachment) => {
    const message = value.trim() || (nextAttachment?.type === "image" ? "Analiza esta foto de comida y dime cómo encaja con mis objetivos." : nextAttachment ? "Escucha este audio y ayúdame con mi alimentación." : "");
    if ((!message && !nextAttachment) || busy) return;
    const userMessage: CoachMessage = { role: "user", content: message, ...(nextAttachment ? { attachmentType: nextAttachment.type } : {}) };
    const withUserMessage = [...messages, userMessage];
    const nextTitle = activeConversation.title === coachCopy.title ? message.slice(0, 42) || coachCopy.title : activeConversation.title;
    const conversationsWithUser = conversations.map((conversation) => conversation.id === activeConversation.id ? { ...conversation, title: nextTitle, messages: withUserMessage, updatedAt: Date.now() } : conversation);
    setInput("");
    setAttachment(null);
    setError(null);
    setConversations(conversationsWithUser);
    void persistConversations(conversationsWithUser, activeConversation.id);
    setBusy(true);
    try {
      const response = await fetch("/api/ai-coach", { method: "POST", headers: await authenticatedJsonHeaders(user), body: JSON.stringify({ message, language, attachmentDataUrl: nextAttachment?.dataUrl, plan: { calories: plan.calories, protein: plan.protein, carbs: plan.carbs, fats: plan.fats, goal: plan.goal, activity: plan.activity }, recentMeals: foods.slice(0, 8).map((food) => ({ name: food.name, calories: food.calories, protein: food.protein, carbs: food.carbs, fats: food.fats, date: food.date })) }) });
      const data = await response.json() as { answer?: string; error?: string };
      if (!response.ok || !data.answer) throw new Error(data.error || "No hemos podido obtener una respuesta.");
      const withAssistantMessage = [...withUserMessage, { role: "assistant" as const, content: data.answer || "" }];
      const conversationsWithAssistant = conversationsWithUser.map((conversation) => conversation.id === activeConversation.id ? { ...conversation, messages: withAssistantMessage, updatedAt: Date.now() } : conversation);
      setConversations(conversationsWithAssistant);
      void persistConversations(conversationsWithAssistant, activeConversation.id);
    } catch (coachError) {
      setError(coachError instanceof Error ? coachError.message : "No hemos podido responder ahora.");
    } finally { setBusy(false); }
  };

  useEffect(() => { askCoachRef.current = askCoach; });

  const clearChat = () => { const nextConversations = conversations.map((conversation) => conversation.id === activeConversation.id ? { ...conversation, title: coachCopy.title, messages: [firstMessage], updatedAt: Date.now() } : conversation); setConversations(nextConversations); setError(null); void persistConversations(nextConversations, activeConversation.id); };
  const startNewConversation = () => { const nextConversation: CoachConversation = { id: `conversation-${Date.now()}`, title: conversationCopy.newConversation, messages: [firstMessage], updatedAt: Date.now() }; const nextConversations = [nextConversation, ...conversations].slice(0, 12); setConversations(nextConversations); setActiveConversationId(nextConversation.id); setConversationMenuOpen(false); setError(null); void persistConversations(nextConversations, nextConversation.id); };
  const selectConversation = (conversationId: string) => { setActiveConversationId(conversationId); setConversationMenuOpen(false); setError(null); };
  const deleteConversation = (conversationId: string) => { const remaining = conversations.filter((conversation) => conversation.id !== conversationId); if (remaining.length === 0) { const replacement = { ...initialConversation, id: `conversation-${Date.now()}`, updatedAt: Date.now() }; setConversations([replacement]); setActiveConversationId(replacement.id); void persistConversations([replacement], replacement.id); return; } const nextActiveId = activeConversationId === conversationId ? remaining[0].id : activeConversationId; setConversations(remaining); setActiveConversationId(nextActiveId); void persistConversations(remaining, nextActiveId); };
  const attachmentLabel = attachment?.type === "image" ? coachCopy.photoAttached : attachment ? coachCopy.audioAttached : "";

  return (
    <section className="screen screen--coach">
      <div className="screen-heading"><div><span className="kicker">{coachCopy.kicker}</span><h1>{coachCopy.title}</h1></div><div className="coach-heading-actions"><div className="coach-conversations-menu"><button type="button" className="coach-conversations-trigger" onClick={() => setConversationMenuOpen((current) => !current)} aria-expanded={conversationMenuOpen}><MessageCircle size={15} /> {conversationCopy.conversations}<ChevronRight size={14} className={conversationMenuOpen ? "coach-conversations-chevron coach-conversations-chevron--open" : "coach-conversations-chevron"} /></button>{conversationMenuOpen && <div className="coach-conversations-popover"><button type="button" className="coach-new-conversation" onClick={startNewConversation}><Plus size={15} /> {conversationCopy.newConversation}</button><div className="coach-conversation-list">{conversations.map((conversation) => <div key={conversation.id} className={`coach-conversation-row ${conversation.id === activeConversation.id ? "coach-conversation-row--active" : ""}`}><button type="button" onClick={() => selectConversation(conversation.id)}><strong>{conversation.title}</strong><small>{conversation.id === activeConversation.id ? conversationCopy.current : `${conversation.messages.length} messages`}</small></button><button type="button" className="coach-conversation-delete" onClick={() => deleteConversation(conversation.id)} aria-label={conversationCopy.deleteConversation}>×</button></div>)}</div></div>}</div><span className="coach-target-badge"><Sparkles size={14} /> {plan.calories} kcal</span></div></div>
      <div className="coach-layout">
        <article className="coach-card">
          <div className="coach-chat-head"><div className="coach-avatar"><Sparkles size={20} /></div><div><strong>{coachCopy.label}</strong><span>{coachCopy.subtitle}</span></div><button type="button" className="text-button" onClick={clearChat}>{coachCopy.clear}</button></div>
          <div className="coach-messages" aria-live="polite">
            {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`coach-message coach-message--${message.role}`}><span>{message.attachmentType && <small className="coach-attachment-label">{message.attachmentType === "image" ? coachCopy.photoAttached : coachCopy.audioAttached}</small>}{message.content}</span>{message.role === "assistant" && <button type="button" className="coach-speak" onClick={() => speak(message.content)} disabled={!assistantVoiceEnabled} aria-label={coachCopy.listen}><Volume2 size={14} /></button>}</div>)}
            {busy && <div className="coach-message coach-message--assistant coach-message--thinking"><span><i /><i /><i />{coachCopy.thinking}</span></div>}
          </div>
          {attachment && <div className="coach-attachment-preview"><span>{attachmentLabel}</span><button type="button" onClick={() => setAttachment(null)}>×</button></div>}
          <form className="coach-composer" onSubmit={(event) => { event.preventDefault(); void askCoach(); }}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder={coachCopy.placeholder} disabled={busy} /><input ref={imageInputRef} className="coach-file-input" type="file" accept="image/*" capture="environment" onChange={(event) => { void handleImage(event); }} /><button type="button" className="coach-tool-button" onClick={() => imageInputRef.current?.click()} disabled={busy} aria-label="Adjuntar foto"><ImagePlus size={17} /></button><button type="button" className={`coach-tool-button ${recording ? "coach-tool-button--recording" : ""}`} onClick={() => { void toggleRecording(); }} disabled={busy} aria-label="Grabar audio">{recording ? <Square size={15} /> : <Mic size={17} />}</button><button type="submit" className="coach-send" disabled={busy || (!input.trim() && !attachment)} aria-label={coachCopy.send}><Send size={17} /></button></form>
          {error && <p className="auth-error coach-error" role="alert">{error}</p>}
          <small className="coach-disclaimer">{coachCopy.disclaimer}</small>
        </article>
        <aside className="coach-side-card"><span className="kicker">{coachCopy.kicker}</span><h2>{coachCopy.tryAsking}</h2><div className="coach-suggestions">{coachCopy.suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => { void askCoach(suggestion); }} disabled={busy}><MessageCircle size={15} /><span>{suggestion}</span><ChevronRight size={15} /></button>)}</div><div className="coach-goals"><span>{coachCopy.todaysTargets}</span><strong>{plan.calories} kcal</strong><div><i style={{ width: `${Math.min(100, plan.protein / 2)}%` }} /><span>{plan.protein}g {copy.protein.toLowerCase()}</span></div><div><i style={{ width: `${Math.min(100, plan.carbs / 3)}%` }} /><span>{plan.carbs}g {copy.carbs.toLowerCase()}</span></div><div><i style={{ width: `${Math.min(100, plan.fats / 1.5)}%` }} /><span>{plan.fats}g {copy.fats.toLowerCase()}</span></div></div></aside>
      </div>
    </section>
  );
}

function SettingsScreen({ user, plan, preferences, onSavePreferences, onSaveInterview, onSignOut, onClearLocalData, copy, voiceCopy, voiceSettingsCopy }: { user: User; plan: UserPlan; preferences: AppPreferences; onSavePreferences: (nextPreferences: AppPreferences) => Promise<void>; onSaveInterview: (inputs: PlanInputs) => Promise<UserPlan>; onSignOut: () => void; onClearLocalData: () => void; copy: AppCopy; voiceCopy: ReturnType<typeof getVoiceCopy>; voiceSettingsCopy: ReturnType<typeof getVoiceSettingsCopy> }) {
  const [draft, setDraft] = useState<PlanInputs>({ name: plan.name, age: plan.age, sex: plan.sex, heightCm: plan.heightCm, weightKg: plan.weightKg, activity: plan.activity, goal: plan.goal });
  const [units, setUnits] = useState<"metric" | "imperial">(() => typeof window !== "undefined" && window.localStorage.getItem("calculator-units") === "imperial" ? "imperial" : "metric");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clearArmed, setClearArmed] = useState(false);
  const [preferenceSaving, setPreferenceSaving] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const update = <K extends keyof PlanInputs>(key: K, value: PlanInputs[K]) => { setDraft((current) => ({ ...current, [key]: value })); setSaved(false); };
  const changeUnits = (next: "metric" | "imperial") => { setUnits(next); window.localStorage.setItem("calculator-units", next); };
  const changePreferences = async (changes: Partial<AppPreferences>) => {
    const nextPreferences = { ...preferences, ...changes };
    setPreferenceSaving(true);
    try {
      await onSavePreferences(nextPreferences);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudieron guardar las preferencias.");
    } finally {
      setPreferenceSaving(false);
    }
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const nextPlan = await onSaveInterview({ ...draft, name: draft.name.trim() || "Mi plan" });
      setDraft({ name: nextPlan.name, age: nextPlan.age, sex: nextPlan.sex, heightCm: nextPlan.heightCm, weightKg: nextPlan.weightKg, activity: nextPlan.activity, goal: nextPlan.goal });
      setSaved(true);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar la entrevista.");
    } finally {
      setSaving(false);
    }
  };
  const displayHeight = units === "metric" ? Math.round(draft.heightCm) : Math.round(draft.heightCm / 2.54);
  const displayWeight = units === "metric" ? Math.round(draft.weightKg * 10) / 10 : Math.round(draft.weightKg * 2.20462 * 10) / 10;
  const provider = user.providerData.some((item) => item.providerId === "google.com") ? "Google" : "Email";
  const sexLabels = {
    es: { female: "Mujer", male: "Hombre", other: "Prefiero no decirlo" }, eu: { female: "Emakumea", male: "Gizona", other: "Ez esan nahiago dut" }, en: { female: "Female", male: "Male", other: "Prefer not to say" }, fr: { female: "Femme", male: "Homme", other: "Je préfère ne pas répondre" }, de: { female: "Frau", male: "Mann", other: "Keine Angabe" }, "es-419": { female: "Mujer", male: "Hombre", other: "Prefiero no decirlo" },
  }[preferences.language];
  return (
    <section className="screen screen--settings">
      <div className="screen-heading"><div><span className="kicker">{copy.accountPreferences}</span><h1>{copy.settings}</h1></div><span className="plan-status"><Check size={15} /> {copy.privateAccount}</span></div>
      <div className="settings-layout">
        <div className="settings-main">
          <article className="settings-card settings-profile-card"><div className="settings-profile-avatar">{(user.displayName || user.email || "U").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</div><div><span className="kicker">{copy.account}</span><h2>{plan.name || user.displayName || copy.plan}</h2><p>{user.email}</p><small>{provider}</small></div><button type="button" className="text-button" onClick={onSignOut}><LogOut size={15} /> {copy.signOut}</button></article>
          <article className="settings-card settings-accordion-card"><button type="button" className="settings-accordion-trigger" aria-expanded={aboutOpen} onClick={() => setAboutOpen((current) => !current)}><span><span className="kicker">{copy.initialInterview}</span><strong>{copy.aboutYou}</strong></span><span className="settings-accordion-meta"><span className="settings-step">{copy.savedPrivately}</span><ChevronRight size={18} className={aboutOpen ? "settings-accordion-chevron settings-accordion-chevron--open" : "settings-accordion-chevron"} /></span></button>
            {aboutOpen && <div className="settings-accordion-content">
            <form className="settings-form" onSubmit={submit}>
              <label className="settings-field settings-field--wide">{copy.yourName}<input value={draft.name} onChange={(event) => update("name", event.target.value)} autoComplete="name" required /></label>
              <div className="settings-form-grid"><label className="settings-field">{copy.age}<input type="number" min="13" max="100" value={draft.age} onChange={(event) => update("age", Number(event.target.value))} required /></label><label className="settings-field">{copy.sex}<select value={draft.sex} onChange={(event) => update("sex", event.target.value as Sex)}><option value="female">{sexLabels.female}</option><option value="male">{sexLabels.male}</option><option value="other">{sexLabels.other}</option></select></label><label className="settings-field">{copy.height} ({units === "metric" ? "cm" : "in"})<input type="number" min={units === "metric" ? "120" : "47"} max={units === "metric" ? "230" : "91"} value={displayHeight} onChange={(event) => update("heightCm", units === "metric" ? Number(event.target.value) : Number(event.target.value) * 2.54)} required /></label><label className="settings-field">{copy.weight} ({units === "metric" ? "kg" : "lb"})<input type="number" min={units === "metric" ? "35" : "77"} max={units === "metric" ? "300" : "660"} value={displayWeight} onChange={(event) => update("weightKg", units === "metric" ? Number(event.target.value) : Number(event.target.value) / 2.20462)} required /></label></div>
              <div className="settings-section-label">{copy.activityLevel}</div><div className="settings-choice-grid">{([ ["low", copy.mostlySeated, copy.littleExercise], ["moderate", copy.active, copy.exerciseFewTimes], ["high", copy.veryActive, copy.frequentTraining] ] as const).map(([value, label, description]) => <button key={value} type="button" className={`settings-choice ${draft.activity === value ? "settings-choice--active" : ""}`} onClick={() => update("activity", value as ActivityLevel)}><strong>{label}</strong><small>{description}</small></button>)}</div>
              <div className="settings-section-label">{copy.mainGoal}</div><div className="settings-choice-grid settings-choice-grid--goals">{([ ["lose", copy.loseWeight, copy.calorieDeficit], ["maintain", copy.maintain, copy.stayClose], ["gain", copy.buildStrength, copy.calorieSurplus] ] as const).map(([value, label, description]) => <button key={value} type="button" className={`settings-choice ${draft.goal === value ? "settings-choice--active" : ""}`} onClick={() => update("goal", value as GoalType)}><strong>{label}</strong><small>{description}</small></button>)}</div>
              {error && <p className="auth-error" role="alert">{error}</p>}{saved && <p className="auth-notice" role="status">{copy.interviewSaved}</p>}
              <div className="settings-form-actions"><span><Sparkles size={15} /> {copy.currentTarget}: {plan.calories} kcal</span><button type="submit" className="dark-button" disabled={saving}>{saving ? copy.saving : copy.saveRecalculate}<Check size={16} /></button></div>
            </form></div>}
          </article>
        </div>
        <aside className="settings-aside">
          <article className="settings-card settings-preferences-card">
            <div className="settings-card-heading"><div><span className="kicker">{copy.display}</span><h2>{copy.language}</h2><p>{copy.languageHelp}</p></div><Globe2 size={19} /></div>
            <label className="preference-select-label"><span>{copy.language}</span><select value={preferences.language} disabled={preferenceSaving} onChange={(event) => { void changePreferences({ language: event.target.value as LanguageCode }); }}><option value="es">Español</option><option value="eu">Euskera</option><option value="en">English</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="es-419">Español (Latinoamérica)</option></select></label>
          </article>
          <article className="settings-card settings-accordion-card">
            <button type="button" className="settings-accordion-trigger" aria-expanded={styleOpen} onClick={() => setStyleOpen((current) => !current)}><span><span className="kicker">{copy.appearance}</span><strong>{copy.style}</strong></span><span className="settings-accordion-meta"><ChevronRight size={18} className={styleOpen ? "settings-accordion-chevron settings-accordion-chevron--open" : "settings-accordion-chevron"} /></span></button>
            {styleOpen && <div className="settings-accordion-content">
              <p className="settings-accordion-description">{copy.appearanceHelp}</p>
              <div className="preference-options preference-options--themes">{themeOptions.map((option) => <button key={option.code} type="button" className={`preference-option preference-option--theme ${preferences.theme === option.code ? "preference-option--active" : ""}`} onClick={() => { void changePreferences({ theme: option.code }); }} disabled={preferenceSaving}><span className="theme-swatch" style={{ backgroundColor: option.swatch }} /><span><strong>{option.label}</strong></span></button>)}</div>
              <div className="preference-label">{copy.accentColor}</div>
              <div className="preference-accent-options">{accentOptions.map((option) => <button key={option.code} type="button" className={`accent-option ${preferences.accent === option.code ? "accent-option--active" : ""}`} onClick={() => { void changePreferences({ accent: option.code }); }} disabled={preferenceSaving} aria-label={option.label}><span className="accent-dot" style={{ backgroundColor: option.color }} /><span>{option.label}</span></button>)}</div>
              <div className="preference-voice-settings"><div className="preference-voice-row"><span><strong>{voiceSettingsCopy.enabled}</strong><small>{preferences.assistantVoiceEnabled ? voiceSettingsCopy.on : voiceSettingsCopy.off}</small></span><button type="button" className={`settings-toggle ${preferences.assistantVoiceEnabled ? "settings-toggle--on" : ""}`} onClick={() => { void changePreferences({ assistantVoiceEnabled: !preferences.assistantVoiceEnabled }); }} disabled={preferenceSaving} aria-pressed={preferences.assistantVoiceEnabled}><i /></button></div><label className="preference-select-label preference-voice-select"><span>{voiceCopy.label}</span><select value={preferences.assistantVoice} disabled={preferenceSaving} onChange={(event) => { void changePreferences({ assistantVoice: event.target.value as AppPreferences["assistantVoice"] }); }}><option value="system">{voiceCopy.system}</option><option value="soft">{voiceCopy.soft}</option><option value="deep">{voiceCopy.deep}</option></select><small>{voiceCopy.help}</small></label><label className="preference-range-label"><span>{voiceSettingsCopy.speed}<strong>{preferences.assistantRate.toFixed(2)}×</strong></span><input type="range" min="0.7" max="1.35" step="0.05" value={preferences.assistantRate} disabled={preferenceSaving || !preferences.assistantVoiceEnabled} onChange={(event) => { void changePreferences({ assistantRate: Number(event.target.value) }); }} /></label><label className="preference-range-label"><span>{voiceSettingsCopy.pitch}<strong>{preferences.assistantPitch.toFixed(2)}</strong></span><input type="range" min="0.7" max="1.3" step="0.05" value={preferences.assistantPitch} disabled={preferenceSaving || !preferences.assistantVoiceEnabled} onChange={(event) => { void changePreferences({ assistantPitch: Number(event.target.value) }); }} /></label></div>
            </div>}
          </article>
          <article className="settings-card"><div className="settings-card-heading"><div><span className="kicker">{copy.display}</span><h2>{copy.units}</h2></div></div><div className="settings-unit-toggle"><button type="button" className={units === "metric" ? "settings-unit--active" : ""} onClick={() => changeUnits("metric")}>{copy.metric}<span>cm · kg</span></button><button type="button" className={units === "imperial" ? "settings-unit--active" : ""} onClick={() => changeUnits("imperial")}>{copy.imperial}<span>in · lb</span></button></div><p className="settings-help">{copy.measurementsHelp}</p></article>
          <article className="settings-card settings-target-card"><span className="kicker">{copy.currentPlan}</span><h2>{plan.calories} <small>kcal</small></h2><div className="settings-target-row"><span>{copy.protein}</span><strong>{plan.protein}g</strong></div><div className="settings-target-row"><span>{copy.carbs}</span><strong>{plan.carbs}g</strong></div><div className="settings-target-row"><span>{copy.fats}</span><strong>{plan.fats}g</strong></div><p className="settings-help">{copy.editInterviewHelp}</p></article>
          <article className="settings-card settings-data-card"><span className="kicker">{copy.thisDevice}</span><h2>{copy.localMealData}</h2><p>{copy.localMealDataHelp}</p><button type="button" className="danger-button" onClick={() => { if (clearArmed) { onClearLocalData(); setClearArmed(false); } else setClearArmed(true); }}>{clearArmed ? copy.tapAgain : copy.clearMealHistory}</button>{clearArmed && <button type="button" className="text-button settings-cancel-clear" onClick={() => setClearArmed(false)}>{copy.cancel}</button>}</article>
        </aside>
      </div>
    </section>
  );
}

function ScanScreen({ preview, frozen, onScan, onBarcode, onBack, onUpload, analyzing, error }: { preview: string; frozen: boolean; onScan: (mode?: ScanMode, image?: string) => void; onBarcode: (barcode: string) => void; onBack: () => void; onUpload: (event: ChangeEvent<HTMLInputElement>) => void; analyzing: boolean; error: string | null }) {
  const [mode, setMode] = useState<"food" | "barcode" | "label">("food");
  const [barcode, setBarcode] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const imageStyle = { "--scan-image": `url(${preview})` } as CSSProperties;

  useEffect(() => {
    let cancelled = false;
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Tu navegador no permite usar la cámara aquí. Puedes subir una foto.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1440 }, height: { ideal: 1920 } }, audio: false });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraReady(true);
      } catch {
        setCameraError("No hemos podido abrir la cámara. Revisa el permiso del navegador o sube una foto.");
      }
    };
    void startCamera();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  const capturePhoto = () => {
    if (mode === "barcode") return;
    if (frozen && preview.startsWith("data:")) {
      onScan(mode === "label" ? "label" : "food", preview);
      return;
    }
    const video = videoRef.current;
    if (!video || !cameraReady || !video.videoWidth || !video.videoHeight) {
      onScan(mode === "label" ? "label" : "food");
      return;
    }
    const scale = Math.min(1, 1600 / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    onScan(mode === "label" ? "label" : "food", canvas.toDataURL("image/jpeg", 0.88));
  };

  return (
    <section className="screen screen--scan">
      <div className="screen-heading screen-heading--scan">
        <div><span className="kicker">AI food recognition</span><h1>Scan food</h1></div>
        <button type="button" className="round-icon" aria-label="More scanner options"><MoreHorizontal size={20} /></button>
      </div>
      <div className="scanner-layout">
        <div className={`scanner-stage ${cameraReady ? "scanner-stage--camera" : ""} ${frozen ? "scanner-stage--frozen" : ""}`} style={imageStyle}>
          {frozen ? <div className="scanner-captured-image" style={{ backgroundImage: `url("${preview}")` }} aria-label="Captured meal preview" /> : <video ref={videoRef} className="scanner-video" autoPlay playsInline muted aria-label="Live camera preview" />}
          <button type="button" className="stage-back" onClick={onBack} aria-label="Go back"><ArrowLeft size={20} /></button>
          <div className="scanner-top-label"><ScanLine size={16} /> {mode === "barcode" ? "Barcode scanner" : mode === "label" ? "Nutrition label" : cameraReady ? "Live camera" : "Starting camera"}</div>
          <button type="button" className="flash-button" aria-label="Toggle flash"><span>ϟ</span></button>
          {mode === "barcode" && <form className="barcode-panel" onSubmit={(event) => { event.preventDefault(); onBarcode(barcode); }}><strong>Scan a product</strong><span>Introduce el código de barras para consultar sus valores.</span><input value={barcode} onChange={(event) => setBarcode(event.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Ej. 3017624010701" aria-label="Barcode" /><button type="submit" className="dark-button">Consultar producto</button></form>}
          {analyzing && <div className="scanner-processing"><div className="scanner-analysis-beam" /><div className="scanner-analysis-orbit"><Sparkles size={23} /><i /><i /><i /></div><strong>Reading your plate</strong><span>Identifying ingredients and estimating portions</span><div className="scanner-analysis-steps"><span><b />Detecting food</span><span><b />Measuring portions</span><span><b />Building your result</span></div></div>}
          {cameraError && !analyzing && <div className="scanner-error scanner-error--camera"><Camera size={16} /><span>{cameraError}</span></div>}
          {error && !analyzing && <div className="scanner-error"><Info size={16} /><span>{error}</span></div>}
          <div className="scanner-controls">
            <div className="control-modes">
              <label className={`control-mode ${mode === "food" ? "control-mode--active" : ""}`} onClick={() => setMode("food")}><Camera size={18} /><span>Scan food</span><input type="file" accept="image/*" capture="environment" onChange={onUpload} /></label>
              <button type="button" className={`control-mode ${mode === "barcode" ? "control-mode--active" : ""}`} onClick={() => setMode("barcode")}><Barcode size={18} /><span>Barcode</span></button>
              <button type="button" className="shutter" onClick={capturePhoto} aria-label="Take a photo"><span /></button>
              <label className={`control-mode ${mode === "label" ? "control-mode--active" : ""}`} onClick={() => setMode("label")}><Tags size={18} /><span>Food label</span><input type="file" accept="image/*" onChange={onUpload} /></label>
              <label className="control-mode"><BookOpen size={18} /><span>Library</span><input type="file" accept="image/*" onChange={onUpload} /></label>
            </div>
          </div>
        </div>
        <aside className="scanner-aside">
          <div className="instruction-card">
            <IconBadge><ScanLine size={22} /></IconBadge>
            <strong>Make sure every ingredient is visible</strong>
            <span>Good lighting and a complete plate give you more accurate results.</span>
          </div>
          <div className="instruction-divider" />
          <div className="instruction-card instruction-card--small">
            <IconBadge><Camera size={22} /></IconBadge>
            <strong>Take a photo of your meal</strong>
            <span>We’ll identify each ingredient, portion and macro.</span>
          </div>
          <div className="scanner-note"><Info size={16} /><span>Your photos stay private to your account.</span></div>
        </aside>
      </div>
    </section>
  );
}

function IngredientCallout({ className, name, amount }: { className: string; name: string; amount: string }) {
  return <div className={`ingredient-callout ${className}`}><span>{name}</span><strong>{amount}</strong></div>;
}

function QuantityControl({ servings, onChange }: { servings: number; onChange: (next: number) => void }) {
  return (
    <div className="quantity-control">
      <button type="button" onClick={() => onChange(Math.max(1, servings - 1))} aria-label="Decrease servings"><Minus size={15} /></button>
      <strong>{servings}</strong>
      <button type="button" onClick={() => onChange(servings + 1)} aria-label="Increase servings"><Plus size={15} /></button>
    </div>
  );
}

function ResultMetric({ icon: Icon, label, value, unit, color, onEdit }: { icon: typeof Flame; label: string; value: string; unit: string; color: string; onEdit: () => void }) {
  return <article className={`result-metric result-metric--${color}`}><Icon size={19} strokeWidth={1.8} /><span>{label}</span><strong>{value}<small>{unit}</small></strong><button type="button" onClick={onEdit} aria-label={`Edit ${label}`}><Pencil size={13} /></button></article>;
}

function ResultScreen({ analysis, preview, servings, onServingsChange, onDone, onFix, onEditTotal, onEditItemGrams }: { analysis: FoodAnalysis; preview: string; servings: number; onServingsChange: (next: number) => void; onDone: () => void; onFix: () => void; onEditTotal: (key: "calories" | "proteinGrams" | "carbsGrams" | "fatGrams", value: number) => void; onEditItemGrams: (index: number, grams: number) => void }) {
  const scaled = scaleAnalysis(analysis, servings);
  const askForEdit = (key: "calories" | "proteinGrams" | "carbsGrams" | "fatGrams", label: string, current: number) => {
    const value = window.prompt(`Ajusta ${label.toLowerCase()}`, String(current));
    if (value === null) return;
    const next = Number(value.replace(",", "."));
    if (Number.isFinite(next) && next >= 0) onEditTotal(key, Math.round(next / Math.max(1, servings)));
  };
  const updateItemGrams = (index: number, value: string) => {
    const grams = Number(value.replace(",", "."));
    if (Number.isFinite(grams) && grams >= 0) onEditItemGrams(index, Math.round(grams / Math.max(1, servings)));
  };
  const calloutClasses = ["callout--blueberries", "callout--syrup", "callout--pancakes"];
  return (
    <section className="screen screen--result">
      <div className="screen-heading screen-heading--result">
        <div><span className="kicker">Saturday, March 22 · 9:19 AM</span><h1>Nutrition result</h1></div>
        <button type="button" className="round-icon" aria-label="More result options"><MoreHorizontal size={20} /></button>
      </div>
      <div className="result-layout">
        <div className="result-photo">
          <div className="result-photo-image" style={{ backgroundImage: `url("${preview}")` }} />
          <button type="button" className="stage-back" onClick={onFix} aria-label="Edit scan"><ArrowLeft size={20} /></button>
          <span className="result-photo-label"><Check size={15} /> Meal detected</span>
          {analysis.items.slice(0, 3).map((item, index) => <IngredientCallout key={`${item.name}-${index}`} className={calloutClasses[index]} name={item.name} amount={`${item.grams * Math.max(1, servings)} g`} />)}
        </div>
        <div className="result-panel">
          <div className="result-meta"><span className="meal-type"><Utensils size={16} /> {analysis.category}</span><QuantityControl servings={servings} onChange={onServingsChange} /></div>
          <h2>{analysis.mealName}</h2>
          <div className="result-metrics">
            <ResultMetric icon={Flame} label="Calories" value={String(scaled.total.calories)} unit="kcal" color="coral" onEdit={() => askForEdit("calories", "calorías", scaled.total.calories)} />
            <ResultMetric icon={Wheat} label="Carbs" value={String(scaled.total.carbsGrams)} unit="g" color="orange" onEdit={() => askForEdit("carbsGrams", "carbohidratos", scaled.total.carbsGrams)} />
            <ResultMetric icon={Utensils} label="Protein" value={String(scaled.total.proteinGrams)} unit="g" color="pink" onEdit={() => askForEdit("proteinGrams", "proteínas", scaled.total.proteinGrams)} />
            <ResultMetric icon={HeartPulse} label="Fats" value={String(scaled.total.fatGrams)} unit="g" color="blue" onEdit={() => askForEdit("fatGrams", "grasas", scaled.total.fatGrams)} />
          </div>
          <section className="result-items"><div className="result-items-heading"><strong>Detected foods</strong><span>Edit portion in grams</span></div>{analysis.items.map((item, index) => <div className="result-item-row" key={`${item.name}-${index}`}><div className="result-item-info"><strong>{item.name}</strong><span>{item.amount} · {item.calories} kcal</span></div><label className="result-grams-input"><input type="number" min="0" value={item.grams * Math.max(1, servings)} onChange={(event) => updateItemGrams(index, event.target.value)} aria-label={`${item.name} grams`} /><span>g</span></label></div>)}</section>
          <div className="health-card"><div><HeartPulse size={20} /><span>Health score</span></div><strong>{analysis.healthScore}/10</strong><div className="health-bar"><span style={{ width: `${analysis.healthScore * 10}%` }} /></div></div>
          <div className="result-actions"><button type="button" className="secondary-button" onClick={onFix}><Sparkles size={17} /> Fix Results</button><button type="button" className="dark-button" onClick={onDone}>Done</button></div>
        </div>
      </div>
    </section>
  );
}

async function imageToDataUrl(source: string) {
  const response = await fetch(source);
  if (!response.ok) throw new Error("No se pudo leer la imagen");
  const blob = await response.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo preparar la imagen"));
    reader.readAsDataURL(blob);
  });
}

function blobToDataUrl(source: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo preparar la imagen"));
    reader.readAsDataURL(source);
  });
}

type CalCulatorAppProps = {
  user: User;
  plan: UserPlan;
  preferences: AppPreferences;
  onPreferencesSave: (nextPreferences: AppPreferences) => Promise<void>;
  onPlanSave: (goals: DailyGoals) => Promise<void>;
  onInterviewSave: (inputs: PlanInputs) => Promise<UserPlan>;
  onSignOut: () => void;
};

export default function CalCulatorApp({ user, plan, preferences, onPreferencesSave, onPlanSave, onInterviewSave, onSignOut }: CalCulatorAppProps) {
  const copy = getCopy(preferences.language);
  const coachCopy = getCoachCopy(preferences.language);
  const conversationCopy = getConversationCopy(preferences.language);
  const locale = getLocale(preferences.language);
  const waterCopy = getWaterCopy(preferences.language);
  const actionCopy = getFoodActionCopy(preferences.language);
  const [screen, setScreen] = useState<Screen>("today");
  const [foods, setFoods] = useState<FoodEntry[]>([]);
  const [scanPreview, setScanPreview] = useState("/food/pancakes.png");
  const [scanFrozen, setScanFrozen] = useState(false);
  const [servings, setServings] = useState(1);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<FoodAnalysis>(demoAnalysis);
  const [scanError, setScanError] = useState<string | null>(null);
  const [lastCapturedImage, setLastCapturedImage] = useState<string | null>(null);
  const [diaryLoaded, setDiaryLoaded] = useState(false);
  const [recipes, setRecipes] = useState<ManualFood[]>([]);
  const [recipesLoaded, setRecipesLoaded] = useState(false);
  const [goals, setGoals] = useState<DailyGoals>(plan);
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const [waterByDate, setWaterByDate] = useState<Record<string, number>>({});
  const [waterLoaded, setWaterLoaded] = useState(false);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const loadSavedData = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("calculator-food-log");
        if (saved) {
          const storedFoods = JSON.parse(saved) as FoodEntry[];
          const userFoods = storedFoods.filter((food) => !((food.name === "Fattoush Salad" && food.image === "/food/fattoush.png") || (food.name === "Sweet Corn pancake bowl" && food.image === "/food/pancakes.png"))).map((food) => ({ ...food, date: food.date || dateKey(new Date()) }));
          setFoods(userFoods);
        }
        const savedRecipes = window.localStorage.getItem("calculator-recipes");
        if (savedRecipes) setRecipes(JSON.parse(savedRecipes) as ManualFood[]);
        const savedWater = window.localStorage.getItem(`calculator-water-log-${user.uid}`);
        if (savedWater) {
          const parsedWater = JSON.parse(savedWater) as unknown;
          if (parsedWater && typeof parsedWater === "object" && !Array.isArray(parsedWater)) {
            const safeWater = Object.fromEntries(
              Object.entries(parsedWater as Record<string, unknown>)
                .filter(([, value]) => typeof value === "number" && Number.isFinite(value))
                .map(([key, value]) => [key, Math.max(0, Math.min(12, Number(value)))])
            );
            setWaterByDate(safeWater);
          }
        }
      } catch {
        // Keep the diary empty if local storage is unavailable.
      } finally {
        setDiaryLoaded(true);
        setRecipesLoaded(true);
        setWaterLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(loadSavedData);
  }, [user.uid]);

  useEffect(() => {
    if (diaryLoaded) window.localStorage.setItem("calculator-food-log", JSON.stringify(foods));
  }, [foods, diaryLoaded]);

  useEffect(() => {
    if (recipesLoaded) window.localStorage.setItem("calculator-recipes", JSON.stringify(recipes));
  }, [recipes, recipesLoaded]);

  useEffect(() => {
    if (waterLoaded) window.localStorage.setItem(`calculator-water-log-${user.uid}`, JSON.stringify(waterByDate));
  }, [waterByDate, waterLoaded, user.uid]);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const imageDataUrl = await blobToDataUrl(file);
      setScanPreview(imageDataUrl);
      setLastCapturedImage(imageDataUrl);
      setScanFrozen(true);
      setScanError(null);
    } catch (error) {
      setScanError(error instanceof Error ? error.message : "No se pudo preparar la imagen.");
    }
  };

  const showResult = async (mode: ScanMode = "food", capturedImage?: string) => {
    if (analyzing) return;
    setServings(1);
    setScanError(null);
    if (capturedImage) {
      setScanPreview(capturedImage);
      setLastCapturedImage(capturedImage);
      setScanFrozen(true);
    }
    setAnalyzing(true);
    try {
      const imageDataUrl = capturedImage || await imageToDataUrl(scanPreview);
      const response = await fetch("/api/analyze-food", {
        method: "POST",
        headers: await authenticatedJsonHeaders(user),
        body: JSON.stringify({ imageDataUrl, mode }),
      });
      const data = await response.json() as FoodAnalysis & { error?: string };
      if (!response.ok) throw new Error(data.error || "No se pudo analizar la imagen.");
      setAnalysis(data);
      setScreen("result");
    } catch (error) {
      setScanError(error instanceof Error ? error.message : "No se pudo analizar la imagen.");
    } finally {
      setAnalyzing(false);
    }
  };

  const lookupBarcode = async (barcode: string) => {
    setScanError(null);
    setAnalyzing(true);
    try {
      const response = await fetch("/api/barcode", { method: "POST", headers: await authenticatedJsonHeaders(user), body: JSON.stringify({ barcode }) });
      const data = await response.json() as FoodAnalysis & { error?: string };
      if (!response.ok) throw new Error(data.error || "No se pudo consultar el producto.");
      setAnalysis(data);
      setServings(1);
      setScreen("result");
    } catch (error) {
      setScanError(error instanceof Error ? error.message : "No se pudo consultar el producto.");
    } finally {
      setAnalyzing(false);
    }
  };

  const saveMeal = () => {
    const saved = scaleAnalysis(analysis, servings);
    setFoods((current) => [
      { name: saved.mealName, image: lastCapturedImage || "", date: selectedDate, time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }), calories: saved.total.calories, protein: saved.total.proteinGrams, carbs: saved.total.carbsGrams, fats: saved.total.fatGrams },
      ...current.filter((food) => food.name !== saved.mealName || food.date !== selectedDate),
    ]);
    setScreen("today");
  };

  const editTotal = (key: "calories" | "proteinGrams" | "carbsGrams" | "fatGrams", value: number) => {
    setAnalysis((current) => ({ ...current, total: { ...current.total, [key]: value } }));
  };

  const editItemGrams = (index: number, grams: number) => {
    setAnalysis((current) => {
      const items = current.items.map((item, itemIndex) => {
        if (itemIndex !== index) return item;
        const factor = item.grams > 0 ? grams / item.grams : 1;
        return { ...item, grams, calories: Math.round(item.calories * factor), proteinGrams: Math.round(item.proteinGrams * factor), carbsGrams: Math.round(item.carbsGrams * factor), fatGrams: Math.round(item.fatGrams * factor) };
      });
      const total = items.reduce((sum, item) => ({ calories: sum.calories + item.calories, proteinGrams: sum.proteinGrams + item.proteinGrams, carbsGrams: sum.carbsGrams + item.carbsGrams, fatGrams: sum.fatGrams + item.fatGrams }), { calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 });
      return { ...current, items, total };
    });
  };

  const createManualFood = (food: ManualFood) => {
    setAnalysis({ mealName: food.name, category: "Manual entry", confidence: 1, total: { calories: food.calories, proteinGrams: food.protein, carbsGrams: food.carbs, fatGrams: food.fats }, items: [{ name: food.name, amount: food.amount, grams: 0, calories: food.calories, proteinGrams: food.protein, carbsGrams: food.carbs, fatGrams: food.fats, confidence: 1 }], healthScore: 0, notes: ["Valores introducidos manualmente."], assumptions: [] });
    setScanPreview("/food/pancakes.png");
    setLastCapturedImage(null);
    setServings(1);
    setScreen("result");
  };

  const saveRecipe = (food: ManualFood) => setRecipes((current) => [food, ...current.filter((recipe) => recipe.name !== food.name)]);
  const saveGoals = async (next: DailyGoals) => {
    await onPlanSave(next);
    setGoals(next);
  };
  const saveInterview = async (inputs: PlanInputs) => {
    const nextPlan = await onInterviewSave(inputs);
    setGoals(nextPlan);
    return nextPlan;
  };
  const adjustWater = (next: number) => {
    setWaterByDate((current) => ({ ...current, [selectedDate]: Math.max(0, Math.min(12, next)) }));
  };
  const deleteFood = (foodToDelete: FoodEntry) => {
    setFoods((current) => current.filter((food) => food !== foodToDelete));
  };
  const clearLocalData = () => {
    setFoods([]);
    setRecipes([]);
    setWaterByDate({});
    window.localStorage.removeItem("calculator-food-log");
    window.localStorage.removeItem("calculator-recipes");
    window.localStorage.removeItem(`calculator-water-log-${user.uid}`);
  };

  const navigate = (next: Screen) => {
    setMobileSidebar(false);
    if (next === "scan" && screen !== "scan") { setScanFrozen(false); setLastCapturedImage(null); }
    setScreen(next);
  };

  return (
    <main className="app-shell" data-theme={preferences.theme} data-accent={preferences.accent}>
      <div className={`mobile-sidebar-backdrop ${mobileSidebar ? "mobile-sidebar-backdrop--visible" : ""}`} onClick={() => setMobileSidebar(false)} />
      <div className={`sidebar-wrap ${mobileSidebar ? "sidebar-wrap--open" : ""}`}><Sidebar screen={screen} onNavigate={navigate} user={user} plan={plan} onSignOut={onSignOut} copy={copy} coachCopy={coachCopy} /></div>
      <div className="app-content">
        <Header onMenu={() => setMobileSidebar(true)} title={screen === "today" ? copy.today : screen === "scan" ? copy.scanFood : screen === "result" ? copy.nutritionResult : screen === "manual" ? copy.addFood : screen === "plan" ? copy.dailyGoals : screen === "progress" ? copy.progress : screen === "coach" ? coachCopy.title : copy.settings} />
        {screen === "today" && <TodayScreen foods={foods.filter((food) => food.date === selectedDate)} goals={goals} water={waterByDate[selectedDate] || 0} onWaterChange={adjustWater} waterCopy={waterCopy} selectedDate={selectedDate} onSelectDate={setSelectedDate} onScan={() => navigate("scan")} onManual={() => navigate("manual")} onSelectFood={() => navigate("result")} onDeleteFood={deleteFood} copy={copy} locale={locale} actionCopy={actionCopy} />}
        {screen === "scan" && <ScanScreen preview={scanPreview} frozen={scanFrozen} onScan={showResult} onBarcode={lookupBarcode} onBack={() => navigate("today")} onUpload={handleUpload} analyzing={analyzing} error={scanError} />}
        {screen === "result" && <ResultScreen analysis={analysis} preview={scanPreview} servings={servings} onServingsChange={setServings} onDone={saveMeal} onFix={() => navigate("scan")} onEditTotal={editTotal} onEditItemGrams={editItemGrams} />}
        {screen === "manual" && <ManualScreen recipes={recipes} onBack={() => navigate("today")} onCreate={createManualFood} onSaveRecipe={saveRecipe} />}
        {screen === "plan" && <PlanScreen goals={goals} onSave={saveGoals} />}
        {screen === "progress" && <ProgressScreen foods={foods} goals={goals} />}
        {screen === "coach" && <CoachScreen user={user} plan={plan} foods={foods} language={preferences.language} assistantVoice={preferences.assistantVoice} assistantVoiceEnabled={preferences.assistantVoiceEnabled} assistantRate={preferences.assistantRate} assistantPitch={preferences.assistantPitch} coachCopy={coachCopy} conversationCopy={conversationCopy} copy={copy} />}
        {screen === "settings" && <SettingsScreen user={user} plan={plan} preferences={preferences} onSavePreferences={onPreferencesSave} onSaveInterview={saveInterview} onSignOut={onSignOut} onClearLocalData={clearLocalData} copy={copy} voiceCopy={getVoiceCopy(preferences.language)} voiceSettingsCopy={getVoiceSettingsCopy(preferences.language)} />}
        <MobileNav screen={screen} onNavigate={navigate} onScan={() => navigate("scan")} copy={copy} />
      </div>
    </main>
  );
}
