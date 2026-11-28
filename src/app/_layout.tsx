import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';

import {
  SettingsProvider,
  useSettings,
} from '@/context/SettingsContext';

import { TasksProvider } from '@/context/TasksContext';

SplashScreen.preventAutoHideAsync();

function AppLayout() {
  const { isDark } = useSettings();

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <AppTabs />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <TasksProvider>
        <AppLayout />
      </TasksProvider>
    </SettingsProvider>
  );
}