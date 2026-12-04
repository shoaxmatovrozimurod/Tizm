export function calculateLevel(xp: number) {
    let level = 1;
    let requiredXp = 100;
    let remainingXp = Math.max(0, xp);

    while (remainingXp >= requiredXp) {
        remainingXp -= requiredXp;
        level += 1;
        requiredXp = level * 100;
    }

    return {
        level,
        currentXp: remainingXp,
        requiredXp,
        progress: Math.floor(
            (remainingXp / requiredXp) * 100
        ),
    };
}