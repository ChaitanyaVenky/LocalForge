import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.localforge.toolkit',
  appName: 'LocalForge',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#090B10',
    allowMixedContent: false,
  },
};

export default config;
