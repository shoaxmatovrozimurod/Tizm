import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, {
  Rect,
  Line,
  Text as SvgText,
} from 'react-native-svg';
import { useSettings } from '../context/SettingsContext';
import { useTasks } from '../context/TasksContext';
import { calculateLevel } from '../utils/level';
import { ACHIEVEMENTS } from '../utils/achievements';

export default function Screen() {
  const { isDark, t, language } = useSettings();
  const {
    records: savedRecords,
    rewards,
    today,
    todayTasks,
    completedTaskIds,
  } = useTasks();
  const playerLevel = calculateLevel(rewards.xp);

  const records = [
    ...savedRecords.filter((record) => record.date !== today),
    {
      date: today,
      taskIds: todayTasks.map((task) => task.id),
      completedTaskIds: todayTasks
        .filter((task) => completedTaskIds.includes(task.id))
        .map((task) => task.id),
    },
  ];
  const mosaicYear = Number(today.slice(0, 4));

  const mosaicData: {
    date: string;
    month: number;
    weekday: number;
    total: number;
    completed: number;
    percent: number;
    hasRecord: boolean;
    isFuture: boolean;
  }[] = [];

  const mosaicDate = new Date(mosaicYear, 0, 1, 12);

  while (mosaicDate.getFullYear() === mosaicYear) {
    const year = mosaicDate.getFullYear();

    const month = String(
      mosaicDate.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      mosaicDate.getDate()
    ).padStart(2, '0');

    const dateKey = `${year}-${month}-${day}`;

    const record = records.find(
      (item) => item.date === dateKey
    );

    const total = record?.taskIds.length ?? 0;

    const completed = record?.taskIds.filter(
      (id) => record.completedTaskIds.includes(id)
    ).length ?? 0;

    const percent = total > 0
      ? Math.round((completed / total) * 100)
      : 0;

    mosaicData.push({
      date: dateKey,
      month: mosaicDate.getMonth(),
      weekday: mosaicDate.getDay(),
      total,
      completed,
      percent,
      hasRecord: total > 0,
      isFuture: dateKey > today,
    });

    mosaicDate.setDate(mosaicDate.getDate() + 1);
  }
  const mosaicRecordedDays = mosaicData.filter(
    (item) => item.hasRecord && !item.isFuture
  );

  const mosaicActiveDays = mosaicRecordedDays.filter(
    (item) => item.completed > 0
  ).length;

  const mosaicPerfectDays = mosaicRecordedDays.filter(
    (item) => item.completed === item.total
  ).length;

  const mosaicAverage = mosaicRecordedDays.length > 0
    ? Math.round(
      mosaicRecordedDays.reduce(
        (sum, item) => sum + item.percent,
        0
      ) / mosaicRecordedDays.length
    )
    : 0;
  function getMosaicColor(
    percent: number,
    hasRecord: boolean,
    isFuture: boolean
  ) {
    if (isFuture) {
      return isDark ? '#191919' : '#F0F0F0';
    }

    if (!hasRecord) {
      return isDark ? '#292929' : '#E5E7EB';
    }

    if (percent === 0) return '#6B7280';
    if (percent <= 25) return '#164B32';
    if (percent <= 50) return '#26864B';
    if (percent < 100) return '#48BB60';

    return '#FFC107';
  }
  const historyData = [...records]
    .filter((record) => record.taskIds.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((record) => {
      const total = record.taskIds.length;

      const completed = record.taskIds.filter(
        (id) => record.completedTaskIds.includes(id)
      ).length;

      const percent = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

      return {
        date: record.date,
        total,
        completed,
        percent,
      };
    });

  const weeklyData = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date(`${today}T12:00:00`);

      date.setDate(date.getDate() - (6 - index));

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      const dateKey = `${year}-${month}-${day}`;

      const record = records.find(
        (item) => item.date === dateKey
      );

      const total = record?.taskIds.length ?? 0;

      const completed = record?.completedTaskIds.length ?? 0;

      const percent = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

      return {
        date: dateKey,
        day: date.getDate(),
        weekday: date.getDay(),
        total,
        completed,
        percent,
        hasRecord: total > 0,
      };
    }
  );

  const recordedDays = weeklyData.filter(
    (item) => item.hasRecord
  );

  const weeklyAverage = recordedDays.length > 0
    ? Math.round(
      recordedDays.reduce(
        (sum, item) => sum + item.percent,
        0
      ) / recordedDays.length
    )
    : 0;

  const colors = {
    background: isDark ? '#121212' : '#F5F5F5',
    card: isDark ? '#202020' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#121212',
    secondary: isDark ? '#AAAAAA' : '#666666',
    active: isDark ? '#FFC107' : '#E6A800',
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
          {t.statistics}
        </Text>

        <Text
          style={{
            fontSize: 16,
            color: colors.secondary,
            lineHeight: 24,
          }}
        >
          {language === 'uz'
            ? 'Natijalaringizni kuzating va har kuni rivojlaning.'
            : language === 'ru'
              ? 'Следите за результатами и развивайтесь каждый день.'
              : 'Track your progress and improve every day.'}
        </Text>
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 16,
            marginTop: 12,
            gap: 8,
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
              {t.lifeMosaic}
            </Text>

            <Text
              style={{
                fontSize: 18,
                fontWeight: 'bold',
                color: colors.active,
              }}
            >
              {mosaicYear}
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            <Svg width={972} height={150}>
              {mosaicData.map((item, index) => {
                if (item.date.slice(-2) !== '01') {
                  return null;
                }

                const offset =
                  (mosaicData[0].weekday + 6) % 7;

                const column = Math.floor(
                  (index + offset) / 7
                );

                const monthNames =
                  language === 'uz'
                    ? ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun',
                      'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek']
                    : language === 'ru'
                      ? ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
                        'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']
                      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

                return (
                  <SvgText
                    key={`month-${item.date}`}
                    x={column * 18}
                    y={12}
                    fontSize={11}
                    fill={colors.secondary}
                  >
                    {monthNames[item.month]}
                  </SvgText>
                );
              })}
              {mosaicData.map((item, index) => {
                const offset =
                  (mosaicData[0].weekday + 6) % 7;

                const position = index + offset;

                const column = Math.floor(position / 7);
                const row = position % 7;

                return (
                  <Rect
                    key={item.date}
                    onPress={() => {
                      if (item.isFuture) return;

                      Alert.alert(
                        item.date.split('-').reverse().join('.'),
                        item.hasRecord
                          ? `${t.completed}: ${item.completed}/${item.total}\n${t.averageProgress}: ${item.percent}%`
                          : t.noActivity
                      );
                    }}
                    x={column * 18}
                    y={row * 18 + 24}
                    width={15}
                    height={15}
                    rx={3}
                    fill={getMosaicColor(
                      item.percent,
                      item.hasRecord,
                      item.isFuture
                    )}
                  />
                );
              })}
            </Svg>
          </ScrollView>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 4,
            }}
          >
            {[0, 25, 50, 75, 100].map((percent) => (
              <View
                key={percent}
                style={{
                  alignItems: 'center',
                  gap: 2,
                  flex: 1,
                }}
              >
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 3,
                    backgroundColor: getMosaicColor(
                      percent,
                      true,
                      false
                    ),
                  }}
                />

                <Text
                  style={{
                    fontSize: 12,
                    color: colors.secondary,
                  }}
                >
                  {percent === 0
                    ? '0%'
                    : percent === 25
                      ? '1–25%'
                      : percent === 50
                        ? '26–50%'
                        : percent === 75
                          ? '51–99%'
                          : '100%'}
                </Text>
              </View>
            ))}
          </View>

          <View
            style={{
              height: 1,
              backgroundColor: isDark
                ? '#383838'
                : '#E5E5E5',
              marginVertical: 6,
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            {[
              {
                label: t.activeDays,
                value: mosaicActiveDays,
              },
              {
                label: t.perfectDays,
                value: mosaicPerfectDays,
              },
              {
                label: t.averageProgress,
                value: `${mosaicAverage}%`,
              },
            ].map((item) => (
              <View
                key={item.label}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Text
                  style={{
                    fontSize: 26,
                    fontWeight: 'bold',
                    color: colors.active,
                  }}
                >
                  {item.value}
                </Text>

                <Text
                  style={{
                    fontSize: 12,
                    color: colors.secondary,
                    textAlign: 'center',
                  }}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 16,
            marginTop: 12,
            gap: 16,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontSize: 22,
                fontWeight: 'bold',
                color: colors.text,
              }}
            >
              🏆 {t.achievements}
            </Text>

            <Text
              style={{
                fontSize: 18,
                fontWeight: 'bold',
                color: '#FFC107',
              }}
            >
              {ACHIEVEMENTS.filter((achievement) =>
                rewards.achievements.some(
                  (item) => item.id === achievement.id
                )
              ).length}/{ACHIEVEMENTS.length}
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              rowGap: 16,
            }}
          >
            {ACHIEVEMENTS.map((achievement) => {
              const unlocked = rewards.achievements.some(
                (item) => item.id === achievement.id
              );

              return (
                <View
                  key={achievement.id}
                  style={{
                    width: '31%',
                    alignItems: 'center',
                    gap: 8,
                    paddingVertical: 12,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: unlocked
                      ? '#FFC107'
                      : colors.secondary,
                    opacity: unlocked ? 1 : 0.45,
                  }}
                >
                  <Text style={{ fontSize: 32 }}>
                    {unlocked ? achievement.icon : '🔒'}
                  </Text>

                  <Text
                    style={{
                      fontSize: 14,
                      color: colors.text,
                      textAlign: 'center',
                      fontWeight: '600',
                    }}
                  >
                    {t[achievement.id as keyof typeof t]}
                  </Text>

                  <Text
                    style={{
                      fontSize: 12,
                      color: unlocked
                        ? '#4CAF50'
                        : colors.secondary,
                    }}
                  >
                    {unlocked
                      ? t.achievementUnlocked
                      : t.achievementLocked}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
        <View style={{ gap: 12, marginTop: 12 }}>
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 20,
              padding: 18,
              marginTop: 12,
              gap: 14,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <Text style={{ fontSize: 36 }}>⚡</Text>

              <View style={{ flex: 1, gap: 5 }}>
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: 'bold',
                    color: colors.text,
                  }}
                >
                  {t.level}: {playerLevel.level}
                </Text>

                <Text
                  style={{
                    fontSize: 16,
                    color: colors.secondary,
                  }}
                >
                  {rewards.xp} XP
                </Text>
              </View>

              <Text
                style={{
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: '#AB47BC',
                }}
              >
                {playerLevel.progress}%
              </Text>
            </View>

            <View
              style={{
                height: 10,
                borderRadius: 10,
                backgroundColor: isDark ? '#383838' : '#E5E5E5',
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  height: '100%',
                  width: `${playerLevel.progress}%`,
                  backgroundColor: '#AB47BC',
                  borderRadius: 10,
                }}
              />
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ color: colors.secondary, fontSize: 14 }}>
                {playerLevel.currentXp} / {playerLevel.requiredXp} XP
              </Text>

              <Text style={{ color: colors.secondary, fontSize: 14 }}>
                {t.level}: {playerLevel.level + 1}
              </Text>
            </View>
          </View>
          {[
            [
              {
                icon:
                  rewards.currentStreak >= 30
                    ? '☀️'
                    : rewards.currentStreak >= 10
                      ? '☄️'
                      : rewards.currentStreak >= 5
                        ? '🔥'
                        : rewards.currentStreak >= 1
                          ? '🕯️'
                          : '❄️',
                label: language === 'uz'
                  ? 'Ketma-ket kunlar'
                  : language === 'ru'
                    ? 'Серия дней'
                    : 'Current streak',
                value: rewards.currentStreak,
                color: '#FF7043',
              },
              {
                icon: '🏆',
                label: language === 'uz'
                  ? 'Eng yaxshi natija'
                  : language === 'ru'
                    ? 'Лучшая серия'
                    : 'Best streak',
                value: rewards.longestStreak,
                color: '#FFC107',
              },
            ],
            [
              {
                icon: '🪙',
                label: language === 'uz'
                  ? 'Tangalar'
                  : language === 'ru'
                    ? 'Монеты'
                    : 'Coins',
                value: rewards.coins,
                color: '#FFC107',
              },
              {
                icon: '⚡',
                label: language === 'uz'
                  ? 'Tajriba (XP)'
                  : language === 'ru'
                    ? 'Опыт (XP)'
                    : 'Experience (XP)',
                value: rewards.xp,
                color: '#AB47BC',
              },
            ],
          ].map((row, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                gap: 12,
              }}
            >
              {row.map((item) => (
                <View
                  key={item.icon}
                  style={{
                    flex: 1,
                    backgroundColor: colors.card,
                    borderRadius: 20,
                    padding: 16,
                    gap: 10,
                  }}
                >
                  <Text style={{ fontSize: 32 }}>
                    {item.icon}
                  </Text>

                  <Text
                    style={{
                      fontSize: 16,
                      color: colors.secondary,
                    }}
                  >
                    {item.label}
                  </Text>

                  <Text
                    style={{
                      fontSize: 32,
                      fontWeight: 'bold',
                      color: item.color,
                    }}
                  >
                    {item.value}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 16,
            marginTop: 12,
            gap: 16,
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
              ? 'Oxirgi 7 kun'
              : language === 'ru'
                ? 'Последние 7 дней'
                : 'Last 7 days'}
          </Text>

          <Svg width="100%" height={230} viewBox="0 0 340 220">
            {[0, 25, 50, 75, 100].map((value) => (
              <Line
                key={value}
                x1={38}
                y1={165 - value * 1.4}
                x2={335}
                y2={165 - value * 1.4}
                stroke={isDark ? '#383838' : '#E5E5E5'}
                strokeDasharray="4 4"
              />
            ))}

            {[0, 25, 50, 75, 100].map((value) => (
              <SvgText
                key={value}
                x={30}
                y={169 - value * 1.4}
                fontSize={11}
                fill={colors.secondary}
                textAnchor="end"
              >
                {value}%
              </SvgText>
            ))}

            {weeklyData.map((item, index) => (
              <Rect
                key={item.date}
                x={45 + index * 42}
                y={165 - Math.max(item.percent * 1.4, 3)}
                width={26}
                height={Math.max(item.percent * 1.4, 3)}
                rx={5}
                fill={
                  !item.hasRecord
                    ? isDark ? '#383838' : '#DDDDDD'
                    : item.percent === 100
                      ? '#4CAF50'
                      : colors.active
                }
              />
            ))}

            {weeklyData.map((item, index) => (
              <SvgText
                key={item.date}
                x={58 + index * 42}
                y={155 - item.percent * 1.4}
                fontSize={11}
                fontWeight="bold"
                fill={colors.text}
                textAnchor="middle"
              >
                {item.hasRecord ? `${item.percent}%` : '–'}
              </SvgText>
            ))}

            {weeklyData.map((item, index) => (
              <SvgText
                key={item.date}
                x={58 + index * 42}
                y={188}
                fontSize={13}
                fill={colors.secondary}
                textAnchor="middle"
              >
                {item.day}
              </SvgText>
            ))}
            {weeklyData.map((item, index) => (
              <SvgText
                key={`weekday-${item.date}`}
                x={58 + index * 42}
                y={208}
                fontSize={13}
                fontWeight="bold"
                fill={
                  item.date === today
                    ? colors.active
                    : colors.secondary
                }
                textAnchor="middle"
              >
                {(
                  language === 'uz'
                    ? ['Ya', 'D', 'S', 'Ch', 'P', 'J', 'Sh']
                    : language === 'ru'
                      ? ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
                      : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
                )[item.weekday]}
              </SvgText>
            ))}
          </Svg>

          <View
            style={{
              height: 1,
              backgroundColor: isDark ? '#383838' : '#E5E5E5',
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text
              style={{
                fontSize: 16,
                color: colors.secondary,
              }}
            >
              {language === 'uz'
                ? 'O‘rtacha natija'
                : language === 'ru'
                  ? 'Средний результат'
                  : 'Average progress'}
            </Text>

            <Text
              style={{
                fontSize: 28,
                fontWeight: 'bold',
                color: colors.active,
              }}
            >
              {weeklyAverage}%
            </Text>
          </View>
        </View>
        <View style={{ marginTop: 16, gap: 12 }}>
          <Text
            style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: colors.text,
            }}
          >
            {language === 'uz'
              ? 'Kunlik tarix'
              : language === 'ru'
                ? 'История по дням'
                : 'Daily history'}
          </Text>

          {historyData.length === 0 && (
            <Text
              style={{
                fontSize: 16,
                color: colors.secondary,
              }}
            >
              {language === 'uz'
                ? 'Hozircha tarix mavjud emas'
                : language === 'ru'
                  ? 'История пока пуста'
                  : 'No history yet'}
            </Text>
          )}

          {historyData.map((item) => (
            <View
              key={item.date}
              style={{
                backgroundColor: colors.card,
                borderRadius: 16,
                padding: 16,
                gap: 12,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <Text style={{ fontSize: 28 }}>
                  {item.percent === 100 ? '🏆' : '📅'}
                </Text>

                <View style={{ flex: 1, gap: 6 }}>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: 'bold',
                      color: colors.text,
                    }}
                  >
                    {item.date.split('-').reverse().join('.')}
                  </Text>

                  <Text
                    style={{
                      fontSize: 16,
                      color: colors.secondary,
                    }}
                  >
                    {item.completed}/{item.total} {t.completed}
                  </Text>
                </View>

                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: 'bold',
                    color: item.percent === 100
                      ? '#4CAF50'
                      : colors.active,
                  }}
                >
                  {item.percent}%
                </Text>
              </View>

              <View
                style={{
                  height: 6,
                  borderRadius: 10,
                  backgroundColor: isDark
                    ? '#383838'
                    : '#E5E5E5',
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    height: '100%',
                    width: `${item.percent}%`,
                    borderRadius: 10,
                    backgroundColor: item.percent === 100
                      ? '#4CAF50'
                      : colors.active,
                  }}
                />
              </View>
            </View>
          ))}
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
    paddingBottom: 30,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
});