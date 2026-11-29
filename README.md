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
- Inicio de sesión con Google o email/contraseña, con recuperación de acceso.
- Onboarding obligatorio para crear un plan individual por usuario.
- Cálculo inicial de calorías y macros mediante Mifflin-St Jeor, actividad y objetivo.
- Objetivos diarios editables y guardados en Firestore bajo el UID de cada usuario.

## Stack

- Next.js 16 con App Router y TypeScript
- Firebase Authentication y Firestore para cuentas y planes privados por usuario
- Google GenAI SDK para análisis nutricional en servidor
- Open Food Facts para búsquedas de códigos de barras
- Vercel para el despliegue

## Desarrollo local

1. Copia `.env.example` a `.env.local`.
2. Completa `GEMINI_API_KEY` y las variables públicas de Firebase (`NEXT_PUBLIC_FIREBASE_*`).
3. Ejecuta `npm install` y después `npm run dev`.

Abre [http://localhost:3000](http://localhost:3000).

Configura también `FIREBASE_SERVICE_ACCOUNT_KEY` para usar Gemini. Debe ser el JSON de una cuenta de servicio del mismo proyecto con permisos de lectura y escritura en Firestore. Si falta la clave de Gemini o el servidor no puede comprobar la cuota, la IA devuelve un 503.

## Vercel

El proyecto está conectado al repositorio privado de GitHub y a Vercel. `GEMINI_API_KEY` y las variables públicas de Firebase ya están configuradas en producción; `GEMINI_FOOD_MODEL` es opcional y por defecto usa `gemini-3.1-flash-lite`.

Las rutas de Gemini requieren un token de Firebase y comparten un límite de 6 solicitudes por minuto y 40 por día por cuenta, con un máximo de 250 solicitudes al día para toda la app. El día se reinicia a medianoche UTC. Guarda ambas claves en el servidor. Si configuras `ALLOWED_EMAILS`, las rutas de la API solo admiten cuentas de esa lista con el correo verificado.

## Firebase

El proyecto Firebase de CalCulator es `calculator-9f65d`. Tiene habilitados Google y email/contraseña, Firestore está creado en Madrid y el dominio de Vercel está autorizado para OAuth. Las reglas solo permiten leer o escribir en la ruta privada del UID autenticado.
