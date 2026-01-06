import sql from './db';

async function setup() {
    console.log('Initializing database schema...');

    await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      target_frequency_per_week INT DEFAULT 4
    );
  `;

    await sql`
    CREATE TABLE IF NOT EXISTS attendance_logs (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id),
      date DATE NOT NULL,
      UNIQUE(user_id, date)
    );
  `;

    await sql`
    CREATE TABLE IF NOT EXISTS workout_plans (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id),
      name TEXT NOT NULL,
      description TEXT
    );
  `;

    await sql`
    CREATE TABLE IF NOT EXISTS workout_exercises (
      id SERIAL PRIMARY KEY,
      plan_id INT REFERENCES workout_plans(id),
      day_of_week TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      sets INT,
      reps INT
    );
  `;

    // Seed a default user if none exists
    const users = await sql`SELECT * FROM users LIMIT 1`;
    if (users.length === 0) {
        await sql`INSERT INTO users (name, target_frequency_per_week) VALUES ('User', 5)`;
        console.log('Default user created.');
    }

    console.log('Database setup complete.');
    process.exit(0);
}

setup().catch(console.error);
