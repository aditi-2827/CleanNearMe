import { PrismaClient } from '@prisma/client';
import chalk from 'chalk';

const prisma = new PrismaClient();

async function main() {
  console.log(chalk.blue('=========================================='));
  console.log(chalk.blue.bold('   Civic Complaint App Database Tester   '));
  console.log(chalk.blue('=========================================='));
  console.log();

  try {
    console.log(chalk.yellow('📡 Testing database connection...'));
    await prisma.$connect();
    console.log(chalk.green('✅ Database connection successful!'));
    
    const dbUrl = process.env.DATABASE_URL || '(not set)';
    console.log(chalk.dim('Database URL:'), chalk.dim(dbUrl.replace(/:[^:@]*@/, ':****@')));
    
    console.log(chalk.yellow('\n📊 Database information:'));
    const dbInfo = await prisma.$queryRaw`SELECT VERSION() as version, DATABASE() as database`;
    console.log(chalk.green(`✅ Connected to ${(dbInfo as any)[0].database} (MySQL ${(dbInfo as any)[0].version})`));
    
    console.log(chalk.yellow('\n📋 Checking database tables...'));
    const tables = await prisma.$queryRaw`SHOW TABLES`;
    console.log(chalk.green(`✅ Found ${(tables as any[]).length} tables:`));
    (tables as any[]).forEach((table, i) => {
      const tableName = Object.values(table)[0] as string;
      console.log(`   ${i+1}. ${chalk.cyan(tableName)}`);
    });
    
    console.log(chalk.yellow('\n👥 Checking user records...'));
    const userCount = await prisma.user.count();
    console.log(chalk.green(`✅ Found ${userCount} user(s) in the database`));
    
    if (userCount > 0) {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          _count: {
            select: { complaints: true }
          }
        }
      });
      
      console.log(chalk.cyan('\nUser List:'));
      console.log('-'.repeat(70));
      console.log(chalk.cyan(`${'ID'.padEnd(5)} | ${'Name'.padEnd(20)} | ${'Email'.padEnd(30)} | Complaints`));
      console.log('-'.repeat(70));
      users.forEach(user => {
        console.log(`${user.id.toString().padEnd(5)} | ${user.name.padEnd(20)} | ${user.email.padEnd(30)} | ${user._count.complaints}`);
      });
    }
    
    console.log(chalk.yellow('\n📝 Checking complaint records...'));
    const complaintCount = await prisma.complaint.count();
    console.log(chalk.green(`✅ Found ${complaintCount} complaint(s) in the database`));

    console.log(chalk.blue('\n=========================================='));
    console.log(chalk.green.bold('   ✓ Database check completed successfully   '));
    console.log(chalk.blue('=========================================='));
    
  } catch (error) {
    console.error(chalk.red('\n❌ Error connecting to database:'));
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
