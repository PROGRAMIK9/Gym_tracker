import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchPlans, logAttendance, getAttendanceHistory, checkTodayAttendance, getStats } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import { StreakStats } from '../components/StreakStats';

export function Dashboard() {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const { data: plans, isLoading: plansLoading } = useQuery({
        queryKey: ['plans'],
        queryFn: fetchPlans,
        enabled: !!user,
    });

    const { data: attendanceHistory = [], isLoading: historyLoading } = useQuery({
        queryKey: ['attendance', user?.id],
        queryFn: () => getAttendanceHistory(user!.id),
        enabled: !!user,
    });

    const { data: todayCheck, isLoading: todayLoading } = useQuery({
        queryKey: ['todayAttendance', user?.id],
        queryFn: () => checkTodayAttendance(user!.id),
        enabled: !!user,
    });

    const { data: stats, isLoading: statsLoading } = useQuery({
        queryKey: ['stats', user?.id],
        queryFn: () => getStats(user!.id),
        enabled: !!user,
    });

    const attendanceMutation = useMutation({
        mutationFn: logAttendance,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attendance', user?.id] });
            queryClient.invalidateQueries({ queryKey: ['todayAttendance', user?.id] });
            queryClient.invalidateQueries({ queryKey: ['stats', user?.id] });
        },
    });

    const handleCheckIn = () => {
        const today = new Date().toISOString().split('T')[0];
        attendanceMutation.mutate(today);
    };

    const isLoading = plansLoading || historyLoading || todayLoading || statsLoading;
    const loggedToday = todayCheck?.loggedToday || false;

    if (isLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

    if (!user) return null;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Welcome Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user.name}!</h1>
                    <p className="text-gray-500 mt-1">Track your fitness journey and stay consistent</p>
                </div>
            </div>

            {/* Check-in Button */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold">Daily Check-In</h2>
                        <p className="text-blue-100 mt-1">
                            {loggedToday ? "You've already checked in today! 🎉" : "Did you work out today?"}
                        </p>
                    </div>
                    <button
                        onClick={handleCheckIn}
                        disabled={loggedToday || attendanceMutation.isPending}
                        className={`px-8 py-4 rounded-lg font-bold text-lg transition-all ${loggedToday
                                ? 'bg-white/20 cursor-not-allowed'
                                : 'bg-white text-blue-600 hover:bg-blue-50 active:scale-95'
                            }`}
                    >
                        {loggedToday ? '✓ Checked In' : attendanceMutation.isPending ? 'Logging...' : 'Check In'}
                    </button>
                </div>
            </div>

            {/* Streak Stats */}
            {stats && <StreakStats stats={stats} targetFrequency={user.target_frequency_per_week} />}

            {/* Activity Heatmap */}
            <ActivityHeatmap attendanceDates={attendanceHistory} />

            {/* Workout Plans */}
            <section>
                <h2 className="text-2xl font-bold mb-4 tracking-tight text-gray-900">Your Workout Plans</h2>
                <div className="grid gap-6 md:grid-cols-1">
                    {Array.isArray(plans) && plans.map((plan) => (
                        <div key={plan.id} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                                <h3 className="font-bold text-lg text-gray-900">{plan.name}</h3>
                                {plan.description && <p className="text-sm text-gray-500 mt-1">{plan.description}</p>}
                            </div>
                            <div className="p-6">
                                <div className="space-y-3">
                                    {plan.exercises.map((ex) => (
                                        <div key={ex.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50/50 border border-gray-100 hover:bg-white hover:shadow-sm transition-all">
                                            <span className="font-medium text-gray-700 flex items-center gap-2">
                                                <span className="text-xs uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{ex.day_of_week}</span>
                                                {ex.exercise_name}
                                            </span>
                                            <span className="text-sm font-mono text-gray-500 bg-white px-2 py-1 rounded border border-gray-200">{ex.sets} x {ex.reps}</span>
                                        </div>
                                    ))}
                                    {plan.exercises.length === 0 && <p className="italic text-gray-400 text-sm">No exercises defined for this plan.</p>}
                                </div>
                            </div>
                        </div>
                    ))}
                    {(!plans || plans.length === 0) && (
                        <p className="text-gray-500 text-center py-8">No workout plans yet. Create one to get started!</p>
                    )}
                </div>
            </section>
        </div>
    );
}
