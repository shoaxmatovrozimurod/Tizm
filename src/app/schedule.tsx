import { useState, useEffect } from 'react';
import { TouchableOpacity, Modal, TextInput, Switch } from 'react-native';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { useSchedule, type WeekType } from '../context/ScheduleContext';
import { Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { TaskCategory } from '../context/TasksContext';
import { MaterialIcons } from '@expo/vector-icons';

export default function Screen() {
  const { isDark, t, academicWeek } = useSettings();
  const {
    scheduleItems,
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    ready,
  } = useSchedule();
  const [modalVisible, setModalVisible] = useState(false);
  const [itemTitle, setItemTitle] = useState('');
  const [editingItemId, setEditingItemId] =
    useState<string | null>(null);
  const [notificationEnabled, setNotificationEnabled] =
    useState(true);
  const [itemCategory, setItemCategory] =
    useState<TaskCategory>('other');

  const TASK_CATEGORIES = [
    { id: 'education', icon: '📚', label: 'categoryEducation' },
    { id: 'technology', icon: '💻', label: 'categoryTechnology' },
    { id: 'health', icon: '🏃', label: 'categoryHealth' },
    { id: 'work', icon: '💼', label: 'categoryWork' },
    { id: 'creativity', icon: '🎨', label: 'categoryCreativity' },
    { id: 'spirituality', icon: '🕌', label: 'categorySpirituality' },
    { id: 'personal', icon: '🌿', label: 'categoryPersonal' },
    { id: 'other', icon: '📦', label: 'categoryOther' },
  ] as const;
  const [itemWeekType, setItemWeekType] =
    useState<WeekType>('all');
  const [startTime, setStartTime] = useState(
    new Date(2000, 0, 1, 9, 0)
  );

  const [endTime, setEndTime] = useState(
    new Date(2000, 0, 1, 10, 0)
  );

  const [timePicker, setTimePicker] =
    useState<'start' | 'end' | null>(null);

  function formatTime(date: Date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${hours}:${minutes}`;
  }
  const [selectedDay, setSelectedDay] = useState(
    (new Date().getDay() + 6) % 7
  );
  const [selectedWeek, setSelectedWeek] =
    useState<'odd' | 'even'>(academicWeek ?? 'odd');

  useEffect(() => {
    if (academicWeek !== null) {
      setSelectedWeek(academicWeek);
    }
  }, [academicWeek]);
  const filteredItems = scheduleItems
    .filter(
      (item) =>
        item.day === selectedDay &&
        (
          item.weekType === 'all' ||
          item.weekType === selectedWeek
        )
    )
    .sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );

  const WEEK_DAYS = [
    { short: t.monShort, full: t.monday },
    { short: t.tueShort, full: t.tuesday },
    { short: t.wedShort, full: t.wednesday },
    { short: t.thuShort, full: t.thursday },
    { short: t.friShort, full: t.friday },
    { short: t.satShort, full: t.saturday },
    { short: t.sunShort, full: t.sunday },
  ];

  const colors = {
    background: isDark ? '#121212' : '#F5F5F5',
    card: isDark ? '#202020' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#121212',
    secondary: isDark ? '#AAAAAA' : '#666666',
    active: isDark ? '#FFC107' : '#946200',
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text
          style={[
            styles.title,
            { color: colors.text },
          ]}
        >
          {t.schedule}
        </Text>

        <Text
          style={{
            fontSize: 16,
            color: colors.secondary,
          }}
        >
          {t.weeklySchedule}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: colors.card,
            borderRadius: 14,
            padding: 5,
            gap: 5,
          }}
        >
          {(['odd', 'even'] as const).map((week) => (
            <TouchableOpacity
              key={week}
              onPress={() => setSelectedWeek(week)}
              style={{
                flex: 1,
                paddingVertical: 13,
                borderRadius: 10,
                alignItems: 'center',
                backgroundColor:
                  selectedWeek === week
                    ? colors.active
                    : colors.card,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: 'bold',
                  color:
                    selectedWeek === week
                      ? isDark
                        ? '#121212'
                        : '#FFFFFF'
                      : colors.text,
                }}
              >
                {week === 'odd'
                  ? t.oddWeek
                  : t.evenWeek}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View
          style={{
            flexDirection: 'row',
            gap: 5,
          }}
        >
          {WEEK_DAYS.map((day, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedDay(index)}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor:
                  selectedDay === index
                    ? colors.active
                    : colors.card,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: 'bold',
                  color:
                    selectedDay === index
                      ? isDark
                        ? '#121212'
                        : '#FFFFFF'
                      : colors.text,
                }}
              >
                {day.short}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text
          style={{
            fontSize: 22,
            fontWeight: 'bold',
            color: colors.text,
            marginTop: 8,
          }}
        >
          {WEEK_DAYS[selectedDay].full}
        </Text>
        {filteredItems.length === 0 && (
          <Text
            style={{
              fontSize: 16,
              color: colors.secondary,
              textAlign: 'center',
              paddingVertical: 24,
            }}
          >
            {t.emptySchedule}
          </Text>
        )}

        {filteredItems.map((item) => (
          <View
            key={item.id}
            style={{
              backgroundColor: colors.card,
              borderRadius: 16,
              padding: 16,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <View style={{ gap: 4 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: colors.active,
                }}
              >
                {item.startTime}
              </Text>

              <Text
                style={{
                  fontSize: 15,
                  color: colors.secondary,
                }}
              >
                {item.endTime}
              </Text>
            </View>

            <View
              style={{
                width: 3,
                alignSelf: 'stretch',
                backgroundColor: colors.active,
                borderRadius: 3,
              }}
            />

            <View style={{ flex: 1, gap: 6 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: colors.text,
                }}
              >
                {item.title}
              </Text>

              <Text
                style={{
                  fontSize: 14,
                  color: colors.secondary,
                }}
              >
                {item.weekType === 'all'
                  ? t.everyWeek
                  : item.weekType === 'odd'
                    ? t.oddWeek
                    : t.evenWeek}
              </Text>
            </View>

            <Text style={{ fontSize: 24 }}>
              {TASK_CATEGORIES.find(
                (category) => category.id === item.category
              )?.icon ?? '📦'}
            </Text>

            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  item.title,
                  undefined,
                  [
                    {
                      text: t.edit,
                      onPress: () => {
                        setEditingItemId(item.id);
                        setItemTitle(item.title);
                        setItemCategory(item.category);
                        setItemWeekType(item.weekType);
                        setNotificationEnabled(item.notificationEnabled);

                        const [startHours, startMinutes] =
                          item.startTime.split(':').map(Number);

                        const [endHours, endMinutes] =
                          item.endTime.split(':').map(Number);

                        setStartTime(
                          new Date(2000, 0, 1, startHours, startMinutes)
                        );

                        setEndTime(
                          new Date(2000, 0, 1, endHours, endMinutes)
                        );

                        setTimePicker(null);
                        setModalVisible(true);
                      },
                    },
                    {
                      text: t.delete,
                      style: 'destructive',
                      onPress: () => {
                        Alert.alert(
                          t.deleteScheduleItem,
                          t.deleteScheduleConfirm,
                          [
                            {
                              text: t.cancel,
                              style: 'cancel',
                            },
                            {
                              text: t.delete,
                              style: 'destructive',
                              onPress: () =>
                                deleteScheduleItem(item.id),
                            },
                          ]
                        );
                      },
                    },
                    {
                      text: t.cancel,
                      style: 'cancel',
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
        <TouchableOpacity
          onPress={() => {
            setEditingItemId(null);
            setItemTitle('');
            setItemCategory('other');
            setItemWeekType('all');
            setNotificationEnabled(true);
            setStartTime(new Date(2000, 0, 1, 9, 0));
            setEndTime(new Date(2000, 0, 1, 10, 0));
            setTimePicker(null);
            setModalVisible(true);
          }}
          style={{
            backgroundColor: colors.active,
            borderRadius: 16,
            padding: 16,
            alignItems: 'center',
            marginTop: 12,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: isDark ? '#121212' : '#FFFFFF',
            }}
          >
            + {t.addScheduleItem}
          </Text>
        </TouchableOpacity>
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
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 24,
              gap: 16,
              maxHeight: '95%',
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
                  fontSize: 22,
                  fontWeight: 'bold',
                  color: colors.text,
                }}
              >
                {editingItemId !== null
                  ? t.editScheduleItem
                  : t.addScheduleItem}
              </Text>

              <TouchableOpacity
                onPress={() => setModalVisible(false)}
              >
                <Text
                  style={{
                    fontSize: 28,
                    color: colors.secondary,
                  }}
                >
                  ×
                </Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexShrink: 1 }}
              contentContainerStyle={{ gap: 16 }}
            >

              <Text
                style={{
                  fontSize: 16,
                  color: colors.secondary,
                }}
              >
                {t.scheduleItemName}
              </Text>

              <TextInput
                value={itemTitle}
                onChangeText={setItemTitle}
                placeholder={t.scheduleItemName}
                placeholderTextColor={colors.secondary}
                style={{
                  backgroundColor: colors.card,
                  color: colors.text,
                  fontSize: 18,
                  padding: 16,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: isDark
                    ? '#383838'
                    : '#DDDDDD',
                }}
              />
              <View style={{ flexDirection: 'row', gap: 12 }}>
                {(['start', 'end'] as const).map((type) => (
                  <View key={type} style={{ flex: 1, gap: 8 }}>
                    <Text
                      style={{
                        fontSize: 15,
                        color: colors.secondary,
                      }}
                    >
                      {type === 'start'
                        ? t.startTime
                        : t.endTime}
                    </Text>

                    <TouchableOpacity
                      onPress={() => setTimePicker(type)}
                      style={{
                        backgroundColor: colors.card,
                        borderRadius: 14,
                        padding: 16,
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 24,
                          fontWeight: 'bold',
                          color: colors.active,
                        }}
                      >
                        {formatTime(
                          type === 'start'
                            ? startTime
                            : endTime
                        )}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.secondary,
                }}
              >
                {t.repeat}
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  gap: 8,
                }}
              >
                {(['all', 'odd', 'even'] as const).map((week) => (
                  <TouchableOpacity
                    key={week}
                    onPress={() => setItemWeekType(week)}
                    style={{
                      flex: 1,
                      minHeight: 52,
                      padding: 8,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor:
                        itemWeekType === week
                          ? colors.active
                          : colors.card,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: 'bold',
                        textAlign: 'center',
                        color:
                          itemWeekType === week
                            ? isDark
                              ? '#121212'
                              : '#FFFFFF'
                            : colors.text,
                      }}
                    >
                      {week === 'all'
                        ? t.everyWeek
                        : week === 'odd'
                          ? t.oddWeek
                          : t.evenWeek}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.secondary,
                }}
              >
                {t.category}
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  rowGap: 8,
                }}
              >
                {TASK_CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => setItemCategory(category.id)}
                    style={{
                      width: '48%',
                      minHeight: 52,
                      padding: 10,
                      borderRadius: 12,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      backgroundColor:
                        itemCategory === category.id
                          ? colors.active
                          : colors.card,
                    }}
                  >
                    <Text style={{ fontSize: 22 }}>
                      {category.icon}
                    </Text>

                    <Text
                      style={{
                        flex: 1,
                        fontSize: 15,
                        color:
                          itemCategory === category.id
                            ? isDark
                              ? '#121212'
                              : '#FFFFFF'
                            : colors.text,
                      }}
                    >
                      {t[category.label]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: colors.card,
                  borderRadius: 14,
                  padding: 16,
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    color: colors.text,
                  }}
                >
                  {t.notification}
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
              <TouchableOpacity
                disabled={!ready || !itemTitle.trim()}
                onPress={() => {
                  if (!ready || !itemTitle.trim()) return;

                  if (formatTime(endTime) <= formatTime(startTime)) {
                    Alert.alert(t.invalidTimeRange);
                    return;
                  }

                  const itemData = {
                    title: itemTitle,
                    day: selectedDay,
                    startTime: formatTime(startTime),
                    endTime: formatTime(endTime),
                    weekType: itemWeekType,
                    category: itemCategory,
                    notificationEnabled,
                  };

                  if (editingItemId !== null) {
                    updateScheduleItem(editingItemId, itemData);
                  } else {
                    addScheduleItem(itemData);
                  }

                  setEditingItemId(null);

                  setItemTitle('');
                  setItemCategory('other');
                  setItemWeekType('all');
                  setNotificationEnabled(true);
                  setStartTime(new Date(2000, 0, 1, 9, 0));
                  setEndTime(new Date(2000, 0, 1, 10, 0));
                  setTimePicker(null);
                  setModalVisible(false);
                }}
                style={{
                  backgroundColor: colors.active,
                  borderRadius: 16,
                  padding: 16,
                  alignItems: 'center',
                  opacity: ready && itemTitle.trim() ? 1 : 0.5,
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

              {timePicker !== null && (
                <DateTimePicker
                  value={
                    timePicker === 'start'
                      ? startTime
                      : endTime
                  }
                  mode="time"
                  is24Hour={true}
                  onChange={(event, date) => {
                    setTimePicker(null);

                    if (event.type !== 'set' || !date) return;

                    if (timePicker === 'start') {
                      setStartTime(date);
                    } else {
                      setEndTime(date);
                    }
                  }}
                />
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 30,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
});