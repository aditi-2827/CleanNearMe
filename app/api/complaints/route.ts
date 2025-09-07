import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth } from '@/lib/auth-middleware'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  return withAuth(request, async (request, tokenData) => {
    try {
      const formData = await request.formData()
      const title = formData.get('title') as string
      const description = formData.get('description') as string
      const location = formData.get('location') as string
      const urgency = formData.get('urgency') as string
      const latitude = formData.get('latitude') ? parseFloat(formData.get('latitude') as string) : null
      const longitude = formData.get('longitude') ? parseFloat(formData.get('longitude') as string) : null

      if (!title || !description || !location || !urgency) {
        return NextResponse.json(
          { error: 'Missing required fields' },
          { status: 400 }
        )
      }

      const complaint = await prisma.complaint.create({
        data: {
          title,
          description,
          location,
          urgency,
          status: 'pending',
          userId: parseInt(tokenData.id, 10),
          
        },
      })

      return NextResponse.json(
        { 
          message: 'Complaint submitted successfully',
          complaint
        },
        { status: 201 }
      )
    } catch (error) {
      console.error('Error creating complaint:', error)
      return NextResponse.json(
        { error: 'Failed to create complaint' },
        { status: 500 }
      )
    }
  });
}

export async function GET(request: NextRequest) {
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
    console.error('Error fetching complaints:', error)
    return NextResponse.json(
      { error: 'Failed to fetch complaints' },
      { status: 500 }
    )
  }
}
