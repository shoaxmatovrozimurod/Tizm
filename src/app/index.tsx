
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '@/context/SettingsContext';
import { useState } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTasks } from '@/context/TasksContext'; import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  Switch,
  ScrollView,
  Alert,
} from 'react-native';

export default function HomeScreen() {
  const { isDark, t, language } = useSettings();

  const {
    addTask,
    ready,
    todayTasks,
    completedTaskIds,
    toggleTask,
    deleteTask,
    updateTask,
  } = useTasks();
  const totalTasks = todayTasks.length;

  const completedCount = todayTasks.filter((task) =>
    completedTaskIds.includes(task.id)
  ).length;

  const remainingCount = totalTasks - completedCount;

  const progressPercent =
    totalTasks > 0
      ? Math.round((completedCount / totalTasks) * 100)
      : 0;
  const [modalVisible, setModalVisible] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskTime, setTaskTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [repeatDaily, setRepeatDaily] = useState(true);
  const [notificationEnabled, setNotificationEnabled] = useState(true);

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
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      ></ScrollView>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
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
          <View style={{ marginTop: 24, gap: 12 }}>
            {todayTasks.map((task) => (
              <View
                key={task.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: isDark ? '#202020' : '#FFFFFF',
                  borderRadius: 16,
                  padding: 16,
                  gap: 14,
                }}
              >
                <TouchableOpacity
                  onPress={() => toggleTask(task.id)}
                >
                  <MaterialIcons
                    name={
                      completedTaskIds.includes(task.id)
                        ? 'check-circle'
                        : 'radio-button-unchecked'
                    }
                    size={28}
                    color={
                      completedTaskIds.includes(task.id)
                        ? '#4CAF50'
                        : colors.active
                    }
                  />
                </TouchableOpacity>

                <View style={{ flex: 1, gap: 6 }}>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '500',
                      color: colors.text,
                    }}
                  >
                    {task.title}
                  </Text>

                  <Text
                    style={{
                      fontSize: 16,
                      color: colors.secondary,
                    }}
                  >
                    {task.time}
                  </Text>
                </View>

                {task.repeatDaily && (
                  <MaterialIcons
                    name="repeat"
                    size={22}
                    color={colors.secondary}
                  />
                )}

                {task.notificationEnabled && (
                  <MaterialIcons
                    name="notifications"
                    size={22}
                    color={colors.active}
                  />
                )}
                <TouchableOpacity
                  onPress={() => {
                    Alert.alert(
                      task.title,
                      '',
                      [
                        {
                          text: t.cancel,
                          style: 'cancel',
                        },
                        {
                          text: t.edit,
                          onPress: () => {
                            setEditingTaskId(task.id);
                            setTaskTitle(task.title);

                            const [hours, minutes] = task.time
                              .split(':')
                              .map(Number);

                            const time = new Date();
                            time.setHours(hours, minutes, 0, 0);

                            setTaskTime(time);
                            setRepeatDaily(task.repeatDaily);
                            setNotificationEnabled(task.notificationEnabled);
                            setModalVisible(true);
                          },
                        },
                        {
                          text: t.delete,
                          style: 'destructive',
                          onPress: () => {
                            Alert.alert(
                              t.delete,
                              language === 'uz'
                                ? 'Vazifani butunlay o‘chirmoqchimisiz?'
                                : language === 'ru'
                                  ? 'Удалить задачу навсегда?'
                                  : 'Delete this task permanently?',
                              [
                                {
                                  text: t.cancel,
                                  style: 'cancel',
                                },
                                {
                                  text: t.delete,
                                  style: 'destructive',
                                  onPress: () => deleteTask(task.id),
                                },
                              ]
                            );
                          },
                        },
                      ]
                    );
                  }}
                >
                  <MaterialIcons
                    name="more-vert"
                    size={26}
                    color={colors.secondary}
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <TouchableOpacity
            onPress={() => {
              setEditingTaskId(null);
              setTaskTitle('');
              setTaskTime(new Date());
              setRepeatDaily(true);
              setNotificationEnabled(true);
              setShowTimePicker(false);
              setModalVisible(true);
            }}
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
              {editingTaskId !== null
                ? language === 'uz'
                  ? 'Vazifani tahrirlash'
                  : language === 'ru'
                    ? 'Редактировать задачу'
                    : 'Edit task'
                : t.addTask}            </Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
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
            <TouchableOpacity
              onPress={() => setShowTimePicker(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                backgroundColor: isDark ? '#202020' : '#FFFFFF',
                borderRadius: 14,
                padding: 16,
                marginTop: 16,
              }}
            >
              <MaterialIcons
                name="access-time"
                size={28}
                color={colors.active}
              />

              <Text
                style={{
                  fontSize: 22,
                  fontWeight: '600',
                  color: colors.text,
                  flex: 1,
                }}
              >
                {String(taskTime.getHours()).padStart(2, '0')}:
                {String(taskTime.getMinutes()).padStart(2, '0')}
              </Text>

              <MaterialIcons
                name="keyboard-arrow-down"
                size={26}
                color={colors.secondary}
              />
            </TouchableOpacity>

            {showTimePicker && (
              <DateTimePicker
                value={taskTime}
                mode="time"
                is24Hour={true}
                display="default"
                onChange={(event, selectedTime) => {
                  setShowTimePicker(false);

                  if (event.type === 'set' && selectedTime) {
                    setTaskTime(selectedTime);
                  }
                }}
              />
            )}

            <View style={{ marginTop: 24, gap: 18 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <MaterialIcons
                  name="repeat"
                  size={26}
                  color={colors.active}
                />

                <Text
                  style={{
                    flex: 1,
                    fontSize: 18,
                    color: colors.text,
                  }}
                >
                  {language === 'uz'
                    ? 'Har kuni takrorlash'
                    : language === 'ru'
                      ? 'Повторять ежедневно'
                      : 'Repeat daily'}
                </Text>

                <Switch
                  value={repeatDaily}
                  onValueChange={setRepeatDaily}
                  trackColor={{
                    false: '#777777',
                    true: colors.active,
                  }}
                  thumbColor="#FFFFFF"

                />
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >

                <MaterialIcons
                  name="notifications"
                  size={26}
                  color={colors.active}
                />

                <Text
                  style={{
                    flex: 1,
                    fontSize: 18,
                    color: colors.text,
                  }}
                >
                  {language === 'uz'
                    ? 'Bildirishnoma'
                    : language === 'ru'
                      ? 'Уведомление'
                      : 'Notification'}
                </Text>

                <Switch
                  value={notificationEnabled}
                  onValueChange={setNotificationEnabled}
                  trackColor={{
                    false: '#777777',
                    true: colors.active,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
            <TouchableOpacity
              disabled={!ready || !taskTitle.trim()}
              onPress={() => {
                const hours = String(taskTime.getHours()).padStart(2, '0');
                const minutes = String(taskTime.getMinutes()).padStart(2, '0');

                if (editingTaskId !== null) {
                  updateTask(
                    editingTaskId,
                    taskTitle,
                    `${hours}:${minutes}`,
                    repeatDaily,
                    notificationEnabled
                  );
                } else {
                  addTask(
                    taskTitle,
                    `${hours}:${minutes}`,
                    repeatDaily,
                    notificationEnabled
                  );
                }

                setEditingTaskId(null);

                setTaskTitle('');
                setTaskTime(new Date());
                setRepeatDaily(true);
                setNotificationEnabled(true);
                setModalVisible(false);
              }}
              style={{
                backgroundColor: colors.active,
                borderRadius: 16,
                padding: 18,
                alignItems: 'center',
                marginTop: 24,
                opacity: ready && taskTitle.trim() ? 1 : 0.5,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: isDark ? '#121212' : '#FFFFFF',
                }}
              >
                {t.save}
              </Text>
            </TouchableOpacity>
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