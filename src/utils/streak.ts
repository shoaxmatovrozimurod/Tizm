import type { DailyRecord } from '../context/TasksContext';

function previousDay(date: string): string {
    const value = new Date(`${date}T12:00:00`);

    value.setDate(value.getDate() - 1);

    const year = value.getFullYear();
    const month = String(value.getMonth() + 1)
        .padStart(2, '0');
    const day = String(value.getDate())
        .padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function calculateStreak(
    records: DailyRecord[],
    today: string
) {
    const successfulDates = new Set(
        records
            .filter((record) =>
                record.date <= today &&
                record.taskIds.length > 0 &&
                record.taskIds.every((id) =>
                    record.completedTaskIds.includes(id)
                )
            )
            .map((record) => record.date)
    );

    const sortedDates = [...successfulDates].sort();

    let longestStreak = 0;
    let streak = 0;
    let previous: string | null = null;

    for (const date of sortedDates) {
        if (previous === previousDay(date)) {
            streak += 1;
        } else {
            streak = 1;
        }

        longestStreak = Math.max(longestStreak, streak);
        previous = date;
    }

    let currentStreak = 0;

    let date = successfulDates.has(today)
        ? today
        : previousDay(today);

    while (successfulDates.has(date)) {
        currentStreak += 1;
        date = previousDay(date);
    }

    return {
        currentStreak,
        longestStreak,
        lastSuccessfulDate:
            sortedDates[sortedDates.length - 1] ?? null,
    };
}