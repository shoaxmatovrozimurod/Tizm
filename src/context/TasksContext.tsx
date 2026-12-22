import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { AppState } from 'react-native';
import { getAcademicWeek } from '../utils/academicWeek';
import { getUnlockedAchievements } from '../utils/achievements';
import {
    cancelTaskNotification,
    scheduleTaskNotification,
} from '../utils/notifications';
import { calculateTaskRewards } from '../utils/rewards';
import { calculateStreak } from '../utils/streak';
import { useSchedule } from './ScheduleContext';
import { useSettings } from './SettingsContext';
import { updateWidget } from '../widgets/updateWidget';

export type TaskCategory =
    | 'education'
    | 'technology'
    | 'health'
    | 'work'
    | 'creativity'
    | 'spirituality'
    | 'personal'
    | 'other';

export type Task = {
    id: string;
    title: string;
    time: string;
    scheduledDate?: string;
    category?: TaskCategory;
    repeatDaily: boolean;
    notificationEnabled: boolean;
    createdAt: string;
    source?: 'task' | 'schedule';
    scheduleItemId?: string;
    endTime?: string;
};

export type CompletedTaskSnapshot = {
    taskId: string;
    title: string;
    category: TaskCategory;
    completedAt: string;
};

export type DailyRecord = {
    date: string;
    taskIds: string[];
    completedTaskIds: string[];
    completedTasks?: CompletedTaskSnapshot[];
};
export type Achievement = {
    id: string;
    unlockedAt: string;
};

export type Rewards = {
    coins: number;
    xp: number;
    currentStreak: number;
    longestStreak: number;
    lastSuccessfulDate: string | null;
    achievements: Achievement[];
    streakShields: number;
};
type TasksContextType = {
    tasks: Task[];
    today: string;
    todayTasks: Task[];
    upcomingTasks: Task[];
    completedTaskIds: string[];
    toggleTask: (taskId: string) => void;
    deleteTask: (taskId: string) => void;
    updateTask: (
        taskId: string,
        title: string,
        time: string,
        repeatDaily: boolean,
        notificationEnabled: boolean,
        category?: TaskCategory,
        scheduledDate?: string
    ) => void;
    records: DailyRecord[];
    rewards: Rewards;
    worldProgress: Record<TaskCategory, number>;
    ready: boolean;
    addTask: (
        title: string,
        time: string,
        repeatDaily: boolean,
        notificationEnabled: boolean,
        category?: TaskCategory,
        scheduledDate?: string
    ) => void;
};

const TasksContext = createContext<TasksContextType | null>(
    null
);
export function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}
function getDatesBetween(
    startDate: string,
    endDate: string
): string[] {
    const dates: string[] = [];

    const current = new Date(`${startDate}T12:00:00`);

    current.setDate(current.getDate() + 1);

    while (getLocalDate(current) < endDate) {
        dates.push(getLocalDate(current));

        current.setDate(current.getDate() + 1);
    }

    return dates;
}
const initialRewards: Rewards = {
    coins: 0,
    xp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastSuccessfulDate: null,
    achievements: [],
    streakShields: 0,
};
export function TasksProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [records, setRecords] = useState<DailyRecord[]>([]);
    const [rewards, setRewards] = useState<Rewards>(initialRewards);
    const [ready, setReady] = useState(false);
    const lastNotificationRefresh = useRef<string | null>(null);
    const [today, setToday] = useState(getLocalDate());
    const {
        scheduleItems,
        ready: scheduleReady,
    } = useSchedule();

    const {
        weekReference,
        ready: settingsReady,
    } = useSettings();

    useEffect(() => {
        function checkDate() {
            setToday(getLocalDate());
        }

        const interval = setInterval(checkDate, 1000);

        const subscription = AppState.addEventListener(
            'change',
            (state) => {
                if (state === 'active') {
                    checkDate();
                }
            }
        );

        return () => {
            clearInterval(interval);
            subscription.remove();
        };
    }, []);
    useEffect(() => {
        if (!ready) return;

        async function refreshNotifications() {
            const currentDate = getLocalDate();

            if (lastNotificationRefresh.current === currentDate) {
                return;
            }

            lastNotificationRefresh.current = currentDate;

            try {
                for (const task of tasks) {
                    if (
                        task.repeatDaily &&
                        task.notificationEnabled &&
                        task.scheduledDate
                    ) {
                        await scheduleTaskNotification(
                            task.id,
                            task.title,
                            task.time,
                            task.repeatDaily,
                            task.scheduledDate
                        );
                    }
                }
            } catch (error) {
                lastNotificationRefresh.current = null;
                console.error(error);
            }
        }

        refreshNotifications();

        const subscription = AppState.addEventListener(
            'change',
            (state) => {
                if (state === 'active') {
                    refreshNotifications();
                }
            }
        );

        return () => subscription.remove();
    }, [ready, tasks, today]);

    const todayDate = new Date(`${today}T12:00:00`);

    const todayWeekDay = (todayDate.getDay() + 6) % 7;

    const currentAcademicWeek = weekReference
        ? getAcademicWeek(weekReference, todayDate)
        : null;

    const todayScheduleTasks: Task[] = scheduleItems
        .filter((item) => {
            return (
                item.day === todayWeekDay &&
                (
                    item.weekType === 'all' ||
                    item.weekType === currentAcademicWeek
                )
            );
        })
        .map((item) => ({
            id: `schedule:${item.id}`,
            title: item.title,
            time: item.startTime,
            endTime: item.endTime,
            category: item.category,
            repeatDaily: false,
            notificationEnabled: item.notificationEnabled,
            createdAt: todayDate.toISOString(),
            source: 'schedule',
            scheduleItemId: item.id,
        }));

    const todayTasks = [
        ...tasks.filter((task) => {
            const taskDate =
                task.scheduledDate ??
                getLocalDate(new Date(task.createdAt));

            return task.repeatDaily
                ? taskDate <= today
                : taskDate === today;
        }),
        ...todayScheduleTasks,
    ].sort((a, b) => a.time.localeCompare(b.time));
    const upcomingTasks = tasks
        .filter((task) => {
            const taskDate =
                task.scheduledDate ??
                getLocalDate(new Date(task.createdAt));

            return taskDate > today;
        })
        .sort((a, b) => {
            const dateA =
                a.scheduledDate ??
                getLocalDate(new Date(a.createdAt));

            const dateB =
                b.scheduledDate ??
                getLocalDate(new Date(b.createdAt));

            return dateA.localeCompare(dateB) ||
                a.time.localeCompare(b.time);
        });
    const todayRecord = records.find(
        (record) => record.date === today
    );

    const completedTaskIds =
        todayRecord?.completedTaskIds ?? [];
    useEffect(() => {
        if (!ready || !scheduleReady || !settingsReady) return;

        void updateWidget(todayTasks, completedTaskIds);

    }, [
        tasks,
        records,
        today,
        scheduleItems,
        weekReference,
        ready,
        scheduleReady,
        settingsReady,
    ]);
    useEffect(() => {
        if (!ready || !scheduleReady || !settingsReady) return;

        const taskIds = todayTasks.map((task) => task.id);

        setRecords((previous) => {
            const existing = previous.find(
                (record) => record.date === today
            );

            const updatedTaskIds = taskIds;
            const updatedCompletedIds =
                (existing?.completedTaskIds ?? []).filter(
                    (id) => updatedTaskIds.includes(id)
                );

            if (
                existing &&
                existing.taskIds.length === updatedTaskIds.length &&
                existing.taskIds.every(
                    (id) => updatedTaskIds.includes(id)
                ) &&
                existing.completedTaskIds.length === updatedCompletedIds.length
            ) {
                return previous;
            }

            const updatedRecord: DailyRecord = {
                date: today,
                taskIds: updatedTaskIds,
                completedTaskIds: updatedCompletedIds,
                completedTasks: existing?.completedTasks ?? [],
            };

            return [
                ...previous.filter(
                    (record) => record.date !== today
                ),
                updatedRecord,
            ];
        });
    }, [
        tasks,
        today,
        ready,
        scheduleItems,
        scheduleReady,
        settingsReady,
        weekReference,
    ]);
    useEffect(() => {
        if (!ready) return;

        setRecords((previous) => {
            const pastRecords = previous
                .filter((record) => record.date < today)
                .sort((a, b) => b.date.localeCompare(a.date));

            if (pastRecords.length === 0) return previous;

            const lastDate = pastRecords[0].date;

            const missingDates = getDatesBetween(
                lastDate,
                today
            );

            if (missingDates.length === 0) return previous;

            const newRecords: DailyRecord[] = missingDates
                .filter((date) =>
                    !previous.some((record) => record.date === date)
                )
                .map((date) => ({
                    date,
                    taskIds: tasks
                        .filter((task) => {
                            const taskDate =
                                task.scheduledDate ??
                                getLocalDate(new Date(task.createdAt));

                            return task.repeatDaily
                                ? taskDate <= date
                                : taskDate === date;
                        })
                        .map((task) => task.id),
                    completedTaskIds: [],
                }));

            if (newRecords.length === 0) return previous;

            return [...previous, ...newRecords];
        });
    }, [ready, today, tasks]);

    useEffect(() => {
        async function loadData() {
            try {
                const savedTasks = await AsyncStorage.getItem(
                    'hozirkku-tasks'
                );

                const savedRecords = await AsyncStorage.getItem(
                    'hozirkku-records'
                );

                const savedRewards = await AsyncStorage.getItem(
                    'hozirkku-rewards'
                );

                if (savedTasks) {
                    setTasks(JSON.parse(savedTasks));
                }

                if (savedRecords) {
                    setRecords(JSON.parse(savedRecords));
                }

                if (savedRewards) {
                    setRewards(JSON.parse(savedRewards));
                }
            } catch (error) {
                console.error(error);
            } finally {
                setReady(true);
            }
        }

        loadData();
    }, []);

    useEffect(() => {
        if (!ready) return;

        async function saveData() {
            try {
                await AsyncStorage.multiSet([
                    ['hozirkku-tasks', JSON.stringify(tasks)],
                    ['hozirkku-records', JSON.stringify(records)],
                    ['hozirkku-rewards', JSON.stringify(rewards)],
                ]);
            } catch (error) {
                console.error(error);
            }
        }

        saveData();
    }, [tasks, records, rewards, ready]);
    useEffect(() => {
        if (!ready || !scheduleReady || !settingsReady) return;

        const streakData = calculateStreak(records, today);

        setRewards((previous) => {
            if (
                previous.currentStreak === streakData.currentStreak &&
                previous.longestStreak === streakData.longestStreak &&
                previous.lastSuccessfulDate === streakData.lastSuccessfulDate
            ) {
                return previous;
            }

            return {
                ...previous,
                ...streakData,
            };
        });
    }, [
        records,
        today,
        ready,
        scheduleReady,
        settingsReady,
    ]);
    useEffect(() => {
        if (!ready || !scheduleReady || !settingsReady) return;

        const taskRewards = calculateTaskRewards(records, today);

        setRewards((previous) => {
            if (
                previous.coins === taskRewards.coins &&
                previous.xp === taskRewards.xp
            ) {
                return previous;
            }

            return {
                ...previous,
                coins: taskRewards.coins,
                xp: taskRewards.xp,
            };
        });
    }, [
        records,
        today,
        ready,
        scheduleReady,
        settingsReady,
    ]);
    useEffect(() => {
        if (!ready || !scheduleReady || !settingsReady) return;

        const unlocked = getUnlockedAchievements(
            records,
            rewards,
            today
        );

        setRewards((previous) => {
            const newAchievements = unlocked.filter(
                (achievement) =>
                    !previous.achievements.some(
                        (item) => item.id === achievement.id
                    )
            );

            if (newAchievements.length === 0) {
                return previous;
            }

            return {
                ...previous,
                achievements: [
                    ...previous.achievements,
                    ...newAchievements.map((achievement) => ({
                        id: achievement.id,
                        unlockedAt: new Date().toISOString(),
                    })),
                ],
            };
        });
    }, [
        records,
        rewards,
        today,
        ready,
        scheduleReady,
        settingsReady,
    ]);
    const worldProgress: Record<TaskCategory, number> = {
        education: 0,
        technology: 0,
        health: 0,
        work: 0,
        creativity: 0,
        spirituality: 0,
        personal: 0,
        other: 0,
    };

    records.forEach((record) => {
        const countedTaskIds = new Set<string>();

        (record.completedTasks ?? []).forEach((task) => {
            if (countedTaskIds.has(task.taskId)) return;

            countedTaskIds.add(task.taskId);

            worldProgress[task.category] += 1;
        });
    });
    function addTask(
        title: string,
        time: string,
        repeatDaily: boolean,
        notificationEnabled: boolean,
        category: TaskCategory = 'other',
        scheduledDate?: string
    ) {
        if (!ready || !title.trim()) return;

        const newTask: Task = {
            id: Date.now().toString() + Math.random().toString(36).slice(2),
            title: title.trim(),
            time,
            scheduledDate: scheduledDate ?? getLocalDate(),
            category,
            repeatDaily,
            notificationEnabled,
            createdAt: new Date().toISOString(),
        };

        setTasks((previous) => [...previous, newTask]);
        if (newTask.notificationEnabled) {
            scheduleTaskNotification(
                newTask.id,
                newTask.title,
                newTask.time,
                newTask.repeatDaily,
                newTask.scheduledDate
            ).catch(console.error);
        }
    }

    function toggleTask(taskId: string) {
        if (!ready || !scheduleReady || !settingsReady) return;

        const task = todayTasks.find(
            (item) => item.id === taskId
        );

        if (!task) return;

        const taskIds = todayTasks.map(
            (item) => item.id
        );

        const completedAt = new Date().toISOString();

        setRecords((previous) => {
            const existing = previous.find(
                (record) => record.date === today
            );

            const completed = (
                existing?.completedTaskIds ?? []
            ).filter((id) => taskIds.includes(id));

            const isCompleted = completed.includes(taskId);

            const updatedCompleted = isCompleted
                ? completed.filter((id) => id !== taskId)
                : [...completed, taskId];

            const snapshots = (
                existing?.completedTasks ?? []
            ).filter((item) => item.taskId !== taskId);

            const updatedSnapshots = isCompleted
                ? snapshots
                : [
                    ...snapshots,
                    {
                        taskId: task.id,
                        title: task.title,
                        category: task.category ?? 'other',
                        completedAt,
                    },
                ];

            const updatedRecord: DailyRecord = {
                date: today,
                taskIds,
                completedTaskIds: updatedCompleted,
                completedTasks: updatedSnapshots,
            };

            return [
                ...previous.filter(
                    (record) => record.date !== today
                ),
                updatedRecord,
            ];
        });
    }

    function deleteTask(taskId: string) {
        if (!ready) return;

        cancelTaskNotification(taskId).catch(console.error);

        setTasks((previous) =>
            previous.filter((task) => task.id !== taskId)
        );
    }

    function updateTask(
        taskId: string,
        title: string,
        time: string,
        repeatDaily: boolean,
        notificationEnabled: boolean,
        category?: TaskCategory,
        scheduledDate?: string
    ) {
        if (!ready || !title.trim()) return;
        if (notificationEnabled) {
            scheduleTaskNotification(
                taskId,
                title.trim(),
                time,
                repeatDaily,
                scheduledDate ??
                tasks.find((task) => task.id === taskId)?.scheduledDate
            ).catch(console.error);
        } else {
            cancelTaskNotification(taskId).catch(console.error);
        }

        setTasks((previous) =>
            previous.map((task) =>
                task.id === taskId
                    ? {
                        ...task,
                        title: title.trim(),
                        time,
                        scheduledDate: scheduledDate ?? task.scheduledDate,
                        category: category ?? task.category ?? 'other',
                        repeatDaily,
                        notificationEnabled,
                    }
                    : task
            )
        );
    }

    return (
        <TasksContext.Provider
            value={{
                tasks,
                today,
                todayTasks,
                upcomingTasks,
                completedTaskIds,
                records,
                rewards,
                worldProgress,
                ready,
                addTask,
                toggleTask,
                deleteTask,
                updateTask,
            }}
        >
            {children}
        </TasksContext.Provider>
    );
}

export function useTasks() {
    const context = useContext(TasksContext);

    if (!context) {
        throw new Error('TasksProvider topilmadi');
    }

    return context;
}