# CleanNearMe - Civic Complaint Platform

A web-based platform that allows citizens to report civic issues directly to municipal authorities.

## Features

- User registration and secure login
- Submit complaints with title, description, and location
- Public dashboard to view all complaints
- Admin dashboard for managing users and complaints
- Responsive design for all devices

## Tech Stack

- Next.js, React, TypeScript
- MySQL with Prisma ORM
- JWT Authentication

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/civic-complaint-app.git
   cd civic-complaint-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file:
   ```env
   DATABASE_URL="mysql://username:password@localhost:3306/cleannearme"
   JWT_SECRET="your-secret-key"
   ADMIN_PASSWORD="your-admin-password"
   ```

4. **Set up database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the application**
   ```bash
   npm run dev
   ```

6. **Open browser**
   Go to [http://localhost:3000](http://localhost:3000)

## Admin Access

- Navigate to `/admin`
- Enter admin password to access dashboard

## License

MIT License