import { Stats } from '../lib/api';

interface StreakStatsProps {
    stats: Stats;
    targetFrequency: number;
}

export function StreakStats({ stats, targetFrequency }: StreakStatsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-blue-600 uppercase tracking-wide">Current Streak</p>
                        <p className="text-4xl font-bold text-blue-900 mt-2">{stats.currentStreak}</p>
                        <p className="text-sm text-blue-700 mt-1">days in a row 🔥</p>
                    </div>
                    <div className="text-5xl">🔥</div>
                </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-purple-600 uppercase tracking-wide">Longest Streak</p>
                        <p className="text-4xl font-bold text-purple-900 mt-2">{stats.longestStreak}</p>
                        <p className="text-sm text-purple-700 mt-1">personal best 🏆</p>
                    </div>
                    <div className="text-5xl">🏆</div>
                </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-green-600 uppercase tracking-wide">Total Workouts</p>
                        <p className="text-4xl font-bold text-green-900 mt-2">{stats.totalWorkouts}</p>
                        <p className="text-sm text-green-700 mt-1">all time 💪</p>
                    </div>
                    <div className="text-5xl">💪</div>
                </div>
            </div>
        </div>
    );
}
