export type AcademicWeek = 'odd' | 'even';

export type WeekReference = {
    date: string;
    week: AcademicWeek;
};

function getMonday(date: Date) {
    const result = new Date(
        Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        )
    );

    const day = (result.getUTCDay() + 6) % 7;

    result.setUTCDate(result.getUTCDate() - day);

    return result.getTime();
}

export function getAcademicWeek(
    reference: WeekReference,
    date = new Date()
): AcademicWeek {
    const referenceDate = new Date(
        `${reference.date}T12:00:00`
    );

    const difference = Math.round(
        (getMonday(date) - getMonday(referenceDate)) /
        (7 * 24 * 60 * 60 * 1000)
    );

    if (difference % 2 === 0) {
        return reference.week;
    }

    return reference.week === 'odd' ? 'even' : 'odd';
}
