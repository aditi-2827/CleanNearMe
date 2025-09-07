import { NextRequest, NextResponse } from 'next/server'

// Admin login endpoint - simplified for demo purposes
// In a production environment, you would use a more secure approach
export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()
    
    // Check against environment variable (preferred) or fallback to hardcoded password
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin1234'
    
    if (password === adminPassword) {
      return NextResponse.json({
        success: true,
        message: 'Admin login successful'
      })
    }
    
    return NextResponse.json(
      { error: 'Invalid admin credentials' },
      { status: 401 }
    )
  } catch (error) {
    console.error('Admin login error:', error)
    return NextResponse.json(
      { error: 'Admin login failed' },
      { status: 500 }
    )
  }
}
