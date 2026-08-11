# CalCulator

CalCulator es un diario nutricional web construido con Next.js, Firebase y Vercel, inspirado en el flujo de escaneo de Cal AI.

## Funcionalidad actual

- Escaneo de una foto de comida mediante Gemini con entrada de imagen.
- Identificación de varios alimentos, porciones estimadas, kcal, proteínas, carbohidratos, grasas, confianza y supuestos.
- Escaneo de etiquetas nutricionales reutilizando el mismo análisis visual.
- Consulta de productos empaquetados por código de barras con Open Food Facts.
- Edición de macros y porciones antes de guardar.
- Diario persistente en el navegador, historial de comidas y vista de progreso.
- Entrada manual de alimentos y guardado de recetas rápidas.
- Objetivos diarios editables de calorías y macronutrientes.

## Stack

- Next.js 16 con App Router y TypeScript
- Firebase Web SDK y Firebase Admin SDK preparados para autenticación/Firestore
- Google GenAI SDK para análisis nutricional en servidor
- Open Food Facts para búsquedas de códigos de barras
- Vercel para el despliegue

## Desarrollo local

1. Copia `.env.example` a `.env.local`.
2. Completa `GEMINI_API_KEY` y, si corresponde, las variables de Firebase.
3. Ejecuta `npm install` y después `npm run dev`.

Abre [http://localhost:3000](http://localhost:3000).

Sin `GEMINI_API_KEY`, la interfaz sigue disponible pero el análisis visual muestra un aviso de configuración en lugar de fingir un resultado.

## Vercel

El proyecto está conectado al repositorio privado de GitHub y a Vercel. Añade `GEMINI_API_KEY` como variable de entorno de producción en Vercel para activar el análisis real; `GEMINI_FOOD_MODEL` es opcional y por defecto usa `gemini-3.1-flash-lite`.

Las credenciales de Gemini se usan únicamente en `app/api/analyze-food/route.ts` y nunca se exponen al navegador.

## Firebase

El repositorio incluye `firebase.json`, reglas iniciales de Firestore y módulos cliente/Admin. La persistencia actual del diario usa almacenamiento local como fallback; la siguiente integración natural es asociarlo a un usuario autenticado y sincronizarlo con Firestore.
