import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

async function checkEnvironment() {
  console.log('🔍 Starting environment check...');
  
  const envPath = path.join(process.cwd(), '.env');
  console.log('Checking .env file at:', envPath);
  
  if (!fs.existsSync(envPath)) {
    console.error('❌ ERROR: .env file not found');
    process.exit(1);
  } else {
    console.log('✅ .env file exists');
  }
  
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('❌ ERROR: DATABASE_URL not found in environment');
    process.exit(1);
  }
  
  console.log('📝 DATABASE_URL found');
  
  const dbUrlRegex = /^mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)$/;
  const match = dbUrl.match(dbUrlRegex);
  
  if (!match) {
    console.error('❌ ERROR: DATABASE_URL format is invalid');
    console.log('Expected format: mysql://USERNAME:PASSWORD@HOST:PORT/DATABASE');
    process.exit(1);
  }
  
  const [, username, password, host, port, database] = match;
  console.log(`Database configuration found:
  Host: ${host}
  Port: ${port}
  Database: ${database}
  Username: ${username}
  Password: ${password ? '********' : 'empty'}`);
  
  console.log('🔌 Testing database connection...');
  const prisma = new PrismaClient();
  
  try {
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    console.log('🏗️ Checking database tables...');
    
    const tables = await prisma.$queryRaw`SHOW TABLES`;
    console.log('Tables found:', tables);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ ERROR: Failed to connect to database', error);
    process.exit(1);
  }
  
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.warn('⚠️ WARNING: JWT_SECRET not set. Using default value (insecure)');
  } else if (jwtSecret === 'changeme') {
    console.warn('⚠️ WARNING: JWT_SECRET is using default value (insecure)');
  } else {
    console.log('✅ JWT_SECRET is set properly');
  }
  
  console.log('✅ Environment check completed successfully');
}

checkEnvironment().catch(e => {
  console.error('Environment check failed with error:', e);
  process.exit(1);
});
