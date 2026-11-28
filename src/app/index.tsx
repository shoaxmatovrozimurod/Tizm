import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '@/context/SettingsContext';

export default function HomeScreen() {
  const { isDark, t, language } = useSettings();

  const colors = {
    background: isDark ? '#121212' : '#F5F5F5',
    text: isDark ? '#FFFFFF' : '#171717',
    secondary: isDark ? '#AAAAAA' : '#666666',
    active: isDark ? '#FFC107' : '#946200',
  };

  const descriptions = {
    uz: 'Har kuni o‘zingning yaxshiroq versiyang bo‘l.',
    ru: 'Становись лучшей версией себя каждый день.',
    en: 'Become a better version of yourself every day.',
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.logo, { color: colors.active }]}>
          Hozirkku.
        </Text>

        <Text
          style={[
            styles.subtitle,
            { color: colors.secondary },
          ]}
        >
          {t.slogan}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t.tasks}
        </Text>

        <Text
          style={[
            styles.description,
            { color: colors.secondary },
          ]}
        >
          {descriptions[language]}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    paddingTop: 24,
    paddingBottom: 30,
  },
  logo: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 8,
  },
  content: {
    marginTop: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 17,
    marginTop: 10,
  },
});