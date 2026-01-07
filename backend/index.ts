import { Elysia, t } from 'elysia';
import { cors } from '@elysiajs/cors';
import sql from './db';
import { hashPassword, comparePassword, generateToken, verifyToken, extractTokenFromHeader } from './auth';

const app = new Elysia()
    .use(cors())
    .get('/', () => 'Hello Gym Tracker API')

    // Authentication endpoints
    .post('/api/auth/register', async ({ body }) => {
        const { name, email, password } = body as { name: string; email: string; password: string };

        try {
            // Check if user already exists
            const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
            if (existing.length > 0) {
                return new Response(JSON.stringify({ error: 'Email already registered' }), {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            // Hash password and create user
            const passwordHash = await hashPassword(password);
            const result = await sql`
                INSERT INTO users (name, email, password_hash)
                VALUES (${name}, ${email}, ${passwordHash})
                RETURNING id, name, email, target_frequency_per_week, workout_split, created_at
            `;

            const user = result[0];
            if (!user) {
                return new Response('User creation failed', { status: 500 });
            }
            const token = generateToken({ userId: user.id, email: user.email });

            return { user, token };
        } catch (error) {
            console.error('Error registering user:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    .post('/api/auth/login', async ({ body }) => {
        const { email, password } = body as { email: string; password: string };

        try {
            const users = await sql`SELECT * FROM users WHERE email = ${email}`;

            if (users.length === 0) {
                return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
                    status: 401,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            const user = users[0];
            const isValid = await comparePassword(password, user.password_hash);

            if (!isValid) {
                return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
                    status: 401,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            const token = generateToken({ userId: user.id, email: user.email });

            return {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    target_frequency_per_week: user.target_frequency_per_week,
                    workout_split: user.workout_split,
                    created_at: user.created_at
                },
                token
            };
        } catch (error) {
            console.error('Error logging in:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    .get('/api/auth/me', async ({ headers }) => {
        const token = extractTokenFromHeader(headers.authorization || null);

        if (!token) {
            return new Response(JSON.stringify({ error: 'No token provided' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const payload = verifyToken(token);

        if (!payload) {
            return new Response(JSON.stringify({ error: 'Invalid token' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        try {
            const users = await sql`
                SELECT id, name, email, target_frequency_per_week, workout_split, created_at 
                FROM users WHERE id = ${payload.userId}
            `;

            if (users.length === 0) {
                return new Response(JSON.stringify({ error: 'User not found' }), {
                    status: 404,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            return users[0];
        } catch (error) {
            console.error('Error fetching user:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    // User profile endpoints
    .put('/api/user/profile', async ({ headers, body }) => {
        const token = extractTokenFromHeader(headers.authorization || null);

        if (!token) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return new Response(JSON.stringify({ error: 'Invalid token' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const { name, target_frequency_per_week, workout_split } = body as any;

        try {
            const result = await sql`
                UPDATE users 
                SET name = ${name},
                    target_frequency_per_week = ${target_frequency_per_week},
                    workout_split = ${JSON.stringify(workout_split)}
                WHERE id = ${payload.userId}
                RETURNING id, name, email, target_frequency_per_week, workout_split, created_at
            `;

            return result[0];
        } catch (error) {
            console.error('Error updating profile:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    // Attendance endpoints
    .get('/api/attendance/history/:userId', async ({ params }) => {
        const userId = parseInt(params.userId);

        try {
            const logs = await sql`
                SELECT date 
                FROM attendance_logs 
                WHERE user_id = ${userId}
                ORDER BY date DESC
            `;

            return logs.map(log => log.date);
        } catch (error) {
            console.error('Error fetching attendance history:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    .get('/api/attendance/check-today/:userId', async ({ params }) => {
        const userId = parseInt(params.userId || '0');
        const today = new Date().toISOString().split('T')[0];

        try {
            const result = await sql`
                SELECT id FROM attendance_logs 
                WHERE user_id = ${userId} AND date = ${today}
            `;

            return { loggedToday: result.length > 0 };
        } catch (error) {
            console.error('Error checking today attendance:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    .post('/api/attendance', async ({ headers, body }) => {
        const token = extractTokenFromHeader(headers.authorization || null);

        if (!token) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return new Response(JSON.stringify({ error: 'Invalid token' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const { date } = body as { date: string };

        try {
            const result = await sql`
                INSERT INTO attendance_logs (user_id, date)
                VALUES (${payload.userId}, ${date})
                ON CONFLICT (user_id, date) DO NOTHING
                RETURNING *
            `;

            return result[0] || { message: 'Already logged' };
        } catch (error) {
            console.error('Error logging attendance:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    // Stats endpoint for streaks
    .get('/api/stats/:userId', async ({ params }) => {
        const userId = parseInt(params.userId);

        try {
            const logs = await sql`
                SELECT date 
                FROM attendance_logs 
                WHERE user_id = ${userId}
                ORDER BY date DESC
            `;

            if (logs.length === 0) {
                return {
                    currentStreak: 0,
                    longestStreak: 0,
                    totalWorkouts: 0
                };
            }

            // Calculate streaks
            const dates = logs.map(log => new Date(log.date));
            let currentStreak = 0;
            let longestStreak = 0;
            let tempStreak = 1;

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            // Check current streak
            const mostRecentDate = dates[0];
            if (!mostRecentDate) {
                return { currentStreak: 0, longestStreak: 0, totalWorkouts: 0 };
            }

            const mostRecent = new Date(mostRecentDate);
            mostRecent.setHours(0, 0, 0, 0);

            if (mostRecent.getTime() === today.getTime() || mostRecent.getTime() === yesterday.getTime()) {
                currentStreak = 1;

                for (let i = 1; i < dates.length; i++) {
                    const currentDate = dates[i];
                    const previousDate = dates[i - 1];
                    if (!currentDate || !previousDate) continue;

                    const current = new Date(currentDate);
                    current.setHours(0, 0, 0, 0);
                    const previous = new Date(previousDate);
                    previous.setHours(0, 0, 0, 0);

                    const diffDays = Math.floor((previous.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));

                    if (diffDays === 1) {
                        currentStreak++;
                    } else {
                        break;
                    }
                }
            }

            // Calculate longest streak
            for (let i = 1; i < dates.length; i++) {
                const currentDate = dates[i];
                const previousDate = dates[i - 1];
                if (!currentDate || !previousDate) continue;

                const current = new Date(currentDate);
                current.setHours(0, 0, 0, 0);
                const previous = new Date(previousDate);
                previous.setHours(0, 0, 0, 0);

                const diffDays = Math.floor((previous.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                    tempStreak++;
                } else {
                    longestStreak = Math.max(longestStreak, tempStreak);
                    tempStreak = 1;
                }
            }
            longestStreak = Math.max(longestStreak, tempStreak);

            return {
                currentStreak,
                longestStreak,
                totalWorkouts: logs.length
            };
        } catch (error) {
            console.error('Error calculating stats:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    // Workout plans (user-specific)
    .get('/api/plans', async ({ headers }) => {
        const token = extractTokenFromHeader(headers.authorization || null);

        if (!token) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return new Response(JSON.stringify({ error: 'Invalid token' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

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
                WHERE p.user_id = ${payload.userId}
                GROUP BY p.id
            `;
            return [...plans];
        } catch (error) {
            console.error('Error fetching plans:', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    })

    .listen(3000);

console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`);