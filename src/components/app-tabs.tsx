import { NativeTabs } from 'expo-router/native-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { useSettings } from '@/context/SettingsContext';

export default function AppTabs() {
  const { isDark, t } = useSettings();

  const colors = {
    background: isDark ? '#121212' : '#FFFFFF',
    text: isDark ? '#AAAAAA' : '#555555',
    active: isDark ? '#FFC107' : '#946200',
    indicator: isDark ? '#292929' : '#FFF1C2',
  };

  return (
    <NativeTabs
      labelVisibilityMode="labeled"
      backgroundColor={colors.background}
      indicatorColor={colors.indicator}
      tintColor={colors.active}
      labelStyle={{
        default: {
          color: colors.text,
          fontSize: 13,
        },
        selected: {
          color: colors.active,
          fontSize: 13,
          fontWeight: '600',
        },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>
          {t.today}
        </NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={MaterialIcons}
              name="home"
            />
          }
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="schedule">
        <NativeTabs.Trigger.Label>
          {t.schedule}
        </NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={MaterialIcons}
              name="calendar-today"
            />
          }
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="world">
        <NativeTabs.Trigger.Label>
          {t.myWorld}
        </NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={MaterialIcons}
              name="public"
            />
          }
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="statistics">
        <NativeTabs.Trigger.Label>
          {t.statistics}
        </NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={MaterialIcons}
              name="bar-chart"
            />
          }
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>
          {t.settings}
        </NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={MaterialIcons}
              name="settings"
            />
          }
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}