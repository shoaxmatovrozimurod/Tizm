import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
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
            vibrationPattern: [0, 250, 250, 250],
            sound: 'default',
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