"use client"

import type React from "react"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
const AuthModal = dynamic(() => import("@/components/auth-modal"), { ssr: false })
import { Button } from "@/components/ui/button"
import { getToken, getUserFromToken, removeToken, authFetch } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { MapPin, Camera, AlertTriangle, Trophy, Users, Clock, Star, Upload, CheckCircle } from "lucide-react"

interface Complaint {
  id: string
  title: string
  description: string
  location: string
  urgency: "low" | "medium" | "high"
  status: "pending" | "in-progress" | "resolved"
  image?: string
  reporter: string
  date: string
}

interface LeaderboardUser {
  id: string
  name: string
  avatar: string
  reports: number
  resolved: number
  points: number
}

export default function CivicComplaintApp() {
  const [complaints, setComplaints] = useState<Complaint[]>([
    {
      id: "1",
      title: "Overflowing Trash Bin",
      description: "The trash bin at Main Street corner has been overflowing for 3 days",
      location: "Main Street & 5th Ave",
      urgency: "high",
      status: "in-progress",
      reporter: "John Doe",
      date: "2024-01-15",
    },
    {
      id: "2",
      title: "Graffiti on Building Wall",
      description: "Large graffiti on the side of the community center building",
      location: "Community Center",
      urgency: "medium",
      status: "pending",
      reporter: "Jane Smith",
      date: "2024-01-14",
    },
  ])

  const [leaderboard] = useState<LeaderboardUser[]>([
    { id: "1", name: "Sarah Johnson", avatar: "/diverse-woman-portrait.png", reports: 23, resolved: 18, points: 95 },
    { id: "2", name: "Mike Chen", avatar: "/thoughtful-man.png", reports: 19, resolved: 15, points: 82 },
    { id: "3", name: "Emily Davis", avatar: "/diverse-woman-portrait.png", reports: 16, resolved: 12, points: 71 },
    { id: "4", name: "Alex Rodriguez", avatar: "/diverse-group.png", reports: 14, resolved: 10, points: 65 },
    { id: "5", name: "Lisa Wang", avatar: "/diverse-woman-portrait.png", reports: 12, resolved: 9, points: 58 },
  ])

  const [newComplaint, setNewComplaint] = useState({
    title: "",
    description: "",
    location: "",
    urgency: "medium" as "low" | "medium" | "high",
    image: null as File | null,
  })

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Check if user is logged in
    if (!user) {
      alert("Please sign in to submit a complaint")
      setAuthOpen(true)
      return
    }
    
    try {
      // Create form data for the API request
      const formData = new FormData()
      formData.append('title', newComplaint.title)
      formData.append('description', newComplaint.description)
      formData.append('location', newComplaint.location)
      formData.append('urgency', newComplaint.urgency)
      
      // If we have geolocation data (add this later)
      // formData.append('latitude', latitude.toString())
      // formData.append('longitude', longitude.toString())
      
      // If we have an image
      if (newComplaint.image) {
        formData.append('image', newComplaint.image)
      }
      
      // Submit to API using authFetch to include the token
      const response = await authFetch('/api/complaints', {
        method: 'POST',
        body: formData,
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit complaint')
      }
      
      const data = await response.json()
      
      // Create a local complaint object for the UI
      const complaint: Complaint = {
        id: data.complaint.id.toString(),
        title: newComplaint.title,
        description: newComplaint.description,
        location: newComplaint.location,
        urgency: newComplaint.urgency,
        status: "pending",
        reporter: user.name,
        date: new Date().toISOString().split("T")[0],
      }
      
      // Update local state
      setComplaints([complaint, ...complaints])
      
      // Clear form
      setNewComplaint({
        title: "",
        description: "",
        location: "",
        urgency: "medium",
        image: null,
      })
      
      // Show success message
      alert("Complaint submitted successfully!")
    } catch (error) {
      console.error('Error submitting complaint:', error)
      alert("Failed to submit complaint. Please try again.")
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setNewComplaint({ ...newComplaint, image: file })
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

  const [authOpen, setAuthOpen] = useState(false)
  const [user, setUser] = useState<{ id: number; name: string; email: string } | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Fetch user complaints from the API
  const fetchUserComplaints = async () => {
    try {
      const response = await authFetch('/api/complaints')
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch complaints')
      }
      
      const data = await response.json()
      
      // Transform API data to match our Complaint interface
      const userComplaints: Complaint[] = data.map((item: any) => ({
        id: item.id.toString(),
        title: item.title,
        description: item.description,
        location: item.location,
        urgency: item.urgency as "low" | "medium" | "high",
        status: item.status as "pending" | "in-progress" | "resolved",
        reporter: user?.name || "You",
        date: new Date(item.createdAt).toISOString().split("T")[0],
      }))
      
      setComplaints(userComplaints)
    } catch (error) {
      console.error('Error fetching complaints:', error)
      // Keep the default complaints for now
    }
  }

  useEffect(() => {
    // Check if user is logged in
    const token = getToken()
    if (token) {
      const userData = getUserFromToken()
      if (userData) {
        console.log('Token found, fetching user data')
        // Fetch user data from API
        authFetch('/api/auth/me')
          .then(async res => {
            // Check if response is JSON
            const contentType = res.headers.get("content-type")
            if (!contentType || !contentType.includes("application/json")) {
              console.error("Non-JSON response from /api/auth/me:", await res.text())
              throw new Error('Invalid server response format')
            }
            
            const data = await res.json()
            if (!res.ok) {
              console.error('Server error response:', data)
              throw new Error(data.error || 'Failed to get user data')
            }
            return data
          })
          .then(data => {
            if (data.success && data.user) {
              console.log('User data retrieved successfully')
              setUser(data.user)
              
              // After successful login, fetch the user's complaints
              return fetchUserComplaints()
            } else {
              console.warn('Missing user data in response')
            }
          })
          .catch(err => {
            console.error('Auth error:', err)
            removeToken() // Clear invalid token
          })
          .finally(() => {
            setLoading(false)
          })
      } else {
        console.log('Invalid token found, removing')
        removeToken()
        setLoading(false)
      }
    } else {
      console.log('No auth token found')
      setLoading(false)
    }
  }, [])
  
  const handleLogout = () => {
    removeToken()
    setUser(null)
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
  <header className="bg-white/80 backdrop-blur-sm border-b border-green-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-green-700 rounded-xl flex items-center justify-center shadow-lg">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">CleanCity</h1>
                <p className="text-sm text-green-600 font-medium">Community Reporting Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                onClick={() => window.location.href = '/report'} 
                variant="secondary" 
                className="gap-2 px-4 py-2 bg-green-100 text-green-700 border-green-200 hover:bg-green-200"
              >
                <Users className="w-4 h-4" />
                View All Reports
              </Button>
              
              <Button
                onClick={() => window.location.href = '/admin'}
                variant="secondary"
                className="bg-blue-100 border-blue-300 text-blue-700 hover:bg-blue-200"
              >
                Admin
              </Button>
              
              {loading ? (
                <div className="flex items-center justify-center px-4">
                  <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : user ? (
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                    <span className="font-medium text-gray-800">Welcome, {user.name}</span>
                    <span className="text-xs text-gray-500">{user.email}</span>
                  </div>
                  <Button
                    onClick={() => window.location.href = '/report'}
                    variant="secondary"
                    className="bg-green-100 border-green-300 text-green-700 hover:bg-green-200"
                  >
                    My Reports
                  </Button>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="border-red-300 text-red-600 hover:bg-red-50"
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <>
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold shadow"
                    type="button"
                    onClick={() => setAuthOpen(true)}
                  >
                    Sign In
                  </Button>
                  <Button
                    className="bg-white border border-green-600 text-green-700 px-4 py-2 rounded-lg font-semibold shadow hover:bg-green-50"
                    type="button"
                    onClick={() => {
                      setAuthOpen(true)
                      // Set isSignUp to true in the modal
                      setTimeout(() => {
                        const signUpBtn = document.querySelector('button[type="button"][variant="link"]') as HTMLButtonElement
                        if (signUpBtn) signUpBtn.click()
                      }, 100)
                    }}
                  >
                    Sign Up
                  </Button>
                </>
              )}
              <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="report" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-green-200 shadow-sm">
            <TabsTrigger
              value="report"
              className="gap-2 data-[state=active]:bg-green-600 data-[state=active]:text-white"
            >
              <Camera className="w-4 h-4" />
              Report Issue
            </TabsTrigger>
            <TabsTrigger
              value="complaints"
              className="gap-2 data-[state=active]:bg-green-600 data-[state=active]:text-white"
            >
              <AlertTriangle className="w-4 h-4" />
              All Reports
            </TabsTrigger>
            <TabsTrigger
              value="leaderboard"
              className="gap-2 data-[state=active]:bg-green-600 data-[state=active]:text-white"
            >
              <Trophy className="w-4 h-4" />
              Leaderboard
            </TabsTrigger>
          </TabsList>

          {/* Report Issue Tab */}
          <TabsContent value="report">
            <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-lg">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-2xl text-gray-900">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Camera className="w-5 h-5 text-green-600" />
                  </div>
                  Report a Dirty Area
                </CardTitle>
                <CardDescription className="text-gray-600 text-base">
                  Help keep our community clean by reporting issues in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitComplaint} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-gray-700 font-medium">
                        Issue Title
                      </Label>
                      <Input
                        id="title"
                        placeholder="Brief description of the issue"
                        value={newComplaint.title}
                        onChange={(e) => setNewComplaint({ ...newComplaint, title: e.target.value })}
                        required
                        className="border-green-200 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-gray-700 font-medium">
                        Location
                      </Label>
                      <Input
                        id="location"
                        placeholder="Street address or landmark"
                        value={newComplaint.location}
                        onChange={(e) => setNewComplaint({ ...newComplaint, location: e.target.value })}
                        required
                        className="border-green-200 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-gray-700 font-medium">
                      Detailed Description
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Provide more details about the issue..."
                      value={newComplaint.description}
                      onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
                      required
                      className="border-green-200 focus:border-green-500 focus:ring-green-500 min-h-[100px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="urgency" className="text-gray-700 font-medium">
                        Urgency Level
                      </Label>
                      <Select
                        value={newComplaint.urgency}
                        onValueChange={(value: "low" | "medium" | "high") =>
                          setNewComplaint({ ...newComplaint, urgency: value })
                        }
                      >
                        <SelectTrigger className="border-green-200 focus:border-green-500 focus:ring-green-500">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">🟢 Low - Can wait a few days</SelectItem>
                          <SelectItem value="medium">🟡 Medium - Should be addressed soon</SelectItem>
                          <SelectItem value="high">🔴 High - Needs immediate attention</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="image" className="text-gray-700 font-medium">
                        Upload Photo
                      </Label>
                      <div className="relative">
                        <Input
                          id="image"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="cursor-pointer border-green-200 focus:border-green-500 focus:ring-green-500"
                        />
                        <Upload className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                      {newComplaint.image && (
                        <p className="text-sm text-green-600 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          Selected: {newComplaint.image.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-6 text-lg font-semibold shadow-lg"
                  >
                    <AlertTriangle className="w-5 h-5" />
                    Submit Report
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Reports Tab */}
          <TabsContent value="complaints">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">Community Reports</h2>
                  <p className="text-gray-600 mt-1">Track and monitor all reported issues</p>
                </div>
                <Badge variant="outline" className="gap-2 px-4 py-2 bg-white/80 border-green-200">
                  <Clock className="w-4 h-4" />
                  {complaints.length} Total Reports
                </Badge>
              </div>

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
                            {complaint.status === "in-progress" ? "IN PROGRESS" : complaint.status.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 mb-4 leading-relaxed">{complaint.description}</p>
                      <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-green-100">
                        <span className="font-medium">Reported by {complaint.reporter}</span>
                        <span>{complaint.date}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard">
            <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-lg">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-2xl text-gray-900">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-yellow-600" />
                  </div>
                  Community Leaderboard
                </CardTitle>
                <CardDescription className="text-gray-600 text-base">
                  Top contributors making our community cleaner
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaderboard.map((user, index) => (
                    <div
                      key={user.id}
                      className={`flex items-center gap-4 p-6 rounded-xl transition-all hover:shadow-md ${
                        index < 3
                          ? "bg-gradient-to-r from-yellow-50 to-green-50 border border-yellow-200"
                          : "bg-gray-50 border border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`text-2xl font-bold ${
                            index === 0
                              ? "text-yellow-600"
                              : index === 1
                                ? "text-gray-500"
                                : index === 2
                                  ? "text-orange-600"
                                  : "text-gray-400"
                          }`}
                        >
                          #{index + 1}
                        </div>
                        <Avatar className="w-12 h-12 border-2 border-white shadow-sm">
                          <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                          <AvatarFallback className="bg-green-100 text-green-700 font-semibold">
                            {user.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg">{user.name}</h3>
                          <p className="text-sm text-gray-600">
                            {user.reports} reports • {user.resolved} resolved
                          </p>
                        </div>
                      </div>
                      <div className="ml-auto flex items-center gap-6">
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <Star className="w-5 h-5 text-yellow-500" />
                            <span className="font-bold text-xl text-gray-900">{user.points}</span>
                          </div>
                          <Progress value={(user.resolved / user.reports) * 100} className="w-24 mt-2" />
                        </div>
                        {index < 3 && (
                          <Badge variant={index === 0 ? "default" : "secondary"} className="text-lg px-3 py-1">
                            {index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
