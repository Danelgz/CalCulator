# CalCulator

Base de la nueva web CalCulator.

La primera experiencia recrea el flujo principal de Cal AI en una interfaz web responsive: panel diario, escáner de comida, resultado nutricional con ingredientes detectados, cantidades, macros y health score. El análisis de imagen está simulado en esta fase para poder validar la UX antes de conectar un modelo de visión y Firebase.

## Stack

- Next.js 16 con App Router y TypeScript
- Firebase Web SDK para cliente y Firebase Admin SDK para servidor
- Firestore con reglas por usuario
- Vercel para el despliegue
- `lucide-react` para iconografía consistente

## Desarrollo local

1. Copia `.env.example` a `.env.local` y completa las variables del proyecto Firebase.
2. Instala dependencias:

   ```bash
   npm install
   ```

3. Arranca Next.js:

   ```bash
   npm run dev
   ```

Abre [http://localhost:3000](http://localhost:3000).

## Flujo de prueba

Desde `Today`, pulsa `Scan food`, toma la foto de ejemplo con el disparador central y revisa el resultado. Puedes cambiar las porciones, volver al escáner o pulsar `Done` para guardar la comida en el listado diario. En móvil también está disponible la navegación inferior inspirada en la app original.

## Firebase

El proyecto incluye `firebase.json`, reglas iniciales de Firestore y los módulos de cliente/Admin. Cuando exista el proyecto Firebase de CalCulator, ejecuta `firebase use --add` para asociar este repositorio y configura sus variables en `.env.local` y en Vercel.

## Vercel

Importa el repositorio desde Vercel. El archivo `vercel.json` deja definido Next.js como framework y `npm run build` como comando de compilación. Añade en Vercel las mismas variables de entorno usadas localmente.
