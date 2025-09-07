"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getToken, getUserFromToken } from "@/lib/auth"
import { AlertTriangle, CheckCircle, Clock, MapPin, User } from "lucide-react"
import { useRouter } from "next/navigation"

interface Complaint {
  id: string
  title: string
  description: string
  location: string
  urgency: "low" | "medium" | "high"
  status: "pending" | "in-progress" | "resolved"
  reporter?: string
  date: string
  user?: {
    name: string
    email: string
  }
}

export default function ReportPage() {
  const router = useRouter()
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ id: number; name: string; email: string } | null>(null)

  useEffect(() => {
    // Check if user is logged in (optional)
    const token = getToken()
    if (token) {
      const userData = getUserFromToken()
      if (userData) {
        setUser(userData)
      }
    }
    
    // Fetch all complaints without authentication
    fetchAllComplaints()
  }, [router])

  const fetchAllComplaints = async () => {
    try {
      const response = await fetch('/api/complaints')
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch complaints')
      }
      
      const data = await response.json()
      
      // Transform API data to match our Complaint interface
      const allComplaints: Complaint[] = data.map((item: any) => ({
        id: item.id.toString(),
        title: item.title,
        description: item.description,
        location: item.location,
        urgency: item.urgency as "low" | "medium" | "high",
        status: item.status as "pending" | "in-progress" | "resolved",
        date: new Date(item.createdAt).toISOString().split("T")[0],
        user: item.user ? {
          name: item.user.name,
          email: item.user.email
        } : undefined
      }))
      
      setComplaints(allComplaints)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching complaints:', error)
      setComplaints([])
      setLoading(false)
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high":
        return "bg-destructive text-destructive-foreground"
      case "medium":
        return "bg-secondary text-secondary-foreground"
      case "low":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "resolved":
        return "bg-primary text-primary-foreground"
      case "in-progress":
        return "bg-secondary text-secondary-foreground"
      case "pending":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700">Loading your reports...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Community Reports</h1>
            <p className="text-gray-600 mt-1">Track and monitor all reported issues in the community</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => router.push("/")} variant="outline" className="gap-2">
              <AlertTriangle className="w-4 h-4" />
              Submit New Report
            </Button>
            <Badge variant="outline" className="gap-2 px-4 py-2 bg-white/80 border-green-200 flex items-center">
              <Clock className="w-4 h-4" />
              {complaints.length} Total Reports
            </Badge>
          </div>
        </div>

        {complaints.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-lg">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">No Reports Found</h3>
              <p className="text-gray-600 mb-6 text-center max-w-md">
                No complaints have been submitted yet. Help keep your community clean by reporting issues in your area.
              </p>
              <Button onClick={() => router.push("/")} className="bg-green-600 hover:bg-green-700">
                Submit Your First Report
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {complaints.map((complaint) => (
              <Card
                key={complaint.id}
                className="bg-white/80 backdrop-blur-sm border-green-200 shadow-md hover:shadow-lg transition-shadow"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl text-gray-900">{complaint.title}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-2 text-gray-600">
                        <MapPin className="w-4 h-4 text-green-600" />
                        {complaint.location}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={`${getUrgencyColor(complaint.urgency)} font-medium`}>
                        {complaint.urgency === "high" ? "🔴" : complaint.urgency === "medium" ? "🟡" : "🟢"}{" "}
                        {complaint.urgency.toUpperCase()}
                      </Badge>
                      <Badge className={`${getStatusColor(complaint.status)} font-medium`}>
                        {complaint.status === "resolved" ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" />
                            RESOLVED
                          </span>
                        ) : complaint.status === "in-progress" ? (
                          "IN PROGRESS"
                        ) : (
                          "PENDING"
                        )}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4 leading-relaxed">{complaint.description}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-green-100">
                    <span className="font-medium flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      {complaint.user ? complaint.user.name : "Anonymous"}
                    </span>
                    <span>Submitted on {complaint.date}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
