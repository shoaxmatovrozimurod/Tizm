import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { ScheduleProvider } from '../context/ScheduleContext';

import {
  SettingsProvider,
  useSettings,
} from '@/context/SettingsContext';

import { TasksProvider } from '@/context/TasksContext';
import { trackInstallation } from '@/utils/analytics';

SplashScreen.preventAutoHideAsync();

function AppLayout() {
  const { isDark } = useSettings();

  useEffect(() => {
    void trackInstallation();

    const subscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state === 'active') {
          void trackInstallation();
        }
      }
    );

    return () => subscription.remove();
  }, []);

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
      <ScheduleProvider>
        <TasksProvider>
          <AppLayout />
        </TasksProvider>
      </ScheduleProvider>
    </SettingsProvider>
  );
}