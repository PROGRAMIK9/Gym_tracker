import { useQuery, useMutation } from '@tanstack/react-query';
import { fetchUsers, fetchPlans, logAttendance } from '../lib/api';

export function Dashboard() {
    const { data: users, isLoading: usersLoading } = useQuery({
        queryKey: ['users'],
        queryFn: fetchUsers,
    });

    const { data: plans, isLoading: plansLoading } = useQuery({
        queryKey: ['plans'],
        queryFn: fetchPlans,
    });

    const attendanceMutation = useMutation({
        mutationFn: logAttendance,
        onSuccess: () => {
            alert('Attendance logged!');
        },
        onError: () => {
            alert('Failed to log attendance');
        }
    });

    if (usersLoading || plansLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900">Users</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.isArray(users) && users.map((user) => (
                        <div key={user.id} className="group relative border border-gray-200 p-6 rounded-xl bg-white shadow-sm hover:shadow-md transition-all hover:border-blue-200">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-semibold text-lg text-gray-900">{user.name}</h3>
                                    <p className="text-sm text-gray-500">Target: {user.target_frequency_per_week} / week</p>
                                </div>
                                <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                                    {user.name.charAt(0)}
                                </div>
                            </div>
                            <button
                                onClick={() => attendanceMutation.mutate({
                                    user_id: user.id,
                                    date: new Date().toISOString().split('T')[0]
                                })}
                                className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 active:scale-95 transition-all"
                            >
                                Log Attendance
                            </button>
                        </div>
                    ))}
                    {(!users || users.length === 0) && (
                        <p className="text-gray-500 col-span-full">No users found.</p>
                    )}
                </div>
            </section>

            <section>
                <h2 className="text-2xl font-bold mb-4 tracking-tight text-gray-900">Workout Plans</h2>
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
                </div>
            </section>
        </div>
    );
}
