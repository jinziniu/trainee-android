import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.app',
  appName: 'trainee-docs',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
    backgroundColor: '#F7F8FA',
  },
  server: {
    androidScheme: 'https',
    cleartext: true,
  },
};

export default config;
