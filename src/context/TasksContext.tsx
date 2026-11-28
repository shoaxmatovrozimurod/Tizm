import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

export type Task = {
    id: string;
    title: string;
    time: string;
    repeatDaily: boolean;
    notificationEnabled: boolean;
    createdAt: string;
};

export type DailyRecord = {
    date: string;
    taskIds: string[];
    completedTaskIds: string[];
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
    completedTaskIds: string[];
    toggleTask: (taskId: string) => void;
    deleteTask: (taskId: string) => void;
    updateTask: (
        taskId: string,
        title: string,
        time: string,
        repeatDaily: boolean,
        notificationEnabled: boolean
    ) => void;
    records: DailyRecord[];
    rewards: Rewards;
    ready: boolean;
    addTask: (
        title: string,
        time: string,
        repeatDaily: boolean,
        notificationEnabled: boolean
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
    const today = getLocalDate();

    const todayTasks = tasks
        .filter((task) => {
            return (
                task.repeatDaily ||
                getLocalDate(new Date(task.createdAt)) === today
            );
        })
        .sort((a, b) => a.time.localeCompare(b.time));
    const todayRecord = records.find(
        (record) => record.date === today
    );

    const completedTaskIds =
        todayRecord?.completedTaskIds ?? [];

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
    function addTask(
        title: string,
        time: string,
        repeatDaily: boolean,
        notificationEnabled: boolean
    ) {
        if (!ready || !title.trim()) return;

        const newTask: Task = {
            id: Date.now().toString() + Math.random().toString(36).slice(2),
            title: title.trim(),
            time,
            repeatDaily,
            notificationEnabled,
            createdAt: new Date().toISOString(),
        };

        setTasks((previous) => [...previous, newTask]);
    }

    function toggleTask(taskId: string) {
        if (!ready) return;

        const taskIds = todayTasks.map((task) => task.id);

        if (!taskIds.includes(taskId)) return;

        setRecords((previous) => {
            const existing = previous.find(
                (record) => record.date === today
            );

            const completed = existing?.completedTaskIds ?? [];

            const updatedCompleted = completed.includes(taskId)
                ? completed.filter((id) => id !== taskId)
                : [...completed, taskId];

            const updatedRecord: DailyRecord = {
                date: today,
                taskIds: [
                    ...new Set([
                        ...(existing?.taskIds ?? []),
                        ...taskIds,
                    ]),
                ],
                completedTaskIds: updatedCompleted,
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

        setTasks((previous) =>
            previous.filter((task) => task.id !== taskId)
        );
    }

    function updateTask(
        taskId: string,
        title: string,
        time: string,
        repeatDaily: boolean,
        notificationEnabled: boolean
    ) {
        if (!ready || !title.trim()) return;

        setTasks((previous) =>
            previous.map((task) =>
                task.id === taskId
                    ? {
                        ...task,
                        title: title.trim(),
                        time,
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
                completedTaskIds,
                records,
                rewards,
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