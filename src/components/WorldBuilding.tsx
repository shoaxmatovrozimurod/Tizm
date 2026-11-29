import Svg, { Polygon } from 'react-native-svg';

import type { TaskCategory } from '../context/TasksContext';
const BUILDING_COLORS: Record<TaskCategory, string> = {
    education: '#4285F4',
    technology: '#AB47BC',
    health: '#4CAF50',
    work: '#FF9800',
    creativity: '#EC407A',
    spirituality: '#009688',
    personal: '#8BC34A',
    other: '#78909C',
};

type WorldBuildingProps = {
    category: TaskCategory;
    level: number;
};

export default function WorldBuilding({
    category,
    level,
}: WorldBuildingProps) {
    return (
        <Svg
            width="100%"
            height={120}
            viewBox="0 0 160 140"
        >
            <Polygon
                points="10,85 80,50 150,85 80,120"
                fill="#7CB342"
            />

            <Polygon
                points="10,85 80,120 80,132 10,97"
                fill="#795548"
            />

            <Polygon
                points="80,120 150,85 150,97 80,132"
                fill="#5D4037"
            />

            {level >= 1 && (
                <>
                    <Polygon
                        points="50,65 80,80 80,108 50,93"
                        fill="#D7CCC8"
                    />

                    <Polygon
                        points="80,80 110,65 110,93 80,108"
                        fill="#A1887F"
                    />

                    <Polygon
                        points="44,65 80,45 116,65 80,85"
                       fill={BUILDING_COLORS[category]}
                    />

                    <Polygon
                        points="60,78 70,83 70,103 60,98"
                        fill="#5D4037"
                    />

                    <Polygon
                        points="89,82 101,76 101,87 89,93"
                        fill="#81D4FA"
                    />
                </>
            )}
        </Svg>
    );
}