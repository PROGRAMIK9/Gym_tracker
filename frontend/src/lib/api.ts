import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://localhost:3000/api',
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export interface User {
    id: number;
    name: string;
    email: string;
    target_frequency_per_week: number;
    workout_split: Record<string, any>;
    created_at: string;
}

export interface WorkoutExercise {
    id: number;
    day_of_week: string;
    exercise_name: string;
    sets: number | null;
    reps: number | null;
}

export interface WorkoutPlan {
    id: number;
    user_id: number;
    name: string;
    description: string | null;
    exercises: WorkoutExercise[];
}

export interface Stats {
    currentStreak: number;
    longestStreak: number;
    totalWorkouts: number;
}

// Authentication
export const register = async (name: string, email: string, password: string) => {
    const { data } = await api.post<{ user: User; token: string }>('/auth/register', { name, email, password });
    return data;
};

export const login = async (email: string, password: string) => {
    const { data } = await api.post<{ user: User; token: string }>('/auth/login', { email, password });
    return data;
};

export const getCurrentUser = async () => {
    const { data } = await api.get<User>('/auth/me');
    return data;
};

// User profile
export const updateProfile = async (profileData: { name: string; target_frequency_per_week: number; workout_split: Record<string, any> }) => {
    const { data } = await api.put<User>('/user/profile', profileData);
    return data;
};

// Attendance
export const getAttendanceHistory = async (userId: number) => {
    const { data } = await api.get<string[]>(`/attendance/history/${userId}`);
    return data;
};

export const checkTodayAttendance = async (userId: number) => {
    const { data } = await api.get<{ loggedToday: boolean }>(`/attendance/check-today/${userId}`);
    return data;
};

export const logAttendance = async (date: string) => {
    const { data } = await api.post('/attendance', { date });
    return data;
};

export const getStats = async (userId: number) => {
    const { data } = await api.get<Stats>(`/stats/${userId}`);
    return data;
};

// Workout plans
export const fetchPlans = async () => {
    const { data } = await api.get<WorkoutPlan[]>('/plans');
    return data;
};
