import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
export async function requestNotificationPermission() {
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