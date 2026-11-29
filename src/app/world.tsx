import {
    View,
    Text,
    ScrollView,
    StyleSheet,
} from 'react-native';
import WorldBuilding from '../components/WorldBuilding';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';
import { useTasks } from '../context/TasksContext';
const WORLD_AREAS = [
    {
        id: 'education',
        name: 'library',
        icon: '📚',
        color: '#4285F4',
    },
    {
        id: 'technology',
        name: 'techCenter',
        icon: '💻',
        color: '#AB47BC',
    },
    {
        id: 'health',
        name: 'sportsComplex',
        icon: '🏟️',
        color: '#4CAF50',
    },
    {
        id: 'work',
        name: 'businessCenter',
        icon: '🏢',
        color: '#FF9800',
    },
    {
        id: 'creativity',
        name: 'artCenter',
        icon: '🎨',
        color: '#EC407A',
    },
    {
        id: 'spirituality',
        name: 'spiritualCenter',
        icon: '🕌',
        color: '#009688',
    },
    {
        id: 'personal',
        name: 'personalPark',
        icon: '🌳',
        color: '#8BC34A',
    },
    {
        id: 'other',
        name: 'extraLand',
        icon: '🏝️',
        color: '#78909C',
    },
] as const;
const WORLD_LEVELS = [0, 1, 10, 30, 50, 100, 200];

function getWorldLevel(progress: number) {
    let level = 0;

    for (let i = 0; i < WORLD_LEVELS.length; i++) {
        if (progress >= WORLD_LEVELS[i]) {
            level = i;
        }
    }

    return level;
}

export default function WorldScreen() {
    const { isDark, t } = useSettings();
    const { worldProgress } = useTasks();

    const colors = {
        background: isDark ? '#121212' : '#F5F5F5',
        card: isDark ? '#202020' : '#FFFFFF',
        text: isDark ? '#FFFFFF' : '#121212',
        secondary: isDark ? '#AAAAAA' : '#666666',
        active: isDark ? '#FFC107' : '#946200',
    };

    const totalProgress = Object.values(
        worldProgress
    ).reduce((sum, value) => sum + value, 0);

    return (
        <SafeAreaView
            style={[
                styles.container,
                { backgroundColor: colors.background },
            ]}
        >
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
            >
                <Text
                    style={[
                        styles.title,
                        { color: colors.text },
                    ]}
                >
                    {t.myWorld}
                </Text>

                <Text
                    style={{
                        fontSize: 16,
                        lineHeight: 24,
                        color: colors.secondary,
                    }}
                >
                    {t.worldDescription}
                </Text>

                <View
                    style={{
                        backgroundColor: colors.card,
                        borderRadius: 20,
                        padding: 20,
                        alignItems: 'center',
                        gap: 12,
                    }}
                >
                    <Text style={{ fontSize: 64 }}>
                        🌍
                    </Text>

                    <Text
                        style={{
                            fontSize: 18,
                            color: colors.secondary,
                        }}
                    >
                        {t.worldDevelopment}
                    </Text>

                    <Text
                        style={{
                            fontSize: 36,
                            fontWeight: 'bold',
                            color: colors.active,
                        }}
                    >
                        {totalProgress}
                    </Text>
                </View>

                <View
                    style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        rowGap: 12,
                    }}
                >
                    {WORLD_AREAS.map((area) => {
                        const progress = worldProgress[area.id];
                        const level = getWorldLevel(progress);

                        return (
                            <View
                                key={area.id}
                                style={{
                                    width: '48%',
                                    backgroundColor: colors.card,
                                    borderRadius: 20,
                                    padding: 16,
                                    gap: 10,
                                }}
                            >
                                <WorldBuilding
                                    category={area.id}
                                    level={level}
                                />

                                <Text
                                    style={{
                                        fontSize: 17,
                                        fontWeight: 'bold',
                                        color: colors.text,
                                        minHeight: 44,
                                    }}
                                >
                                    {t[area.name]}
                                </Text>

                                <Text
                                    style={{
                                        fontSize: 15,
                                        fontWeight: 'bold',
                                        color: area.color,
                                    }}
                                >
                                    {t.level}: {level}
                                </Text>

                                <Text
                                    style={{
                                        fontSize: 26,
                                        fontWeight: 'bold',
                                        color: colors.text,
                                    }}
                                >
                                    {progress}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 20,
        paddingBottom: 30,
        gap: 12,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
    },
});