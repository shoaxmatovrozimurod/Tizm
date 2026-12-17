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
    repeatDaily: boolean,
    scheduledDate?: string
) {
    const granted = await requestNotificationPermission();

    if (!granted) return false;

    const [hours, minutes] = time.split(':').map(Number);

    const date = scheduledDate
        ? new Date(`${scheduledDate}T00:00:00`)
        : new Date();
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
export async function scheduleClassNotifications(
    scheduleId: string,
    title: string,
    day: number,
    time: string,
    weekType: 'all' | 'odd' | 'even',
    reference: WeekReference | null
) {
    await cancelScheduleNotifications(scheduleId);

    const granted = await requestNotificationPermission();

    if (!granted) return false;

    if (weekType !== 'all' && !reference) {
        return false;
    }

    const [hours, minutes] = time.split(':').map(Number);

    if (weekType === 'all') {
        await Notifications.scheduleNotificationAsync({
            identifier: `schedule-${scheduleId}-weekly`,
            content: {
                title: 'Hozirkku.',
                body: title,
                sound: 'default',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
                weekday: ((day + 1) % 7) + 1,
                hour: hours,
                minute: minutes,
                channelId: 'tasks',
            },
        });

        return true;
    }

    const now = new Date();

    for (let i = 0; i < 28; i++) {
        const date = new Date(now);

        date.setDate(date.getDate() + i);
        date.setHours(hours, minutes, 0, 0);

        if (date <= now) continue;

        if ((date.getDay() + 6) % 7 !== day) continue;

        if (reference &&
            getAcademicWeek(reference, date) !== weekType
        ) continue;

        await Notifications.scheduleNotificationAsync({
            identifier: `schedule-${scheduleId}-${date.getTime()}`,
            content: {
                title: 'Hozirkku.',
                body: title,
                sound: 'default',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date,
                channelId: 'tasks',
            },
        });
    }

    return true;
}