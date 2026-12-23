import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Onboarding from '@/components/Onboarding';
import { AppState, Modal } from 'react-native';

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
  const [showOnboarding, setShowOnboarding] =
    useState<boolean | null>(null);

  useEffect(() => {
    async function checkOnboarding() {
      try {
        const completed = await AsyncStorage.getItem(
          'hozirkku-onboarding-completed'
        );

        setShowOnboarding(completed !== 'true');
      } catch (error) {
        console.warn('Onboarding:', error);
        setShowOnboarding(false);
      }
    }

    void checkOnboarding();
  }, []);

  async function finishOnboarding() {
    try {
      await AsyncStorage.setItem(
        'hozirkku-onboarding-completed',
        'true'
      );
    } catch (error) {
      console.warn('Onboarding save:', error);
    }

    setShowOnboarding(false);
  }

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
      <AppTabs />

      {showOnboarding === true && (
        <Modal
          visible
          animationType="fade"
          presentationStyle="fullScreen"
          onRequestClose={finishOnboarding}
        >
          <Onboarding onFinish={finishOnboarding} />
        </Modal>
      )}

      <AnimatedSplashOverlay />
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