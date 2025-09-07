import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth-middleware';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function GET(req: Request) {
  return withAuth(req as any, async (req, tokenData) => {
    try {
      console.log('Auth check for user ID:', tokenData.id);
      
      const user = await prisma.user.findUnique({
        where: { id: tokenData.id },
        select: {
          id: true,
          name: true,
          email: true,
        }
      });
      
      if (!user) {
        console.log('User from token not found in database:', tokenData.id);
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      
      return NextResponse.json({
        success: true,
        user
      });
    } catch (error) {
      console.error('Error in auth/me endpoint:', error);
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  });
}
