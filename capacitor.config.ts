import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.localforge.toolkit',
  appName: 'LocalForge',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0C0A09',
    allowMixedContent: false,
  },
};

export default config;
