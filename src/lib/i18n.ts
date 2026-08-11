export type LanguageCode = "es" | "eu" | "en" | "fr" | "de" | "es-419";
export type ThemeStyle = "soft" | "midnight" | "sand" | "mint";
export type AccentColor = "coral" | "blue" | "violet" | "green";
export type AssistantVoice = "system" | "soft" | "deep";

export type AppPreferences = {
  language: LanguageCode;
  theme: ThemeStyle;
  accent: AccentColor;
  assistantVoice: AssistantVoice;
  assistantVoiceEnabled: boolean;
  assistantRate: number;
  assistantPitch: number;
};

export const defaultPreferences: AppPreferences = {
  language: "en",
  theme: "soft",
  accent: "coral",
  assistantVoice: "system",
  assistantVoiceEnabled: true,
  assistantRate: 1,
  assistantPitch: 1,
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

export type CoachCopy = {
  label: string;
  title: string;
  kicker: string;
  subtitle: string;
  placeholder: string;
  send: string;
  thinking: string;
  disclaimer: string;
  suggestions: string[];
  clear: string;
  tryAsking: string;
  todaysTargets: string;
  photoAttached: string;
  audioAttached: string;
  listen: string;
};

const englishCoach: CoachCopy = {
  label: "AI Coach",
  title: "Your nutrition coach",
  kicker: "Personal guidance",
  subtitle: "Ask about your meals, get practical advice or create a day of eating around your goals.",
  placeholder: "Ask your coach anything…",
  send: "Send",
  thinking: "Thinking through your plan…",
  disclaimer: "This coach gives general wellness guidance, not medical advice. Check important changes with a qualified professional.",
  suggestions: ["Create a one-day diet for my goals", "How can I reach my protein target?", "Give me three quick dinner ideas"],
  clear: "Clear chat",
  tryAsking: "Try asking",
  todaysTargets: "Today’s targets",
  photoAttached: "Photo attached",
  audioAttached: "Audio attached",
  listen: "Listen to answer",
};

const coachTranslations: Record<LanguageCode, CoachCopy> = {
  en: englishCoach,
  es: { label: "Asistente IA", title: "Tu asesor nutricional", kicker: "Asesoramiento personal", subtitle: "Pregunta sobre tus comidas, recibe consejos prácticos o crea un día de dieta según tus objetivos.", placeholder: "Pregunta lo que quieras…", send: "Enviar", thinking: "Preparando tu recomendación…", disclaimer: "Este asistente ofrece orientación general de bienestar, no consejo médico. Consulta los cambios importantes con un profesional cualificado.", suggestions: ["Créame una dieta de un día según mis objetivos", "¿Cómo llego a mi objetivo de proteínas?", "Dame tres cenas rápidas"], clear: "Borrar conversación", tryAsking: "Prueba a preguntar", todaysTargets: "Objetivos de hoy", photoAttached: "Foto adjunta", audioAttached: "Audio adjunto", listen: "Escuchar respuesta" },
  eu: { label: "IA aholkularia", title: "Zure nutrizio-aholkularia", kicker: "Aholku pertsonalak", subtitle: "Galdetu otorduei buruz, jaso aholku praktikoak edo sortu eguneko dieta zure helburuen arabera.", placeholder: "Galdetu nahi duzuna…", send: "Bidali", thinking: "Zure gomendioa prestatzen…", disclaimer: "Laguntzaile honek ongizateari buruzko orientazio orokorra ematen du, ez da aholku medikoa.", suggestions: ["Sortu egun bateko dieta nire helburuetarako", "Nola iritsi proteina-helburura?", "Eman hiru afari azkar"], clear: "Elkarrizketa garbitu", tryAsking: "Saiatu galdetzen", todaysTargets: "Gaurko helburuak", photoAttached: "Erantsitako argazkia", audioAttached: "Erantsitako audioa", listen: "Erantzuna entzun" },
  fr: { label: "Coach IA", title: "Votre coach nutrition", kicker: "Conseils personnalisés", subtitle: "Posez vos questions sur vos repas, recevez des conseils pratiques ou créez une journée adaptée à vos objectifs.", placeholder: "Demandez conseil…", send: "Envoyer", thinking: "Préparation de votre recommandation…", disclaimer: "Ce coach fournit des conseils généraux de bien-être, pas un avis médical.", suggestions: ["Crée une journée de repas pour mes objectifs", "Comment atteindre mon objectif de protéines ?", "Donne-moi trois dîners rapides"], clear: "Effacer la conversation", tryAsking: "Essayez de demander", todaysTargets: "Objectifs du jour", photoAttached: "Photo jointe", audioAttached: "Audio joint", listen: "Écouter la réponse" },
  de: { label: "KI-Coach", title: "Dein Ernährungscoach", kicker: "Persönliche Beratung", subtitle: "Frage nach deinen Mahlzeiten, erhalte praktische Tipps oder erstelle einen Tagesplan für deine Ziele.", placeholder: "Frag deinen Coach…", send: "Senden", thinking: "Deine Empfehlung wird erstellt…", disclaimer: "Dieser Coach gibt allgemeine Wellness-Hinweise und ersetzt keine medizinische Beratung.", suggestions: ["Erstelle einen Tagesplan für meine Ziele", "Wie erreiche ich mein Proteinziel?", "Nenne mir drei schnelle Abendessen"], clear: "Chat löschen", tryAsking: "Frage zum Beispiel", todaysTargets: "Tagesziele", photoAttached: "Foto angehängt", audioAttached: "Audio angehängt", listen: "Antwort anhören" },
  "es-419": { label: "Asistente IA", title: "Tu asesor nutricional", kicker: "Consejos personalizados", subtitle: "Pregunta sobre tus comidas, recibe consejos prácticos o crea un día de dieta según tus objetivos.", placeholder: "Pregúntame lo que quieras…", send: "Enviar", thinking: "Preparando tu recomendación…", disclaimer: "Este asistente ofrece orientación general, no consejo médico.", suggestions: ["Créame una dieta de un día según mis objetivos", "¿Cómo llego a mi objetivo de proteínas?", "Dame tres cenas rápidas"], clear: "Borrar conversación", tryAsking: "Prueba a preguntar", todaysTargets: "Objetivos de hoy", photoAttached: "Foto adjunta", audioAttached: "Audio adjunto", listen: "Escuchar respuesta" },
};

export function getCoachCopy(language: LanguageCode) {
  return coachTranslations[language] || englishCoach;
}

export type VoiceCopy = { label: string; help: string; system: string; soft: string; deep: string };

const voiceTranslations: Record<LanguageCode, VoiceCopy> = {
  en: { label: "Assistant voice", help: "Choose how the coach sounds when you tap the speaker button.", system: "System voice", soft: "Soft voice", deep: "Deep voice" },
  es: { label: "Voz del asistente", help: "Elige cómo suena el asistente al pulsar el botón de escuchar.", system: "Voz del sistema", soft: "Voz suave", deep: "Voz grave" },
  eu: { label: "Laguntzailearen ahotsa", help: "Aukeratu aholkulariak bozgorailua sakatzean izango duen ahotsa.", system: "Sistemaren ahotsa", soft: "Ahots leuna", deep: "Ahots sakona" },
  fr: { label: "Voix de l’assistant", help: "Choisissez la voix du coach lorsque vous appuyez sur le bouton d’écoute.", system: "Voix du système", soft: "Voix douce", deep: "Voix grave" },
  de: { label: "Stimme des Assistenten", help: "Wähle, wie der Coach beim Vorlesen klingen soll.", system: "Systemstimme", soft: "Sanfte Stimme", deep: "Tiefe Stimme" },
  "es-419": { label: "Voz del asistente", help: "Elige cómo suena el asistente al tocar el botón de escuchar.", system: "Voz del sistema", soft: "Voz suave", deep: "Voz grave" },
};

export function getVoiceCopy(language: LanguageCode) {
  return voiceTranslations[language] || voiceTranslations.en;
}

export type VoiceSettingsCopy = { enabled: string; on: string; off: string; speed: string; pitch: string };

const voiceSettingsTranslations: Record<LanguageCode, VoiceSettingsCopy> = {
  en: { enabled: "Voice replies", on: "On", off: "Off", speed: "Speed", pitch: "Pitch" },
  es: { enabled: "Respuestas con voz", on: "Activada", off: "Desactivada", speed: "Velocidad", pitch: "Tono" },
  eu: { enabled: "Ahots bidezko erantzunak", on: "Aktibatuta", off: "Desaktibatuta", speed: "Abiadura", pitch: "Tonua" },
  fr: { enabled: "Réponses vocales", on: "Activées", off: "Désactivées", speed: "Vitesse", pitch: "Tonalité" },
  de: { enabled: "Sprachantworten", on: "An", off: "Aus", speed: "Geschwindigkeit", pitch: "Tonhöhe" },
  "es-419": { enabled: "Respuestas con voz", on: "Activada", off: "Desactivada", speed: "Velocidad", pitch: "Tono" },
};

export function getVoiceSettingsCopy(language: LanguageCode) {
  return voiceSettingsTranslations[language] || voiceSettingsTranslations.en;
}

export type ConversationCopy = { conversations: string; newConversation: string; current: string; deleteConversation: string };

const conversationTranslations: Record<LanguageCode, ConversationCopy> = {
  en: { conversations: "Conversations", newConversation: "New conversation", current: "Current conversation", deleteConversation: "Delete conversation" },
  es: { conversations: "Conversaciones", newConversation: "Nueva conversación", current: "Conversación actual", deleteConversation: "Borrar conversación" },
  eu: { conversations: "Elkarrizketak", newConversation: "Elkarrizketa berria", current: "Uneko elkarrizketa", deleteConversation: "Elkarrizketa ezabatu" },
  fr: { conversations: "Conversations", newConversation: "Nouvelle conversation", current: "Conversation actuelle", deleteConversation: "Supprimer la conversation" },
  de: { conversations: "Gespräche", newConversation: "Neues Gespräch", current: "Aktuelles Gespräch", deleteConversation: "Gespräch löschen" },
  "es-419": { conversations: "Conversaciones", newConversation: "Nueva conversación", current: "Conversación actual", deleteConversation: "Borrar conversación" },
};

export function getConversationCopy(language: LanguageCode) {
  return conversationTranslations[language] || conversationTranslations.en;
}

export type WaterCopy = {
  title: string;
  subtitle: string;
  glasses: string;
  add: string;
  remove: string;
  dailyGoal: string;
};

const waterTranslations: Record<LanguageCode, WaterCopy> = {
  en: { title: "Water", subtitle: "Keep your hydration moving", glasses: "glasses", add: "Add glass", remove: "Remove glass", dailyGoal: "Daily goal" },
  es: { title: "Agua", subtitle: "Mantén tu hidratación al día", glasses: "vasos", add: "Añadir vaso", remove: "Quitar vaso", dailyGoal: "Objetivo diario" },
  eu: { title: "Ura", subtitle: "Mantendu hidratazioa egunean", glasses: "edalontzi", add: "Edalontzia gehitu", remove: "Edalontzia kendu", dailyGoal: "Eguneko helburua" },
  fr: { title: "Eau", subtitle: "Gardez une bonne hydratation", glasses: "verres", add: "Ajouter un verre", remove: "Retirer un verre", dailyGoal: "Objectif quotidien" },
  de: { title: "Wasser", subtitle: "Behalte deine Flüssigkeit im Blick", glasses: "Gläser", add: "Glas hinzufügen", remove: "Glas entfernen", dailyGoal: "Tagesziel" },
  "es-419": { title: "Agua", subtitle: "Mantén tu hidratación al día", glasses: "vasos", add: "Añadir vaso", remove: "Quitar vaso", dailyGoal: "Objetivo diario" },
};

export function getWaterCopy(language: LanguageCode) {
  return waterTranslations[language] || waterTranslations.en;
}

export type FoodActionCopy = {
  delete: string;
  confirm: string;
  cancel: string;
  confirmDelete: string;
};

const foodActionTranslations: Record<LanguageCode, FoodActionCopy> = {
  en: { delete: "Delete", confirm: "Delete meal", cancel: "Cancel", confirmDelete: "Remove this meal from the day?" },
  es: { delete: "Borrar", confirm: "Borrar comida", cancel: "Cancelar", confirmDelete: "¿Quitar esta comida del día?" },
  eu: { delete: "Ezabatu", confirm: "Bazkaria ezabatu", cancel: "Utzi", confirmDelete: "Bazkari hau egunetik kendu?" },
  fr: { delete: "Supprimer", confirm: "Supprimer le repas", cancel: "Annuler", confirmDelete: "Retirer ce repas de la journée ?" },
  de: { delete: "Löschen", confirm: "Mahlzeit löschen", cancel: "Abbrechen", confirmDelete: "Diese Mahlzeit aus dem Tag entfernen?" },
  "es-419": { delete: "Borrar", confirm: "Borrar comida", cancel: "Cancelar", confirmDelete: "¿Quitar esta comida del día?" },
};

export function getFoodActionCopy(language: LanguageCode) {
  return foodActionTranslations[language] || foodActionTranslations.en;
}
