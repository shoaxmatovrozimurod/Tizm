import React from 'react';
import uz from '../locales/uz.json';
import ru from '../locales/ru.json';
import en from '../locales/en.json';

const translations = { uz, ru, en };
import {
    FlexWidget,
    TextWidget,
} from 'react-native-android-widget';

type WidgetTask = {
    title: string;
    time: string;
    isCurrent?: boolean;
};

type Props = {
    tasks: WidgetTask[];
    completed: number;
    total: number;
    language?: 'uz' | 'ru' | 'en';
    isDark?: boolean;
    widgetWidth?: number;
};

export function TodayTasksWidget({
    tasks,
    completed,
    total,
    language = 'uz',
    isDark = true,
    widgetWidth = 250,

}: Props) {
    const t = translations[language];

    const colors = {
        background: isDark ? '#181818' : '#FFFFFF',
        text: isDark ? '#FFFFFF' : '#181818',
        secondary: isDark ? '#CCCCCC' : '#555555',
        muted: isDark ? '#AAAAAA' : '#666666',
        progressTrack: isDark ? '#383838' : '#E5E5E5',
        currentBackground: isDark ? '#332C16' : '#FFF4CC',
        accent: isDark ? '#FACC15' : '#926800',
        success: isDark ? '#4CAF50' : '#287D32',
    } as const;
    const progress =
        total > 0
            ? Math.min(100, Math.round((completed / total) * 100))
            : 0;

    const progressColor =
        progress === 100 ? '#4CAF50' : '#FACC15';

    return (
        <FlexWidget
            style={{
                width: 'match_parent',
                height: 'match_parent',
                backgroundColor: colors.background,
                borderRadius: 16,
                padding: 10,
                flexDirection: 'column',
            }}
            clickAction="OPEN_APP"
        >
            <FlexWidget
                style={{
                    width: 'match_parent',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <TextWidget
                    text="Hozirkku."
                    style={{
                        fontSize: 15,
                        color: colors.accent,
                        fontWeight: 'bold',
                    }}
                />

                <TextWidget
                    text={`${completed}/${total} · ${progress}%`}
                    style={{
                        fontSize: 12,
                        color: colors.secondary,
                    }}
                />
            </FlexWidget>

            <FlexWidget
                style={{
                    width: 'match_parent',
                    height: 4,
                    backgroundColor: colors.progressTrack,
                    borderRadius: 2,
                    marginTop: 4,
                    marginBottom: 4,
                    flexDirection: 'row',
                }}
            >
                {progress > 0 && (
                    <FlexWidget
                        style={{
                            width: Math.round(
                                Math.max(0, widgetWidth - 20) * progress / 100
                            ),
                            height: 4,
                            backgroundColor: progressColor,
                            borderRadius: 2,
                        }}
                    />
                )}
            </FlexWidget>

            {tasks.slice(0, 3).map((task, index) => (
                <FlexWidget
                    key={index}
                    style={{
                        width: 'match_parent',
                        flexDirection: 'row',
                        alignItems: 'center',
                        padding: 3,
                        borderRadius: 4,
                        backgroundColor: task.isCurrent
                            ? colors.currentBackground
                            : colors.background,
                    }}
                >
                    <TextWidget
                        text={task.time}
                        style={{
                            fontSize: 12,
                            color: task.isCurrent
                                ? colors.accent
                                : colors.muted,
                            marginRight: 8,
                        }}
                    />

                    <TextWidget
                        text={task.title}
                        maxLines={1}
                        style={{
                            fontSize: 13,
                            color: task.isCurrent
                                ? colors.accent
                                : colors.text,
                        }}
                    />
                </FlexWidget>
            ))}

            {tasks.length > 3 && (
                <TextWidget
                    text={t.widgetMoreTasks.replace(
                        '{count}',
                        String(tasks.length - 3)
                    )}
                    style={{
                        fontSize: 10,
                        color: colors.muted,
                    }}
                />
            )}

            {tasks.length === 0 && (
                <TextWidget
                    text={
                        total > 0
                            ? t.widgetAllCompleted
                            : t.widgetNoTasks
                    }
                    style={{
                        fontSize: 13,
                        color: colors.success,
                        marginTop: 6,
                    }}
                />
            )}
        </FlexWidget>
    );
}