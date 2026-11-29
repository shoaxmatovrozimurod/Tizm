import Svg, { Polygon } from 'react-native-svg';

import type { TaskCategory } from '../context/TasksContext';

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
        </Svg>
    );
}