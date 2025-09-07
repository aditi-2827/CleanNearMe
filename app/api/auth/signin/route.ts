import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

export async function POST(req: Request) {
  try {
    console.log('Sign-in API called');
    
    let body;
    try {
      body = await req.json();
    } catch (e) {
      console.error('Error parsing JSON:', e);
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
    
    const { email, password } = body;
    console.log('Sign-in attempt for:', email);
    
    if (!email || !password) {
      console.log('Missing required fields');
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }
    
    try {
      const user = await prisma.user.findUnique({ 
        where: { email }
      });
      
      if (!user) {
        console.log('User not found:', email);
        return NextResponse.json({ error: 'User does not exist' }, { status: 401 });
      }
      
      const isPasswordValid = await bcrypt.compare(password, user.password);
        
      if (!isPasswordValid) {
        console.log('Invalid password for user:', email);
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
      
      const token = jwt.sign(
        { id: user.id, email: user.email }, 
        JWT_SECRET, 
        { expiresIn: '7d' }
      );
      
      console.log('User signed in successfully:', email);
      
      return NextResponse.json({
        success: true,
        message: 'Sign in successful',
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email 
        },
        token
      });
      
    } catch (dbError) {
      console.error('Database operation failed:', dbError);
      return NextResponse.json({ 
        error: 'Authentication failed. Please check database connection.'
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Sign-in error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
