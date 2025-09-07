
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    console.log('Signup API called');
    
    let body;
    try {
      body = await req.json();
    } catch (e) {
      console.error('Error parsing JSON:', e);
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
    
    const { name, email, password } = body;
    console.log('Signup request received:', { name, email, passwordProvided: !!password });
    
    if (!name || !email || !password) {
      console.log('Missing required fields');
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('Invalid email format:', email);
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }
    
    try {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      
      if (existingUser) {
        console.log('Email already registered:', email);
        return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword
        }
      });
      
      console.log('User created successfully:', user.email);
      
      return NextResponse.json({
        success: true,
        message: 'Registration successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      });
    } catch (dbError) {
      console.error('Database operation failed:', dbError);
      return NextResponse.json({ 
        error: 'Failed to create account. Please check database connection.'
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
