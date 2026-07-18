import { createClient } from '@base44/sdk';

// App ID comes from the Base44 dashboard (Settings -> App ID).
// Set VITE_BASE44_APP_ID in a .env file at the project root.
export const base44 = createClient({
  appId: import.meta.env.VITE_BASE44_APP_ID || 'YOUR_BASE44_APP_ID',
  // Participants sign in with phone + PIN (handled in-app), so the app
  // itself must load without Base44 auth. Staff pages call User.login().
  requiresAuth: false,
});
