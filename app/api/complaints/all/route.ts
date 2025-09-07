import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth } from '@/lib/auth-middleware'

const prisma = new PrismaClient()

export async function GET(request: Request) {
  return withAuth(request as any, async (request, tokenData) => {
    try {
      
      const complaints = await prisma.complaint.findMany({
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return NextResponse.json(complaints)
    } catch (error) {
      console.error('Error fetching all complaints:', error)
      return NextResponse.json(
        { error: 'Failed to fetch complaints' },
        { status: 500 }
      )
    }
  });
}
