import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import type { Task, DailyRecord } from '../context/TasksContext';
import type { ScheduleItem } from '../context/ScheduleContext';
import { Appearance } from 'react-native';
import {
    getAcademicWeek,
    type WeekReference,
} from '../utils/academicWeek';
import { TodayTasksWidget } from './TodayTasksWidget';

export async function widgetTaskHandler(
    props: WidgetTaskHandlerProps
) {
    if (props.widgetInfo.widgetName !== 'TodayTasks') return;
    if (props.widgetAction === 'WIDGET_DELETED') return;

    try {
        const saved = Object.fromEntries(
            await AsyncStorage.multiGet([
                'hozirkku-tasks',
                'hozirkku-records',
                'hozirkku-schedule',
                'academic-week-reference',
                'language',
                'theme',
            ])
        );

        const tasks: Task[] = JSON.parse(
            saved['hozirkku-tasks'] ?? '[]'
        );

        const records: DailyRecord[] = JSON.parse(
            saved['hozirkku-records'] ?? '[]'
        );

        const schedule: ScheduleItem[] = JSON.parse(
            saved['hozirkku-schedule'] ?? '[]'
        );

        const reference: WeekReference | null = JSON.parse(
            saved['academic-week-reference'] ?? 'null'
        );
        const savedLanguage = saved['language'];

        const language =
            savedLanguage === 'ru' || savedLanguage === 'en'
                ? savedLanguage
                : 'uz';
        const savedTheme = saved['theme'];

        const isDark =
            savedTheme === 'dark' ||
            (savedTheme !== 'light' &&
                Appearance.getColorScheme() === 'dark');
        const now = new Date();

        const localDate = (date: Date) =>
            `${date.getFullYear()}-${String(
                date.getMonth() + 1
            ).padStart(2, '0')}-${String(
                date.getDate()
            ).padStart(2, '0')}`;

        const today = localDate(now);
        const weekday = (now.getDay() + 6) % 7;

        const week = reference
            ? getAcademicWeek(reference, now)
            : null;

        const todayTasks = [
            ...tasks.filter((task) => {
                const date =
                    task.scheduledDate ??
                    localDate(new Date(task.createdAt));

                return task.repeatDaily
                    ? date <= today
                    : date === today;
            }),

            ...schedule
                .filter(
                    (item) =>
                        item.day === weekday &&
                        (item.weekType === 'all' ||
                            item.weekType === week)
                )
                .map((item) => ({
                    id: `schedule:${item.id}`,
                    title: item.title,
                    time: item.startTime,
                })),
        ].sort((a, b) => a.time.localeCompare(b.time));

        const completedIds =
            records.find((record) => record.date === today)
                ?.completedTaskIds ?? [];

        const currentTime =
            String(now.getHours()).padStart(2, '0') +
            ':' +
            String(now.getMinutes()).padStart(2, '0');

        const currentTask = [...todayTasks]
            .reverse()
            .find((task) => task.time <= currentTime);

        const pending = todayTasks
            .filter((task) => !completedIds.includes(task.id))
            .map((task) => ({
                title: task.title,
                time: task.time,
                isCurrent: task.id === currentTask?.id,
            }))
            .sort(
                (a, b) =>
                    Number(b.isCurrent) - Number(a.isCurrent)
            );

        props.renderWidget(
            <TodayTasksWidget
                tasks={pending}
                completed={todayTasks.length - pending.length}
                total={todayTasks.length}
                language={language}
                isDark={isDark}
                widgetWidth={props.widgetInfo.width}
            />
        );
    } catch (error) {
        console.warn('Widget handler:', error);

        props.renderWidget(
            <TodayTasksWidget
                tasks={[]}
                completed={0}
                total={0}
                language="uz"
                isDark={true}
                widgetWidth={props.widgetInfo.width}
            />
        );
    }
}