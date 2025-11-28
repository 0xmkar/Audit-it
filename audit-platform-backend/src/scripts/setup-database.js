/**
 * Database setup script
 */
import { initializeDatabase } from '../database/db.js';

console.log('🔧 Setting up database...\n');

try {
  initializeDatabase();
  console.log('\n✅ Database setup complete!');
  process.exit(0);
} catch (error) {
  console.error('\n❌ Database setup failed:', error);
  process.exit(1);
}
