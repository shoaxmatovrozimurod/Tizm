import React from 'react';
import { Platform, Appearance } from 'react-native';
import type { Task } from '../context/TasksContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export async function updateWidget(
    tasks: Task[],
    completedTaskIds: string[]
) {
    if (Platform.OS !== 'android') return;

    try {
        const { requestWidgetUpdate } = await import(
            'react-native-android-widget'
        );

        const { TodayTasksWidget } = await import(
            './TodayTasksWidget'
        );

        const pendingTasks = tasks
            .filter((task) => !completedTaskIds.includes(task.id))
            .sort((a, b) => a.time.localeCompare(b.time));
        const savedLanguage = await AsyncStorage.getItem('language');

        const language =
            savedLanguage === 'ru' || savedLanguage === 'en'
                ? savedLanguage
                : 'uz';
        const savedTheme = await AsyncStorage.getItem('theme');

        const isDark =
            savedTheme === 'dark' ||
            (savedTheme !== 'light' &&
                Appearance.getColorScheme() === 'dark');

        const now = new Date();

        const currentTime =
            String(now.getHours()).padStart(2, '0') +
            ':' +
            String(now.getMinutes()).padStart(2, '0');

        const currentTask = [...tasks]
            .sort((a, b) => b.time.localeCompare(a.time))
            .find((task) => task.time <= currentTime);

        const widgetTasks = pendingTasks.map((task) => ({
            title: task.title,
            time: task.time,
            isCurrent: task.id === currentTask?.id,
        }));

        // widgetTasks.sort(
        //     (a, b) => Number(b.isCurrent) - Number(a.isCurrent)
        // );

        await requestWidgetUpdate({
            widgetName: 'TodayTasks',
            renderWidget: (widgetInfo) => (
                <TodayTasksWidget
                    tasks={widgetTasks}
                    completed={tasks.length - pendingTasks.length}
                    total={tasks.length}
                    language={language}
                    isDark={isDark}
                    widgetWidth={widgetInfo.width}
                />
            ),
        });
    } catch (error) {
        console.warn('Widget update:', error);
    }
}