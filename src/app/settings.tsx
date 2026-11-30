import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useSettings } from '@/context/SettingsContext';

export default function SettingsScreen() {
  const {
    language,
    theme,
    isDark,
    t,
    setLanguage,
    setTheme,
    academicWeek,
    setAcademicWeek,
  } = useSettings();

  const colors = {
    background: isDark ? '#121212' : '#F5F5F5',
    card: isDark ? '#202020' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#171717',
    secondary: isDark ? '#AAAAAA' : '#666666',
    border: isDark ? '#333333' : '#E5E5E5',
    active: isDark ? '#FFC107' : '#946200',
  };

  const languages = [
    { value: 'uz', label: '🇺🇿  O‘zbekcha' },
    { value: 'ru', label: '🇷🇺  Русский' },
    { value: 'en', label: '🇬🇧  English' },
  ] as const;

  const themes = [
    {
      value: 'light',
      label: t.light,
      icon: 'light-mode',
    },
    {
      value: 'dark',
      label: t.dark,
      icon: 'dark-mode',
    },
    {
      value: 'system',
      label: t.system,
      icon: 'smartphone',
    },
  ] as const;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          style={[styles.title, { color: colors.text }]}
        >
          {t.settings}
        </Text>

        {/* Til */}
        <View style={styles.sectionTitle}>
          <MaterialIcons
            name="language"
            size={26}
            color={colors.active}
          />
          <Text
            style={[
              styles.sectionText,
              { color: colors.text },
            ]}
          >
            {t.language}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
          ]}
        >
          {languages.map((item, index) => (
            <TouchableOpacity
              key={item.value}
              onPress={() => setLanguage(item.value)}
              style={[
                styles.option,
                index < languages.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  { color: colors.text },
                ]}
              >
                {item.label}
              </Text>

              <MaterialIcons
                name={
                  language === item.value
                    ? 'radio-button-checked'
                    : 'radio-button-unchecked'
                }
                size={25}
                color={
                  language === item.value
                    ? colors.active
                    : colors.secondary
                }
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Ko‘rinish */}
        <View style={styles.sectionTitle}>
          <MaterialIcons
            name="palette"
            size={26}
            color={colors.active}
          />

          <Text
            style={[
              styles.sectionText,
              { color: colors.text },
            ]}
          >
            {t.theme}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
          ]}
        >
          {themes.map((item, index) => (
            <TouchableOpacity
              key={item.value}
              onPress={() => setTheme(item.value)}
              style={[
                styles.option,
                index < themes.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <MaterialIcons
                name={item.icon}
                size={25}
                color={colors.secondary}
              />

              <Text
                style={[
                  styles.optionText,
                  {
                    color: colors.text,
                    marginLeft: 12,
                  },
                ]}
              >
                {item.label}
              </Text>

              <MaterialIcons
                name={
                  theme === item.value
                    ? 'radio-button-checked'
                    : 'radio-button-unchecked'
                }
                size={25}
                color={
                  theme === item.value
                    ? colors.active
                    : colors.secondary
                }
              />
            </TouchableOpacity>
          ))}
        </View>
        {/* O‘quv haftasi */}
        <View style={styles.sectionTitle}>
          <MaterialIcons
            name="calendar-today"
            size={26}
            color={colors.active}
          />

          <Text
            style={[
              styles.sectionText,
              { color: colors.text },
            ]}
          >
            {t.academicWeek}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
          ]}
        >
          <Text
            style={{
              fontSize: 16,
              color: colors.secondary,
              marginTop: 16,
            }}
          >
            {t.academicWeekDescription}
          </Text>

          {(['odd', 'even'] as const).map((week, index) => (
            <TouchableOpacity
              key={week}
              onPress={() => setAcademicWeek(week)}
              style={[
                styles.option,
                index === 0 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  { color: colors.text },
                ]}
              >
                {week === 'odd' ? t.oddWeek : t.evenWeek}
              </Text>

              <MaterialIcons
                name={
                  academicWeek === week
                    ? 'radio-button-checked'
                    : 'radio-button-unchecked'
                }
                size={25}
                color={
                  academicWeek === week
                    ? colors.active
                    : colors.secondary
                }
              />
            </TouchableOpacity>
          ))}

          <Text
            style={{
              fontSize: 15,
              color: colors.secondary,
              marginBottom: 16,
            }}
          >
            {t.automaticWeekChange}
          </Text>
        </View>

        {/* Ilova haqida */}
        <View style={styles.footer}>
          <Text
            style={[
              styles.logo,
              { color: colors.active },
            ]}
          >
            Hozirkku.
          </Text>

          <Text
            style={[
              styles.version,
              { color: colors.secondary },
            ]}
          >
            v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 28,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 22,
    fontWeight: '600',
  },
  card: {
    borderRadius: 18,
    paddingHorizontal: 16,
    marginBottom: 28,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 65,
    paddingVertical: 16,
  },
  optionText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    marginTop: 15,
    gap: 6,
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  version: {
    fontSize: 14,
  },
});