import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.localforge.toolkit',
  appName: 'PrismKit',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#050507',
    allowMixedContent: false,
  },
};

export default config;
