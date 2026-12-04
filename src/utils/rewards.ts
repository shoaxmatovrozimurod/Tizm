import type { DailyRecord } from '../context/TasksContext';
import { calculateStreak } from './streak';

export const REWARD_CONFIG = {
    taskCoins: 5,
    taskXp: 10,
    perfectDayCoins: 20,
    perfectDayXp: 50,
};

export const STREAK_BONUSES = [
    { days: 5, coins: 50, xp: 100 },
    { days: 7, coins: 100, xp: 150 },
    { days: 10, coins: 150, xp: 250 },
    { days: 30, coins: 500, xp: 1000 },
];

export function calculateTaskRewards(
    records: DailyRecord[],
    today: string
) {
    let coins = 0;
    let xp = 0;

    for (const record of records) {
        if (record.date > today) continue;

        const completedIds = new Set([
            ...record.completedTaskIds,
            ...(record.completedTasks ?? []).map(
                (task) => task.taskId
            ),
        ]);

        coins += completedIds.size * REWARD_CONFIG.taskCoins;
        xp += completedIds.size * REWARD_CONFIG.taskXp;

        const isPerfectDay =
            record.taskIds.length > 0 &&
            record.taskIds.every((id) =>
                record.completedTaskIds.includes(id)
            );

        if (isPerfectDay) {
            coins += REWARD_CONFIG.perfectDayCoins;
            xp += REWARD_CONFIG.perfectDayXp;
        }
    }

    const { longestStreak } = calculateStreak(
        records,
        today
    );

    for (const bonus of STREAK_BONUSES) {
        if (longestStreak >= bonus.days) {
            coins += bonus.coins;
            xp += bonus.xp;
        }
    }

    return { coins, xp };
}