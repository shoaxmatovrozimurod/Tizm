import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '@/context/SettingsContext';
import { useState } from 'react';

export default function HomeScreen() {
  const { isDark, t, language } = useSettings();
  const [modalVisible, setModalVisible] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');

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

        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={[
            styles.addButton,
            { backgroundColor: colors.active },
          ]}
        >
          <MaterialIcons
            name="add"
            size={26}
            color={isDark ? '#121212' : '#FFFFFF'}
          />

          <Text
            style={[
              styles.addButtonText,
              { color: isDark ? '#121212' : '#FFFFFF' },
            ]}
          >
            {t.addTask}
          </Text>
        </TouchableOpacity>

      </View>
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.6)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 24,
              paddingBottom: 40,
              minHeight: 350,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: colors.text,
                }}
              >
                {t.addTask}
              </Text>

              <TouchableOpacity
                onPress={() => setModalVisible(false)}
              >
                <MaterialIcons
                  name="close"
                  size={28}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>
            <TextInput
              value={taskTitle}
              onChangeText={setTaskTitle}
              placeholder={
                language === 'uz'
                  ? 'Vazifa nomini kiriting'
                  : language === 'ru'
                    ? 'Введите название задачи'
                    : 'Enter task name'
              }
              placeholderTextColor={colors.secondary}
              style={{
                color: colors.text,
                backgroundColor: isDark ? '#202020' : '#FFFFFF',
                borderWidth: 1,
                borderColor: isDark ? '#333333' : '#DDDDDD',
                borderRadius: 14,
                padding: 16,
                fontSize: 18,
                marginTop: 24,
              }}
            />
          </View>
        </View>
      </Modal>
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 24,
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: '600',
  },
});