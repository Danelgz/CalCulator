"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type CSSProperties } from "react";
import {
  ArrowLeft,
  Barcode,
  Bell,
  BookOpen,
  Camera,
  ChartNoAxesCombined,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Flame,
  HeartPulse,
  House,
  Info,
  Menu,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  ScanLine,
  Settings,
  Sparkles,
  Tags,
  Utensils,
  Wheat,
} from "lucide-react";

type Screen = "today" | "scan" | "result";

type FoodEntry = {
  name: string;
  image: string;
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

const dates = [
  { day: "Mon", number: 13 },
  { day: "Tue", number: 14 },
  { day: "Wed", number: 15 },
  { day: "Thu", number: 16 },
  { day: "Fri", number: 17 },
  { day: "Sat", number: 18, active: true },
  { day: "Sun", number: 19 },
  { day: "Mon", number: 20 },
  { day: "Tue", number: 21 },
  { day: "Wed", number: 22 },
  { day: "Thu", number: 23 },
];

const initialFoods: FoodEntry[] = [
  {
    name: "Fattoush Salad",
    image: "/food/fattoush.png",
    time: "12:57pm",
    calories: 163,
    protein: 12,
    carbs: 10,
    fats: 8,
  },
  {
    name: "Sweet Corn pancake bowl",
    image: "/food/pancakes.png",
    time: "11:30am",
    calories: 455,
    protein: 25,
    carbs: 55,
    fats: 15,
  },
];

const macroCards = [
  { label: "Protein", value: "45g", target: "55 / 100 g", color: "coral", icon: Utensils },
  { label: "Carbs", value: "89g", target: "111 / 200 g", color: "orange", icon: Wheat },
  { label: "Fats", value: "48g", target: "52 / 100 g", color: "blue", icon: HeartPulse },
] as const;

function IconBadge({ children, color = "coral" }: { children: React.ReactNode; color?: string }) {
  return <span className={`icon-badge icon-badge--${color}`}>{children}</span>;
}

function Sidebar({ screen, onNavigate }: { screen: Screen; onNavigate: (next: Screen) => void }) {
  const items = [
    { label: "Today", icon: House, screen: "today" as const },
    { label: "Plan", icon: CalendarIcon, screen: null },
    { label: "Meals", icon: Utensils, screen: null },
    { label: "Scan food", icon: Camera, screen: "scan" as const },
    { label: "Progress", icon: ChartNoAxesCombined, screen: null },
    { label: "Settings", icon: Settings, screen: null },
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
              {!destination && <span className="nav-soon">Soon</span>}
            </button>
          );
        })}
      </nav>
      <div className="account-card">
        <div className="avatar">AM</div>
        <div>
          <strong>Alex Morgan</strong>
          <span>Personal plan</span>
        </div>
        <ChevronRight size={17} className="account-chevron" />
      </div>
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
        <button type="button" className="round-icon" aria-label="Notifications"><Bell size={20} strokeWidth={1.8} /></button>
        <button type="button" className="round-icon" aria-label="Help"><CircleHelp size={20} strokeWidth={1.8} /></button>
      </div>
    </header>
  );
}

function MobileNav({ screen, onNavigate, onScan }: { screen: Screen; onNavigate: (next: Screen) => void; onScan: () => void }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button type="button" className={screen === "today" ? "mobile-nav-item mobile-nav-item--active" : "mobile-nav-item"} onClick={() => onNavigate("today")}><House size={17} /><span>Home</span></button>
      <button type="button" className="mobile-nav-item"><CalendarIcon size={17} /><span>Plan</span></button>
      <button type="button" className="mobile-scan-button" onClick={onScan} aria-label="Scan food"><Camera size={18} /></button>
      <button type="button" className="mobile-nav-item"><ChartNoAxesCombined size={17} /><span>Analysis</span></button>
      <button type="button" className="mobile-nav-item"><Settings size={17} /><span>Settings</span></button>
    </nav>
  );
}

function DateStrip() {
  return (
    <div className="date-strip">
      <button type="button" className="date-arrow" aria-label="Previous day"><ChevronLeft size={19} /></button>
      <div className="date-list">
        {dates.map((date) => (
          <button key={`${date.day}-${date.number}`} type="button" className={`date-cell ${date.active ? "date-cell--active" : ""}`}>
            <span>{date.day}</span>
            <strong>{date.number}</strong>
          </button>
        ))}
      </div>
      <button type="button" className="date-arrow" aria-label="Next day"><ChevronRight size={19} /></button>
    </div>
  );
}

function CaloriesCard() {
  return (
    <article className="calories-card">
      <div>
        <span className="eyebrow">Calories left</span>
        <strong className="calories-number">1250</strong>
        <span className="calories-caption">Calories left</span>
      </div>
      <div className="calories-ring" aria-label="1250 calories left out of 2500">
        <div className="ring-progress" />
        <div className="ring-center">50%</div>
        <span className="ring-min">0</span>
        <span className="ring-max">2500</span>
      </div>
    </article>
  );
}

function MacroCard({ label, value, target, color, icon: Icon }: (typeof macroCards)[number]) {
  return (
    <article className={`macro-card macro-card--${color}`}>
      <div className="macro-heading"><span>{label}</span><Icon size={19} strokeWidth={1.7} /></div>
      <strong>{value}</strong>
      <div className="macro-ring"><span>◌</span></div>
      <span className="macro-target">{target}</span>
    </article>
  );
}

function FoodRow({ food, onSelect }: { food: FoodEntry; onSelect: () => void }) {
  return (
    <button type="button" className="food-row" onClick={onSelect}>
      <div className="food-thumbnail"><Image src={food.image} alt="" fill sizes="64px" /></div>
      <div className="food-info">
        <strong>{food.name}</strong>
        <span><Clock3 size={14} /> {food.time}</span>
        <span><Flame size={14} /> {food.calories} calories</span>
      </div>
      <div className="food-macros">
        <span><b className="macro-dot macro-dot--coral" />{food.protein}g<small>Protein</small></span>
        <span><b className="macro-dot macro-dot--orange" />{food.carbs}g<small>Carbs</small></span>
        <span><b className="macro-dot macro-dot--blue" />{food.fats}g<small>Fats</small></span>
      </div>
      <ChevronRight size={20} className="food-chevron" />
    </button>
  );
}

function TodayScreen({ foods, onScan, onSelectFood }: { foods: FoodEntry[]; onScan: () => void; onSelectFood: () => void }) {
  return (
    <section className="screen screen--today">
      <div className="screen-heading">
        <div>
          <span className="kicker">Saturday, March 22</span>
          <h1>Today</h1>
        </div>
        <button type="button" className="primary-button primary-button--compact" onClick={onScan}><Camera size={17} /> Scan food</button>
      </div>
      <DateStrip />
      <div className="summary-grid">
        <CaloriesCard />
        {macroCards.map((card) => <MacroCard key={card.label} {...card} />)}
      </div>
      <section className="recent-section">
        <div className="section-heading">
          <div><span className="kicker">Your log</span><h2>Recently uploaded</h2></div>
          <button type="button" className="text-button" onClick={onScan}>View all <ChevronRight size={16} /></button>
        </div>
        <div className="food-list">
          {foods.map((food) => <FoodRow key={food.name} food={food} onSelect={onSelectFood} />)}
        </div>
      </section>
      <section className="tip-strip">
        <div className="tip-icon"><Sparkles size={18} /></div>
        <div><strong>Keep it simple today</strong><span>One more protein-rich meal keeps you on track.</span></div>
        <button type="button" className="ghost-button">See plan</button>
      </section>
    </section>
  );
}

function ScanScreen({ preview, onScan, onBack, onUpload, analyzing }: { preview: string; onScan: () => void; onBack: () => void; onUpload: (event: ChangeEvent<HTMLInputElement>) => void; analyzing: boolean }) {
  const imageStyle = { "--scan-image": `url(${preview})` } as CSSProperties;
  return (
    <section className="screen screen--scan">
      <div className="screen-heading screen-heading--scan">
        <div><span className="kicker">AI food recognition</span><h1>Scan food</h1></div>
        <button type="button" className="round-icon" aria-label="More scanner options"><MoreHorizontal size={20} /></button>
      </div>
      <div className="scanner-layout">
        <div className="scanner-stage" style={imageStyle}>
          <div className="scanner-overlay">
            <div className="scan-corner scan-corner--tl" /><div className="scan-corner scan-corner--tr" /><div className="scan-corner scan-corner--bl" /><div className="scan-corner scan-corner--br" />
            <span>Center your entire meal</span>
          </div>
          <button type="button" className="stage-back" onClick={onBack} aria-label="Go back"><ArrowLeft size={20} /></button>
          <div className="scanner-top-label"><ScanLine size={16} /> Live preview</div>
          <button type="button" className="flash-button" aria-label="Toggle flash"><span>ϟ</span></button>
          {analyzing && <div className="scanner-processing"><div className="processing-spinner" /><strong>Analyzing your meal</strong><span>Identifying ingredients and portions</span></div>}
          <div className="scanner-controls">
            <div className="control-modes">
              <label className="control-mode control-mode--active"><Camera size={18} /><span>Scan food</span><input type="file" accept="image/*" capture="environment" onChange={onUpload} /></label>
              <button type="button" className="control-mode"><Barcode size={18} /><span>Barcode</span></button>
              <button type="button" className="shutter" onClick={onScan} aria-label="Take a photo"><span /></button>
              <label className="control-mode"><Tags size={18} /><span>Food label</span><input type="file" accept="image/*" onChange={onUpload} /></label>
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

function ResultMetric({ icon: Icon, label, value, unit, color }: { icon: typeof Flame; label: string; value: string; unit: string; color: string }) {
  return <article className={`result-metric result-metric--${color}`}><Icon size={19} strokeWidth={1.8} /><span>{label}</span><strong>{value}<small>{unit}</small></strong><button type="button" aria-label={`Edit ${label}`}><Pencil size={13} /></button></article>;
}

function ResultScreen({ servings, onServingsChange, onDone, onFix }: { servings: number; onServingsChange: (next: number) => void; onDone: () => void; onFix: () => void }) {
  return (
    <section className="screen screen--result">
      <div className="screen-heading screen-heading--result">
        <div><span className="kicker">Saturday, March 22 · 9:19 AM</span><h1>Nutrition result</h1></div>
        <button type="button" className="round-icon" aria-label="More result options"><MoreHorizontal size={20} /></button>
      </div>
      <div className="result-layout">
        <div className="result-photo">
          <div className="result-photo-image" />
          <button type="button" className="stage-back" onClick={onFix} aria-label="Edit scan"><ArrowLeft size={20} /></button>
          <span className="result-photo-label"><Check size={15} /> Meal detected</span>
          <IngredientCallout className="callout--blueberries" name="Blueberries" amount="8" />
          <IngredientCallout className="callout--syrup" name="Syrup" amount="12" />
          <IngredientCallout className="callout--pancakes" name="Pancakes" amount="595" />
        </div>
        <div className="result-panel">
          <div className="result-meta"><span className="meal-type"><Utensils size={16} /> Breakfast</span><QuantityControl servings={servings} onChange={onServingsChange} /></div>
          <h2>Pancakes with<br />blueberries &amp; syrup</h2>
          <div className="result-metrics">
            <ResultMetric icon={Flame} label="Calories" value={servings === 1 ? "615" : `${615 * servings}`} unit="kcal" color="coral" />
            <ResultMetric icon={Wheat} label="Carbs" value={servings === 1 ? "93" : `${93 * servings}`} unit="g" color="orange" />
            <ResultMetric icon={Utensils} label="Protein" value={servings === 1 ? "11" : `${11 * servings}`} unit="g" color="pink" />
            <ResultMetric icon={HeartPulse} label="Fats" value={servings === 1 ? "21" : `${21 * servings}`} unit="g" color="blue" />
          </div>
          <div className="health-card"><div><HeartPulse size={20} /><span>Health score</span></div><strong>7/10</strong><div className="health-bar"><span /></div></div>
          <div className="result-actions"><button type="button" className="secondary-button" onClick={onFix}><Sparkles size={17} /> Fix Results</button><button type="button" className="dark-button" onClick={onDone}>Done</button></div>
        </div>
      </div>
    </section>
  );
}

export default function CalCulatorApp() {
  const [screen, setScreen] = useState<Screen>("today");
  const [foods, setFoods] = useState(initialFoods);
  const [scanPreview, setScanPreview] = useState("/food/pancakes.png");
  const [servings, setServings] = useState(1);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setScanPreview(URL.createObjectURL(file));
  };

  const showResult = () => {
    setServings(1);
    setAnalyzing(true);
    window.setTimeout(() => {
      setAnalyzing(false);
      setScreen("result");
    }, 700);
  };

  const saveMeal = () => {
    setFoods((current) => [
      { name: "Pancakes with blueberries & syrup", image: "/food/pancakes.png", time: "9:19am", calories: 615 * servings, protein: 11 * servings, carbs: 93 * servings, fats: 21 * servings },
      ...current.filter((food) => food.name !== "Pancakes with blueberries & syrup"),
    ]);
    setScreen("today");
  };

  const navigate = (next: Screen) => {
    setMobileSidebar(false);
    setScreen(next);
  };

  return (
    <main className="app-shell">
      <div className={`mobile-sidebar-backdrop ${mobileSidebar ? "mobile-sidebar-backdrop--visible" : ""}`} onClick={() => setMobileSidebar(false)} />
      <div className={`sidebar-wrap ${mobileSidebar ? "sidebar-wrap--open" : ""}`}><Sidebar screen={screen} onNavigate={navigate} /></div>
      <div className="app-content">
        <Header onMenu={() => setMobileSidebar(true)} title={screen === "today" ? "Today" : screen === "scan" ? "Scan food" : "Nutrition result"} />
        {screen === "today" && <TodayScreen foods={foods} onScan={() => navigate("scan")} onSelectFood={() => navigate("result")} />}
        {screen === "scan" && <ScanScreen preview={scanPreview} onScan={showResult} onBack={() => navigate("today")} onUpload={handleUpload} analyzing={analyzing} />}
        {screen === "result" && <ResultScreen servings={servings} onServingsChange={setServings} onDone={saveMeal} onFix={() => navigate("scan")} />}
        <MobileNav screen={screen} onNavigate={navigate} onScan={() => navigate("scan")} />
      </div>
    </main>
  );
}
