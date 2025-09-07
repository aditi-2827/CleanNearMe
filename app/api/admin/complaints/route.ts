import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Admin authentication required' },
        { status: 401 }
      )
    }
    
    const token = authHeader.split(' ')[1]
    
    if (token !== 'admin-session-token') {
      return NextResponse.json(
        { error: 'Invalid admin token' },
        { status: 401 }
      )
    }
    
    const complaints = await prisma.complaint.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    return NextResponse.json(complaints)
  } catch (error) {
    console.error('Error fetching complaints:', error)
    return NextResponse.json(
      { error: 'Failed to fetch complaints' },
      { status: 500 }
    )
  }
}
