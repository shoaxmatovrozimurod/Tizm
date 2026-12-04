import type {
    DailyRecord,
    Rewards,
} from '../context/TasksContext';

import { calculateLevel } from './level';
export type AchievementCondition =
    | 'tasks'
    | 'perfectDays'
    | 'streak'
    | 'coins'
    | 'level';

export type AchievementDefinition = {
    id: string;
    icon: string;
    condition: AchievementCondition;
    target: number;
};

export const ACHIEVEMENTS: AchievementDefinition[] = [
    {
        id: 'firstTask',
        icon: '🌱',
        condition: 'tasks',
        target: 1,
    },
    {
        id: 'firstPerfectDay',
        icon: '⭐',
        condition: 'perfectDays',
        target: 1,
    },
    {
        id: 'tasks10',
        icon: '📋',
        condition: 'tasks',
        target: 10,
    },
    {
        id: 'streak5',
        icon: '🔥',
        condition: 'streak',
        target: 5,
    },
    {
        id: 'streak7',
        icon: '🏅',
        condition: 'streak',
        target: 7,
    },
    {
        id: 'streak10',
        icon: '💎',
        condition: 'streak',
        target: 10,
    },
    {
        id: 'streak30',
        icon: '👑',
        condition: 'streak',
        target: 30,
    },
    {
        id: 'tasks100',
        icon: '🚀',
        condition: 'tasks',
        target: 100,
    },
    {
        id: 'coins1000',
        icon: '💰',
        condition: 'coins',
        target: 1000,
    },
    {
        id: 'level10',
        icon: '🏛️',
        condition: 'level',
        target: 10,
    },
    {
        id: 'tasks1000',
        icon: '🏆',
        condition: 'tasks',
        target: 1000,
    },
];
export function getUnlockedAchievements(
    records: DailyRecord[],
    rewards: Rewards,
    today: string
) {
    let completedTasks = 0;
    let perfectDays = 0;

    for (const record of records) {
        if (record.date > today) continue;

        const completedIds = new Set([
            ...record.completedTaskIds,
            ...(record.completedTasks ?? []).map(
                (task) => task.taskId
            ),
        ]);

        completedTasks += completedIds.size;

        if (
            record.taskIds.length > 0 &&
            record.taskIds.every((id) =>
                record.completedTaskIds.includes(id)
            )
        ) {
            perfectDays += 1;
        }
    }

    const progress: Record<AchievementCondition, number> = {
        tasks: completedTasks,
        perfectDays,
        streak: rewards.longestStreak,
        coins: rewards.coins,
        level: calculateLevel(rewards.xp).level,
    };

    return ACHIEVEMENTS.filter(
        (achievement) =>
            progress[achievement.condition] >= achievement.target
    );
}