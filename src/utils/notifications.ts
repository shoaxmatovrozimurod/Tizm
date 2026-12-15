import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
    getAcademicWeek,
    type WeekReference,
} from './academicWeek';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export async function requestNotificationPermission() {
    await setupNotificationChannel();

    const { status } =
        await Notifications.getPermissionsAsync();

    if (status === 'granted') {
        return true;
    }

    const { status: newStatus } =
        await Notifications.requestPermissionsAsync();

    return newStatus === 'granted';
}

export async function setupNotificationChannel() {
    if (Platform.OS !== 'android') return;

    await Notifications.setNotificationChannelAsync(
        'tasks',
        {
            name: 'Hozirkku',
            importance: Notifications.AndroidImportance.HIGH,
        }
    );
}

export async function sendTestNotification() {
    const granted = await requestNotificationPermission();

    if (!granted) return false;

    await Notifications.scheduleNotificationAsync({
        content: {
            title: 'Hozirkku',
            body: 'Bildirishnomalar ishlayapti!',
            sound: 'default',
        },
        trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 5,
            channelId: 'tasks',
        },
    });

    return true;
}
export async function scheduleTaskNotification(
    taskId: string,
    title: string,
    time: string,
    repeatDaily: boolean
) {
    const granted = await requestNotificationPermission();

    if (!granted) return false;

    const [hours, minutes] = time.split(':').map(Number);

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    await cancelTaskNotification(taskId);

    if (!repeatDaily && date <= new Date()) {
        return false;
    }

    await Notifications.scheduleNotificationAsync({
        identifier: `task-${taskId}`,
        content: {
            title: 'Hozirkku.',
            body: title,
            sound: 'default',
        },
        trigger: repeatDaily
            ? {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour: hours,
                minute: minutes,
                channelId: 'tasks',
            }
            : {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: date,
                channelId: 'tasks',
            },
    });

    return true;
}

export async function cancelTaskNotification(taskId: string) {
    await Notifications.cancelScheduledNotificationAsync(
        `task-${taskId}`
    );
}
export async function cancelScheduleNotifications(
    scheduleId: string
) {
    const notifications =
        await Notifications.getAllScheduledNotificationsAsync();

    const prefix = `schedule-${scheduleId}-`;

    for (const notification of notifications) {
        if (notification.identifier.startsWith(prefix)) {
            await Notifications.cancelScheduledNotificationAsync(
                notification.identifier
            );
        }
    }
}