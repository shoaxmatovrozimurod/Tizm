import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';
import { useSettings } from './SettingsContext';
import type { TaskCategory } from './TasksContext';

import {
    cancelScheduleNotifications,
    scheduleClassNotifications,
} from '../utils/notifications';

export type WeekType = 'all' | 'odd' | 'even';

export type ScheduleItem = {
    id: string;
    title: string;
    day: number;
    startTime: string;
    endTime: string;
    weekType: WeekType;
    category: TaskCategory;
    notificationEnabled: boolean;
};
type ScheduleContextType = {
    scheduleItems: ScheduleItem[];
    ready: boolean;

    addScheduleItem: (
        item: Omit<ScheduleItem, 'id'>
    ) => void;

    updateScheduleItem: (
        id: string,
        item: Omit<ScheduleItem, 'id'>
    ) => void;

    deleteScheduleItem: (id: string) => void;
};
const ScheduleContext =
    createContext<ScheduleContextType | null>(null);

export function ScheduleProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [scheduleItems, setScheduleItems] =
        useState<ScheduleItem[]>([]);

    const [ready, setReady] = useState(false);
    const {
        weekReference,
        ready: settingsReady,
    } = useSettings();

    useEffect(() => {
        async function loadSchedule() {
            try {
                const saved = await AsyncStorage.getItem(
                    'hozirkku-schedule'
                );

                if (saved) {
                    setScheduleItems(JSON.parse(saved));
                }
            } catch (error) {
                console.error(error);
            } finally {
                setReady(true);
            }
        }

        loadSchedule();
    }, []);

    useEffect(() => {
        if (!ready) return;

        AsyncStorage.setItem(
            'hozirkku-schedule',
            JSON.stringify(scheduleItems)
        ).catch(console.error);
    }, [scheduleItems, ready]);
    useEffect(() => {
        if (!ready || !settingsReady) return;

        async function refreshNotifications() {
            for (const item of scheduleItems) {
                if (!item.notificationEnabled) continue;

                await scheduleClassNotifications(
                    item.id,
                    item.title,
                    item.day,
                    item.startTime,
                    item.weekType,
                    weekReference
                );
            }
        }

        refreshNotifications().catch(console.error);

        const subscription = AppState.addEventListener(
            'change',
            (state) => {
                if (state === 'active') {
                    refreshNotifications().catch(console.error);
                }
            }
        );

        return () => {
            subscription.remove();
        };
    }, [
        ready,
        settingsReady,
        scheduleItems,
        weekReference,
    ]);
    function addScheduleItem(
        item: Omit<ScheduleItem, 'id'>
    ) {
        if (!ready || !item.title.trim()) return;

        const newItem: ScheduleItem = {
            ...item,
            title: item.title.trim(),
            id: Date.now().toString() +
                Math.random().toString(36).slice(2),
        };

        setScheduleItems((previous) => [
            ...previous,
            newItem,
        ]);
        if (newItem.notificationEnabled && settingsReady) {
            scheduleClassNotifications(
                newItem.id,
                newItem.title,
                newItem.day,
                newItem.startTime,
                newItem.weekType,
                weekReference
            ).catch(console.error);
        }
    }
    function updateScheduleItem(
        id: string,
        item: Omit<ScheduleItem, 'id'>
    ) {
        if (!ready || !item.title.trim()) return;
        if (item.notificationEnabled && settingsReady) {
            scheduleClassNotifications(
                id,
                item.title.trim(),
                item.day,
                item.startTime,
                item.weekType,
                weekReference
            ).catch(console.error);
        } else {
            cancelScheduleNotifications(id).catch(console.error);
        }

        setScheduleItems((previous) =>
            previous.map((existing) =>
                existing.id === id
                    ? {
                        ...item,
                        id,
                        title: item.title.trim(),
                    }
                    : existing
            )
        );
    }

    function deleteScheduleItem(id: string) {
        if (!ready) return;

        setScheduleItems((previous) =>
            previous.filter((item) => item.id !== id)
        );
    }

    return (
        <ScheduleContext.Provider
            value={{
                scheduleItems,
                ready,
                addScheduleItem,
                updateScheduleItem,
                deleteScheduleItem,
            }}
        >
            {children}
        </ScheduleContext.Provider>
    );
}

export function useSchedule() {
    const context = useContext(ScheduleContext);

    if (!context) {
        throw new Error('ScheduleProvider topilmadi');
    }

    return context;
}