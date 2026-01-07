import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { updateProfile } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export function Profile() {
    const { user, updateUser } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [targetFrequency, setTargetFrequency] = useState(user?.target_frequency_per_week || 4);
    const [success, setSuccess] = useState(false);

    const profileMutation = useMutation({
        mutationFn: updateProfile,
        onSuccess: (updatedUser) => {
            updateUser(updatedUser);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        profileMutation.mutate({
            name,
            target_frequency_per_week: targetFrequency,
            workout_split: user?.workout_split || {},
        });
    };

    if (!user) return null;

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
                <p className="text-gray-500 mt-1">Manage your account and workout preferences</p>
            </div>

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                    Profile updated successfully!
                </div>
            )}

            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={user.email}
                                disabled
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                        </div>

                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Workout Preferences</h2>
                    <div>
                        <label htmlFor="frequency" className="block text-sm font-medium text-gray-700 mb-2">
                            Target Frequency (days per week)
                        </label>
                        <div className="flex items-center gap-4">
                            <input
                                id="frequency"
                                type="range"
                                min="1"
                                max="7"
                                value={targetFrequency}
                                onChange={(e) => setTargetFrequency(parseInt(e.target.value))}
                                className="flex-1"
                            />
                            <div className="w-16 text-center">
                                <span className="text-2xl font-bold text-blue-600">{targetFrequency}</span>
                                <span className="text-sm text-gray-500 block">days</span>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Set how many days per week you want to work out
                        </p>
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                    <button
                        onClick={handleSubmit}
                        disabled={profileMutation.isPending}
                        className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {profileMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}
