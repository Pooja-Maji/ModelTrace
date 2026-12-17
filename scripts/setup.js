const { Pool } = require('pg');

const pool = new Pool({
    user: 'your_user',
    host: 'localhost',
    database: 'your_database',
    password: 'your_password',
    port: 5432,
});

pool.connect()
    .then(() => console.log('Database connected successfully.'))
    .catch(err => console.error('Database connection error', err.stack));
