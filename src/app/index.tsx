
import { useSettings } from '@/context/SettingsContext';
import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import {
  useTasks,
  type TaskCategory,
} from '../context/TasksContext';

const TASK_CATEGORIES = [
  {
    id: 'education',
    icon: '📚',
    label: 'categoryEducation',
  },
  {
    id: 'technology',
    icon: '💻',
    label: 'categoryTechnology',
  },
  {
    id: 'health',
    icon: '🏃',
    label: 'categoryHealth',
  },
  {
    id: 'work',
    icon: '💼',
    label: 'categoryWork',
  },
  {
    id: 'creativity',
    icon: '🎨',
    label: 'categoryCreativity',
  },
  {
    id: 'spirituality',
    icon: '🕌',
    label: 'categorySpirituality',
  },
  {
    id: 'personal',
    icon: '🌿',
    label: 'categoryPersonal',
  },
  {
    id: 'other',
    icon: '📦',
    label: 'categoryOther',
  },
] as const;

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
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 10000);

    return () => clearInterval(timer);
  }, []);
  const currentMinutes =
    currentTime.getHours() * 60 + currentTime.getMinutes();

  const currentTask = todayTasks
    .filter((task) => {
      if (completedTaskIds.includes(task.id)) return false;

      const [hours, minutes] = task.time.split(':').map(Number);
      const taskMinutes = hours * 60 + minutes;

      if (task.endTime) {
        const [endHours, endMinutes] = task.endTime.split(':').map(Number);
        return currentMinutes >= taskMinutes &&
          currentMinutes < endHours * 60 + endMinutes;
      }

      return currentMinutes >= taskMinutes;
    })
    .sort((a, b) => b.time.localeCompare(a.time))[0];
  const currentTaskIds = todayTasks
    .filter((task) =>
      currentTask &&
      task.time === currentTask.time &&
      !completedTaskIds.includes(task.id) &&
      (!task.endTime ||
        currentMinutes <
        Number(task.endTime.split(':')[0]) * 60 +
        Number(task.endTime.split(':')[1]))
    )
    .map((task) => task.id);
  const sortedTasks = [...todayTasks].sort((a, b) => {
    const getPriority = (task: typeof a) => {
      if (completedTaskIds.includes(task.id)) return 3;
      if (currentTaskIds.includes(task.id)) return 0;

      const [hours, minutes] = task.time.split(':').map(Number);
      const taskMinutes = hours * 60 + minutes;

      return taskMinutes <= currentMinutes ? 1 : 2;
    };

    return getPriority(a) - getPriority(b)
      || a.time.localeCompare(b.time);
  });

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
  const [taskCategory, setTaskCategory] =
    useState<TaskCategory>('other');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [taskTime, setTaskTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [taskDate, setTaskDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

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
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <Text style={[styles.title, { color: colors.text, flex: 1 }]}>
              {t.tasks}
            </Text>

            <TouchableOpacity
              onPress={() => {
                setEditingTaskId(null);
                setTaskTitle('');
                setTaskCategory('other');
                setTaskTime(new Date());
                setTaskDate(new Date());
                setRepeatDaily(true);
                setNotificationEnabled(true);
                setShowTimePicker(false);
                setShowDatePicker(false);
                setModalVisible(true);
              }}
              style={{
                backgroundColor: colors.active,
                width: 48,
                height: 48,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MaterialIcons
                name="add"
                size={30}
                color={isDark ? '#121212' : '#FFFFFF'}
              />
            </TouchableOpacity>
          </View>

          <Text
            style={[
              styles.description,
              { color: colors.secondary },
            ]}
          >
            {descriptions[language]}
          </Text>

          <View
            style={{
              marginTop: 24,
              backgroundColor: isDark ? '#202020' : '#FFFFFF',
              borderRadius: 20,
              padding: 18,
              gap: 18,
            }}
          >
            <Text
              style={{
                fontSize: 22,
                fontWeight: 'bold',
                color: colors.text,
              }}
            >
              {language === 'uz'
                ? 'Bugungi natija'
                : language === 'ru'
                  ? 'Результат дня'
                  : "Today's progress"}
            </Text>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <View
                style={{
                  width: 120,
                  height: 120,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Svg
                  width={120}
                  height={120}
                  style={{ position: 'absolute' }}
                >
                  <Circle
                    cx={60}
                    cy={60}
                    r={49}
                    stroke={isDark ? '#383838' : '#E5E5E5'}
                    strokeWidth={9}
                    fill="none"
                  />

                  {progressPercent > 0 && (
                    <Circle
                      cx={60}
                      cy={60}
                      r={49}
                      stroke={progressPercent === 100
                        ? '#4CAF50'
                        : colors.active}
                      strokeWidth={9}
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 49} ${2 * Math.PI * 49}`}
                      strokeDashoffset={
                        2 * Math.PI * 49 *
                        (1 - progressPercent / 100)
                      }
                      strokeLinecap="round"
                      rotation={-90}
                      origin="60, 60"
                    />
                  )}
                </Svg>

                <Text
                  style={{
                    fontSize: 28,
                    fontWeight: 'bold',
                    color: colors.text,
                  }}
                >
                  {progressPercent}%
                </Text>

                <Text
                  style={{
                    fontSize: 12,
                    color: colors.secondary,
                  }}
                >
                  {t.completed}
                </Text>
              </View>

              <View style={{ flex: 1, gap: 14 }}>
                {[
                  {
                    icon: 'format-list-bulleted' as const,
                    label: language === 'uz'
                      ? 'Jami'
                      : language === 'ru'
                        ? 'Всего'
                        : 'Total',
                    value: totalTasks,
                    color: colors.active,
                  },
                  {
                    icon: 'check-circle' as const,
                    label: t.completed,
                    value: completedCount,
                    color: '#4CAF50',
                  },
                  {
                    icon: 'schedule' as const,
                    label: t.remaining,
                    value: remainingCount,
                    color: colors.secondary,
                  },
                ].map((item) => (
                  <View
                    key={item.icon}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <MaterialIcons
                      name={item.icon}
                      size={22}
                      color={item.color}
                    />

                    <Text
                      style={{
                        flex: 1,
                        fontSize: 16,
                        color: colors.text,
                      }}
                    >
                      {item.label}
                    </Text>

                    <Text
                      style={{
                        fontSize: 22,
                        fontWeight: 'bold',
                        color: item.color,
                      }}
                    >
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View
              style={{
                height: 6,
                borderRadius: 10,
                backgroundColor: isDark ? '#383838' : '#E5E5E5',
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  height: '100%',
                  width: `${progressPercent}%`,
                  borderRadius: 10,
                  backgroundColor: progressPercent === 100
                    ? '#4CAF50'
                    : colors.active,
                }}
              />
            </View>
          </View>
          <View style={{ marginTop: 24, gap: 12 }}>
            {sortedTasks.map((task) => (
              <View
                key={task.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: currentTaskIds.includes(task.id)
                    ? (isDark ? '#332B14' : '#FFF4CC')
                    : (isDark ? '#202020' : '#FFFFFF'),
                  borderWidth: 1.5,
                  borderColor: currentTaskIds.includes(task.id)
                    ? '#FFC107'
                    : 'transparent',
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

                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        color: colors.secondary,
                      }}
                    >
                      {task.source === 'schedule' && task.endTime
                        ? `${task.time} – ${task.endTime}`
                        : task.time}
                    </Text>

                    {TASK_CATEGORIES
                      .filter((item) =>
                        item.id === (task.category ?? 'other')
                      )
                      .map((item) => (
                        <View
                          key={item.id}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: isDark
                              ? '#303030'
                              : '#EEEEEE',
                            paddingHorizontal: 8,
                            paddingVertical: 4,
                            borderRadius: 8,
                            gap: 4,
                          }}
                        >
                          <Text style={{ fontSize: 14 }}>
                            {item.icon}
                          </Text>

                        </View>
                      ))}
                  </View>
                </View>
                {task.source === 'schedule' && (
                  <MaterialIcons
                    name="calendar-today"
                    size={22}
                    color={colors.active}
                  />
                )}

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
                {task.source !== 'schedule' && (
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
                              setTaskCategory(task.category ?? 'other');

                              const [hours, minutes] = task.time
                                .split(':')
                                .map(Number);

                              const time = new Date();
                              time.setHours(hours, minutes, 0, 0);

                              setTaskTime(time);
                              setTaskDate(
                                task.scheduledDate
                                  ? new Date(`${task.scheduledDate}T00:00:00`)
                                  : new Date(task.createdAt)
                              );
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
                )}
              </View>
            ))}
          </View>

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
              paddingBottom: 24,
              maxHeight: '95%',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                marginBottom: 16,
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
                      notificationEnabled,
                      taskCategory,
                      `${taskDate.getFullYear()}-${String(taskDate.getMonth() + 1).padStart(2, '0')}-${String(taskDate.getDate()).padStart(2, '0')}`
                    );
                  } else {
                    addTask(
                      taskTitle,
                      `${hours}:${minutes}`,
                      repeatDaily,
                      notificationEnabled,
                      taskCategory,
                      `${taskDate.getFullYear()}-${String(taskDate.getMonth() + 1).padStart(2, '0')}-${String(taskDate.getDate()).padStart(2, '0')}`
                    );
                  }
                  setEditingTaskId(null);

                  setTaskTitle('');
                  setTaskTime(new Date());
                  setTaskDate(new Date());
                  setRepeatDaily(true);
                  setNotificationEnabled(true);
                  setModalVisible(false);
                }}
                style={{
                  backgroundColor: colors.active,
                  borderRadius: 9,
                  paddingHorizontal: 14,
                  height: 44,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 5,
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

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexShrink: 1 }}
            >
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
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '600',
                  color: colors.text,
                  marginTop: 12,
                  marginBottom: 10,
                }}
              >
                {t.category}
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                {TASK_CATEGORIES.map((item) => {
                  const selected = taskCategory === item.id;

                  return (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => setTaskCategory(item.id)}
                      style={{
                        width: '48%',
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: selected
                          ? colors.active
                          : isDark
                            ? '#303030'
                            : '#EEEEEE',
                        borderRadius: 12,
                        padding: 12,
                        gap: 8,
                        minHeight: 52,
                      }}
                    >
                      <Text style={{ fontSize: 22 }}>
                        {item.icon}
                      </Text>

                      <Text
                        style={{
                          flex: 1,
                          fontSize: 15,
                          fontWeight: '600',
                          color: selected
                            ? '#121212'
                            : colors.text,
                        }}
                      >
                        {t[item.label]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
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
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingVertical: 14,
                }}
              >
                <MaterialIcons
                  name="calendar-today"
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
                  {String(taskDate.getDate()).padStart(2, '0')}.
                  {String(taskDate.getMonth() + 1).padStart(2, '0')}.
                  {taskDate.getFullYear()}
                </Text>

                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={26}
                  color={colors.secondary}
                />
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={taskDate}
                  mode="date"
                  display="default"
                  minimumDate={new Date(new Date().setHours(0, 0, 0, 0))}
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);

                    if (event.type === 'set' && selectedDate) {
                      setTaskDate(selectedDate);
                    }
                  }}
                />
              )}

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

            </ScrollView>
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