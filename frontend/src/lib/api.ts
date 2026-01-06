import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://localhost:3000/api',
});

export interface User {
    id: number;
    name: string;
    target_frequency_per_week: number;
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

export const fetchUsers = async () => {
    const { data } = await api.get<User[]>('/users');
    return data;
};

export const fetchPlans = async () => {
    const { data } = await api.get<WorkoutPlan[]>('/plans');
    return data;
};

export const logAttendance = async (data: { user_id: number; date: string }) => {
    const { data: result } = await api.post('/attendance', data);
    return result;
};
