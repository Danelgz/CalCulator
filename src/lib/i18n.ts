export type LanguageCode = "es" | "eu" | "en" | "fr" | "de" | "es-419";
export type ThemeStyle = "soft" | "midnight" | "sand" | "mint";
export type AccentColor = "coral" | "blue" | "violet" | "green";

export type AppPreferences = {
  language: LanguageCode;
  theme: ThemeStyle;
  accent: AccentColor;
};

export const defaultPreferences: AppPreferences = {
  language: "en",
  theme: "soft",
  accent: "coral",
};

export const languageOptions: Array<{ code: LanguageCode; label: string; locale: string }> = [
  { code: "es", label: "Español", locale: "es-ES" },
  { code: "eu", label: "Euskera", locale: "eu-ES" },
  { code: "en", label: "English", locale: "en-US" },
  { code: "fr", label: "Français", locale: "fr-FR" },
  { code: "de", label: "Deutsch", locale: "de-DE" },
  { code: "es-419", label: "Español (Latinoamérica)", locale: "es-419" },
];

export const themeOptions: Array<{ code: ThemeStyle; label: string; description: string; swatch: string }> = [
  { code: "soft", label: "Soft", description: "Light and calm", swatch: "#f7f5f1" },
  { code: "midnight", label: "Midnight", description: "Dark and focused", swatch: "#202124" },
  { code: "sand", label: "Sand", description: "Warm and natural", swatch: "#f1eadc" },
  { code: "mint", label: "Mint", description: "Fresh and energetic", swatch: "#eef4ef" },
];

export const accentOptions: Array<{ code: AccentColor; label: string; color: string }> = [
  { code: "coral", label: "Coral", color: "#ff5b54" },
  { code: "blue", label: "Blue", color: "#597cf2" },
  { code: "violet", label: "Violet", color: "#8b72d8" },
  { code: "green", label: "Green", color: "#3ba77b" },
];

export type AppCopy = {
  today: string;
  home: string;
  plan: string;
  meals: string;
  scanFood: string;
  progress: string;
  analysis: string;
  settings: string;
  addFood: string;
  nutritionResult: string;
  dailyGoals: string;
  caloriesConsumed: string;
  dailyTarget: string;
  remaining: string;
  consumed: string;
  overTarget: string;
  budgetUsed: string;
  protein: string;
  carbs: string;
  fats: string;
  yourLog: string;
  recentlyUploaded: string;
  viewAll: string;
  noMeals: string;
  noMealsDescription: string;
  scanFirstMeal: string;
  keepItSimple: string;
  keepItSimpleDescription: string;
  seePlan: string;
  accountPreferences: string;
  privateAccount: string;
  account: string;
  signOut: string;
  initialInterview: string;
  aboutYou: string;
  interviewDescription: string;
  savedPrivately: string;
  yourName: string;
  age: string;
  sex: string;
  height: string;
  weight: string;
  activityLevel: string;
  mostlySeated: string;
  littleExercise: string;
  active: string;
  exerciseFewTimes: string;
  veryActive: string;
  frequentTraining: string;
  mainGoal: string;
  loseWeight: string;
  calorieDeficit: string;
  maintain: string;
  stayClose: string;
  buildStrength: string;
  calorieSurplus: string;
  interviewSaved: string;
  currentTarget: string;
  saveRecalculate: string;
  saving: string;
  display: string;
  units: string;
  metric: string;
  imperial: string;
  measurementsHelp: string;
  appearance: string;
  appearanceHelp: string;
  style: string;
  accentColor: string;
  currentPlan: string;
  editInterviewHelp: string;
  thisDevice: string;
  localMealData: string;
  localMealDataHelp: string;
  clearMealHistory: string;
  tapAgain: string;
  cancel: string;
  language: string;
  languageHelp: string;
};

const english: AppCopy = {
  today: "Today", home: "Home", plan: "Plan", meals: "Meals", scanFood: "Scan food", progress: "Progress", analysis: "Analysis", settings: "Settings", addFood: "Add food", nutritionResult: "Nutrition result", dailyGoals: "Daily goals", caloriesConsumed: "Calories consumed", dailyTarget: "daily target", remaining: "Remaining", consumed: "Consumed", overTarget: "over target", budgetUsed: "of your daily budget used", protein: "Protein", carbs: "Carbs", fats: "Fats", yourLog: "Your log", recentlyUploaded: "Recently uploaded", viewAll: "View all", noMeals: "No meals logged yet", noMealsDescription: "Scan your first plate or add a meal manually. Your real uploads will appear here.", scanFirstMeal: "Scan first meal", keepItSimple: "Keep it simple today", keepItSimpleDescription: "One more protein-rich meal keeps you on track.", seePlan: "See plan", accountPreferences: "Account & preferences", privateAccount: "Private account", account: "Your account", signOut: "Sign out", initialInterview: "Initial interview", aboutYou: "About you", interviewDescription: "Update these answers whenever your routine or goal changes. We’ll recalculate your daily targets.", savedPrivately: "Saved privately", yourName: "Your name", age: "Age", sex: "Sex", height: "Height", weight: "Weight", activityLevel: "Activity level", mostlySeated: "Mostly seated", littleExercise: "Little structured exercise", active: "Active", exerciseFewTimes: "Exercise a few times a week", veryActive: "Very active", frequentTraining: "Frequent training or active work", mainGoal: "Main goal", loseWeight: "Lose weight", calorieDeficit: "A steady calorie deficit", maintain: "Maintain", stayClose: "Stay close to your needs", buildStrength: "Build strength", calorieSurplus: "A gentle calorie surplus", interviewSaved: "Interview saved. Your daily targets were recalculated.", currentTarget: "Current target", saveRecalculate: "Save & recalculate", saving: "Saving…", display: "Display", units: "Units", metric: "Metric", imperial: "Imperial", measurementsHelp: "Your choice only changes how measurements are shown. Plans are always calculated consistently.", appearance: "Appearance", appearanceHelp: "Make CalCulator feel like yours. Changes are saved to your account.", style: "Style", accentColor: "Accent color", currentPlan: "Current plan", editInterviewHelp: "Edit the interview to refresh these numbers automatically.", thisDevice: "This device", localMealData: "Local meal data", localMealDataHelp: "Your current food log and saved recipes are stored in this browser.", clearMealHistory: "Clear meal history", tapAgain: "Tap again to clear", cancel: "Cancel", language: "Language", languageHelp: "Choose the language used across the app.",
};

const spanish: AppCopy = { ...english, today: "Hoy", home: "Inicio", plan: "Plan", meals: "Comidas", scanFood: "Escanear comida", progress: "Progreso", analysis: "Análisis", settings: "Ajustes", addFood: "Añadir comida", nutritionResult: "Resultado nutricional", dailyGoals: "Objetivos diarios", caloriesConsumed: "Calorías consumidas", dailyTarget: "objetivo diario", remaining: "Restantes", consumed: "Consumidas", overTarget: "por encima del objetivo", budgetUsed: "del objetivo diario usado", protein: "Proteínas", carbs: "Carbohidratos", fats: "Grasas", yourLog: "Tu diario", recentlyUploaded: "Subido recientemente", viewAll: "Ver todo", noMeals: "Aún no hay comidas", noMealsDescription: "Escanea tu primer plato o añade una comida manualmente. Tus registros aparecerán aquí.", scanFirstMeal: "Escanear primera comida", keepItSimple: "Hazlo sencillo hoy", keepItSimpleDescription: "Una comida más rica en proteínas te ayuda a seguir tu plan.", seePlan: "Ver plan", accountPreferences: "Cuenta y preferencias", privateAccount: "Cuenta privada", account: "Tu cuenta", signOut: "Cerrar sesión", initialInterview: "Entrevista inicial", aboutYou: "Sobre ti", interviewDescription: "Actualiza estas respuestas cuando cambie tu rutina u objetivo. Recalcularemos tus objetivos diarios.", savedPrivately: "Guardado de forma privada", yourName: "Tu nombre", age: "Edad", sex: "Sexo", height: "Altura", weight: "Peso", activityLevel: "Nivel de actividad", mostlySeated: "Principalmente sentado", littleExercise: "Poco ejercicio estructurado", active: "Activo", exerciseFewTimes: "Ejercicio varias veces por semana", veryActive: "Muy activo", frequentTraining: "Entrenamiento frecuente o trabajo activo", mainGoal: "Objetivo principal", loseWeight: "Perder peso", calorieDeficit: "Un déficit calórico progresivo", maintain: "Mantener", stayClose: "Mantenerte cerca de tus necesidades", buildStrength: "Ganar fuerza", calorieSurplus: "Un superávit calórico suave", interviewSaved: "Entrevista guardada. Tus objetivos diarios se han recalculado.", currentTarget: "Objetivo actual", saveRecalculate: "Guardar y recalcular", saving: "Guardando…", display: "Visualización", units: "Unidades", metric: "Métrico", imperial: "Imperial", measurementsHelp: "Solo cambia cómo se muestran las medidas. Los planes siempre se calculan de forma consistente.", appearance: "Apariencia", appearanceHelp: "Haz que CalCulator sea más tuyo. Los cambios se guardan en tu cuenta.", style: "Estilo", accentColor: "Color de acento", currentPlan: "Plan actual", editInterviewHelp: "Edita la entrevista para actualizar estas cifras automáticamente.", thisDevice: "Este dispositivo", localMealData: "Datos locales de comidas", localMealDataHelp: "Tu diario y tus recetas guardadas se almacenan en este navegador.", clearMealHistory: "Borrar historial", tapAgain: "Pulsa otra vez para borrar", cancel: "Cancelar", language: "Idioma", languageHelp: "Elige el idioma de la aplicación." };
const basque: AppCopy = { ...english, today: "Gaur", home: "Hasiera", plan: "Plana", meals: "Otorduak", scanFood: "Janaria eskaneatu", progress: "Aurrerapena", analysis: "Analisia", settings: "Ezarpenak", addFood: "Janaria gehitu", nutritionResult: "Nutrizioaren emaitza", dailyGoals: "Eguneko helburuak", caloriesConsumed: "Kontsumitutako kaloriak", dailyTarget: "eguneko helburua", remaining: "Geratzen dira", consumed: "Kontsumituak", overTarget: "helburutik gora", budgetUsed: "eguneko helburuaren erabilera", protein: "Proteinak", carbs: "Karbohidratoak", fats: "Gantzak", yourLog: "Zure erregistroa", recentlyUploaded: "Azken igoerak", viewAll: "Dena ikusi", noMeals: "Oraindik ez dago otordurik", noMealsDescription: "Eskaneatu lehen platera edo gehitu otordua eskuz.", scanFirstMeal: "Lehen otordua eskaneatu", keepItSimple: "Mantendu erraza gaur", accountPreferences: "Kontua eta hobespenak", privateAccount: "Kontu pribatua", account: "Zure kontua", signOut: "Saioa itxi", initialInterview: "Hasierako elkarrizketa", aboutYou: "Zuri buruz", yourName: "Zure izena", age: "Adina", sex: "Sexua", height: "Altuera", weight: "Pisua", activityLevel: "Jarduera-maila", mainGoal: "Helburu nagusia", language: "Hizkuntza", languageHelp: "Aukeratu aplikazioaren hizkuntza." };
const french: AppCopy = { ...english, today: "Aujourd’hui", home: "Accueil", plan: "Plan", meals: "Repas", scanFood: "Scanner un repas", progress: "Progrès", analysis: "Analyse", settings: "Réglages", addFood: "Ajouter un repas", nutritionResult: "Résultat nutritionnel", dailyGoals: "Objectifs quotidiens", caloriesConsumed: "Calories consommées", dailyTarget: "objectif quotidien", remaining: "Restant", consumed: "Consommées", overTarget: "au-dessus de l’objectif", budgetUsed: "de votre objectif quotidien utilisé", protein: "Protéines", carbs: "Glucides", fats: "Lipides", yourLog: "Votre journal", recentlyUploaded: "Ajouts récents", viewAll: "Tout voir", noMeals: "Aucun repas enregistré", noMealsDescription: "Scannez votre premier plat ou ajoutez un repas manuellement.", scanFirstMeal: "Scanner le premier repas", accountPreferences: "Compte et préférences", privateAccount: "Compte privé", account: "Votre compte", signOut: "Se déconnecter", initialInterview: "Questionnaire initial", aboutYou: "À propos de vous", yourName: "Votre nom", age: "Âge", sex: "Sexe", height: "Taille", weight: "Poids", activityLevel: "Niveau d’activité", mainGoal: "Objectif principal", language: "Langue", languageHelp: "Choisissez la langue de l’application." };
const german: AppCopy = { ...english, today: "Heute", home: "Startseite", plan: "Plan", meals: "Mahlzeiten", scanFood: "Essen scannen", progress: "Fortschritt", analysis: "Analyse", settings: "Einstellungen", addFood: "Essen hinzufügen", nutritionResult: "Nährwertanalyse", dailyGoals: "Tagesziele", caloriesConsumed: "Verzehrte Kalorien", dailyTarget: "Tagesziel", remaining: "Übrig", consumed: "Verzehrt", overTarget: "über dem Ziel", budgetUsed: "des Tagesziels verbraucht", protein: "Protein", carbs: "Kohlenhydrate", fats: "Fette", yourLog: "Dein Tagebuch", recentlyUploaded: "Kürzlich hinzugefügt", viewAll: "Alle ansehen", noMeals: "Noch keine Mahlzeiten", noMealsDescription: "Scanne dein erstes Gericht oder füge eine Mahlzeit manuell hinzu.", scanFirstMeal: "Erste Mahlzeit scannen", accountPreferences: "Konto und Einstellungen", privateAccount: "Privates Konto", account: "Dein Konto", signOut: "Abmelden", initialInterview: "Erstes Interview", aboutYou: "Über dich", yourName: "Dein Name", age: "Alter", sex: "Geschlecht", height: "Größe", weight: "Gewicht", activityLevel: "Aktivitätsniveau", mainGoal: "Hauptziel", language: "Sprache", languageHelp: "Wähle die Sprache der App." };
const latinSpanish: AppCopy = { ...spanish, language: "Idioma", languageHelp: "Elige el idioma de la aplicación." };

export const translations: Record<LanguageCode, AppCopy> = { es: spanish, eu: basque, en: english, fr: french, de: german, "es-419": latinSpanish };

export function getCopy(language: LanguageCode) {
  return translations[language] || translations.en;
}

export function getLocale(language: LanguageCode) {
  return languageOptions.find((option) => option.code === language)?.locale || "en-US";
}
