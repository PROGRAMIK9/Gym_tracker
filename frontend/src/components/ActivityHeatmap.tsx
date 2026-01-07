import { useState } from 'react';

interface ActivityHeatmapProps {
    attendanceDates: string[];
}

export function ActivityHeatmap({ attendanceDates }: ActivityHeatmapProps) {
    const [hoveredDate, setHoveredDate] = useState<string | null>(null);
    const [hoveredPosition, setHoveredPosition] = useState<{ x: number; y: number } | null>(null);

    // Generate last 365 days
    const generateDays = () => {
        const days = [];
        const today = new Date();

        for (let i = 364; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            days.push(date);
        }

        return days;
    };

    const days = generateDays();

    // Convert attendance dates to Set for O(1) lookup
    const attendanceSet = new Set(
        attendanceDates.map(date => new Date(date).toISOString().split('T')[0])
    );

    // Group days by week
    const weeks: Date[][] = [];
    let currentWeek: Date[] = [];

    days.forEach((day, index) => {
        currentWeek.push(day);
        if (day.getDay() === 6 || index === days.length - 1) {
            weeks.push([...currentWeek]);
            currentWeek = [];
        }
    });

    const getColor = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        if (attendanceSet.has(dateStr)) {
            return 'bg-green-500';
        }
        return 'bg-gray-200';
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const handleMouseEnter = (date: Date, event: React.MouseEvent) => {
        const dateStr = date.toISOString().split('T')[0];
        setHoveredDate(dateStr);
        setHoveredPosition({ x: event.clientX, y: event.clientY });
    };

    const handleMouseLeave = () => {
        setHoveredDate(null);
        setHoveredPosition(null);
    };

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Activity Heatmap</h3>

            <div className="overflow-x-auto">
                <div className="inline-flex gap-1">
                    {weeks.map((week, weekIndex) => (
                        <div key={weekIndex} className="flex flex-col gap-1">
                            {week.map((day, dayIndex) => {
                                const dateStr = day.toISOString().split('T')[0];
                                const hasActivity = attendanceSet.has(dateStr);

                                return (
                                    <div
                                        key={dayIndex}
                                        className={`w-3 h-3 rounded-sm ${getColor(day)} hover:ring-2 hover:ring-blue-400 transition-all cursor-pointer`}
                                        onMouseEnter={(e) => handleMouseEnter(day, e)}
                                        onMouseLeave={handleMouseLeave}
                                        title={formatDate(day)}
                                    />
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex items-center gap-2 mt-4 text-xs text-gray-600">
                <span>Less</span>
                <div className="flex gap-1">
                    <div className="w-3 h-3 bg-gray-200 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                </div>
                <span>More</span>
            </div>

            {hoveredDate && hoveredPosition && (
                <div
                    className="fixed z-50 bg-gray-900 text-white text-xs px-3 py-2 rounded-lg shadow-lg pointer-events-none"
                    style={{
                        left: `${hoveredPosition.x + 10}px`,
                        top: `${hoveredPosition.y - 10}px`,
                    }}
                >
                    <div>{formatDate(new Date(hoveredDate))}</div>
                    <div className="text-gray-300">
                        {attendanceSet.has(hoveredDate) ? 'Workout completed ✓' : 'No activity'}
                    </div>
                </div>
            )}
        </div>
    );
}
