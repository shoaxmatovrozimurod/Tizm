import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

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