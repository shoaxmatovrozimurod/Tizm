import React from 'react';
import {
  FlexWidget,
  TextWidget,
} from 'react-native-android-widget';

type WidgetTask = {
  title: string;
  time: string;
  isCurrent?: boolean;
};

type Props = {
  tasks: WidgetTask[];
  completed: number;
  total: number;
};

export function TodayTasksWidget({
  tasks,
  completed,
  total,
}: Props) {
  const progress =
    total > 0
      ? Math.min(100, Math.round((completed / total) * 100))
      : 0;

  const progressColor =
    progress === 100 ? '#4CAF50' : '#FACC15';

  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: '#181818',
        borderRadius: 16,
        padding: 10,
        flexDirection: 'column',
      }}
      clickAction="OPEN_APP"
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TextWidget
          text="Hozirkku."
          style={{
            fontSize: 15,
            color: '#FACC15',
            fontWeight: 'bold',
          }}
        />

        <TextWidget
          text={`${completed}/${total} · ${progress}%`}
          style={{
            fontSize: 12,
            color: '#CCCCCC',
          }}
        />
      </FlexWidget>

      <FlexWidget
        style={{
          width: 'match_parent',
          height: 4,
          backgroundColor: '#383838',
          borderRadius: 2,
          marginTop: 4,
          marginBottom: 4,
          flexDirection: 'row',
        }}
      >
        {progress > 0 && (
          <FlexWidget
            style={{
              width: Math.round(230 * progress / 100),
              height: 4,
              backgroundColor: progressColor,
              borderRadius: 2,
            }}
          />
        )}
      </FlexWidget>

      {tasks.slice(0, 3).map((task, index) => (
        <FlexWidget
          key={index}
          style={{
            width: 'match_parent',
            flexDirection: 'row',
            alignItems: 'center',
            padding: 3,
            borderRadius: 4,
            backgroundColor: task.isCurrent
              ? '#332C16'
              : '#181818',
          }}
        >
          <TextWidget
            text={task.time}
            style={{
              fontSize: 12,
              color: task.isCurrent
                ? '#FACC15'
                : '#AAAAAA',
              marginRight: 8,
            }}
          />

          <TextWidget
            text={task.title}
            maxLines={1}
            style={{
              fontSize: 13,
              color: task.isCurrent
                ? '#FACC15'
                : '#FFFFFF',
            }}
          />
        </FlexWidget>
      ))}

      {tasks.length > 3 && (
        <TextWidget
          text={`Yana ${tasks.length - 3} ta vazifa`}
          style={{
            fontSize: 10,
            color: '#999999',
          }}
        />
      )}

      {tasks.length === 0 && (
        <TextWidget
          text={
            total > 0
              ? 'Barcha vazifalar bajarildi!'
              : 'Bugun vazifalar yo‘q'
          }
          style={{
            fontSize: 13,
            color: '#4CAF50',
            marginTop: 6,
          }}
        />
      )}
    </FlexWidget>
  );
}