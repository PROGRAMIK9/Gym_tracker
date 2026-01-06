import { Elysia, t } from 'elysia';
import { cors } from '@elysiajs/cors';
import sql from './db';

const app = new Elysia()
    .use(cors())
    .get('/', () => 'Hello Gym Tracker API')
    .get('/api/users', async () => {
        try {
            const users = await sql`SELECT * FROM users`;
            return [...users];
        } catch (error) {
            console.error('Error fetching users:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })
    .get('/api/plans', async () => {
        try {
            const plans = await sql`
                SELECT 
                    p.*, 
                    COALESCE(
                        json_agg(
                            json_build_object(
                                'id', e.id,
                                'day_of_week', e.day_of_week,
                                'exercise_name', e.exercise_name,
                                'sets', e.sets,
                                'reps', e.reps
                            ) 
                        ) FILTER (WHERE e.id IS NOT NULL), 
                        '[]'
                    ) as exercises
                FROM workout_plans p
                LEFT JOIN workout_exercises e ON p.id = e.plan_id
                GROUP BY p.id
            `;
            return [...plans];
        } catch (error) {
            console.error('Error fetching plans:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })
    .post('/api/attendance', async ({ body }) => {
        const { user_id, date } = body as { user_id: number; date: string };
        try {
            const result = await sql`
                INSERT INTO attendance_logs (user_id, date)
                VALUES (${user_id}, ${date})
                ON CONFLICT (user_id, date) DO NOTHING
                RETURNING *
            `;
            return result[0] || { message: 'Already logged' };
        } catch (error) {
            console.error('Error logging attendance:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    }, {
        body: t.Object({
            user_id: t.Number(),
            date: t.String()
        })
    })
    .listen(3000);

console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`);