import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { AppState, useColorScheme } from 'react-native';
import {
  getAcademicWeek,
  type AcademicWeek,
  type WeekReference,
} from '../utils/academicWeek';

import uz from '../locales/uz.json';
import ru from '../locales/ru.json';
import en from '../locales/en.json';

type Language = 'uz' | 'ru' | 'en';
type Theme = 'light' | 'dark' | 'system';

const translations = { uz, ru, en };

type SettingsType = {
  language: Language;
  theme: Theme;
  isDark: boolean;
  ready: boolean;
  academicWeek: AcademicWeek | null;
  weekReference: WeekReference | null;
  setAcademicWeek: (value: AcademicWeek) => Promise<void>;
  t: typeof uz;
  setLanguage: (value: Language) => Promise<void>;
  setTheme: (value: Theme) => Promise<void>;
};

const SettingsContext = createContext<SettingsType | null>(null);

export function SettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, updateLanguage] = useState<Language>('uz');
  const [theme, updateTheme] = useState<Theme>('system');
  const [ready, setReady] = useState(false);
  const [weekReference, setWeekReference] =
    useState<WeekReference | null>(null);

  const [currentDate, setCurrentDate] =
    useState(new Date());

  const academicWeek = weekReference
    ? getAcademicWeek(weekReference, currentDate)
    : null;
  useEffect(() => {
    function checkDate() {
      setCurrentDate(new Date());
    }

    const interval = setInterval(checkDate, 60000);

    const subscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state === 'active') {
          checkDate();
        }
      }
    );

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  const systemTheme = useColorScheme();

  const isDark =
    theme === 'system'
      ? systemTheme === 'dark'
      : theme === 'dark';

  useEffect(() => {
    async function loadSettings() {
      try {
        const savedLanguage = await AsyncStorage.getItem(
          'language'
        );

        const savedTheme = await AsyncStorage.getItem(
          'theme'
        );
        const savedWeekReference = await AsyncStorage.getItem(
          'academic-week-reference'
        );

        if (savedWeekReference) {
          setWeekReference(JSON.parse(savedWeekReference));
        }

        if (
          savedLanguage === 'uz' ||
          savedLanguage === 'ru' ||
          savedLanguage === 'en'
        ) {
          updateLanguage(savedLanguage);
        }

        if (
          savedTheme === 'light' ||
          savedTheme === 'dark' ||
          savedTheme === 'system'
        ) {
          updateTheme(savedTheme);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setReady(true);
      }
    }

    loadSettings();
  }, []);

  async function setLanguage(value: Language) {
    updateLanguage(value);
    await AsyncStorage.setItem('language', value);
  }

  async function setTheme(value: Theme) {
    updateTheme(value);
    await AsyncStorage.setItem('theme', value);
  }
  async function setAcademicWeek(value: AcademicWeek) {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const reference: WeekReference = {
      date: `${year}-${month}-${day}`,
      week: value,
    };

    setCurrentDate(now);
    setWeekReference(reference);

    await AsyncStorage.setItem(
      'academic-week-reference',
      JSON.stringify(reference)
    );
  }

  return (
    <SettingsContext.Provider
      value={{
        language,
        theme,
        isDark,
        ready,
        t: translations[language],
        setLanguage,
        setTheme,
        academicWeek,
        weekReference,
        setAcademicWeek,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error('SettingsProvider topilmadi');
  }

  return context;
}