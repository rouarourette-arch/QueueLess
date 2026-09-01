import { fileURLToPath } from 'url';
import sequelize from './database.js';
import '../models/index.js';

async function initializeDatabase() {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL connection established successfully.');
    console.log('Ensuring database tables exist without modifying existing data...');
    await sequelize.sync();
    console.log('Database schema check completed successfully.');
  } catch (error) {
    console.error('Failed to initialize database schema:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  initializeDatabase();
}

export default initializeDatabase;
