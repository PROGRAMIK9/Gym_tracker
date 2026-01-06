import postgres from 'postgres';

const sql = postgres('postgres://postgres:openaudit%40123@localhost:5432/postgres');

export default sql;
