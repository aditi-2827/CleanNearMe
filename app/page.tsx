"use client"

import type React from "react"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { useLanguage } from "@/contexts/language-context"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageSwitcher } from "@/components/language-switcher"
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
import { MapPin, Camera, AlertTriangle, Trophy, Users, Clock, Star, Upload, CheckCircle, LogOut } from "lucide-react"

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
  const { t, language } = useLanguage()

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
    <div className="min-h-screen bg-background dark:bg-slate-950 transition-colors duration-300">
      <header className="sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg dark:shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo Section */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 dark:from-lime-400 dark:to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
                <MapPin className="w-6 h-6 text-white dark:text-slate-950" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">CivicReport</h1>
                <p className="text-xs text-emerald-600 dark:text-lime-400 font-semibold">Community First</p>
              </div>
            </div>

            {/* Right Section: Controls & Auth */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <ThemeToggle />
              
              {/* Language Switcher */}
              <LanguageSwitcher />
              
              {/* Admin Button */}
              <Button
                onClick={() => window.location.href = '/admin'}
                variant="outline"
                size="sm"
                className="hidden sm:flex border-amber-300 dark:border-amber-600 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-slate-800"
              >
                Admin
              </Button>

              {/* Auth Section */}
              {loading ? (
                <div className="flex items-center justify-center px-3">
                  <div className="w-5 h-5 border-2 border-emerald-600 dark:border-lime-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : user ? (
                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex flex-col items-end">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{user.email}</span>
                  </div>
                  <Button
                    onClick={handleLogout}
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 dark:bg-red-900 dark:hover:bg-red-800 text-white gap-1"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('logout')}
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 dark:bg-lime-600 dark:hover:bg-lime-700 text-white font-semibold shadow-md hover:shadow-lg"
                    type="button"
                    size="sm"
                    onClick={() => setAuthOpen(true)}
                  >
                    {t('login')}
                  </Button>
                  <Button
                    className="border-emerald-600 dark:border-lime-600 text-emerald-600 dark:text-lime-400 hover:bg-emerald-50 dark:hover:bg-slate-800 font-semibold"
                    variant="outline"
                    type="button"
                    size="sm"
                    onClick={() => {
                      setAuthOpen(true)
                      setTimeout(() => {
                        const signUpBtn = document.querySelector('button[type="button"][variant="link"]') as HTMLButtonElement
                        if (signUpBtn) signUpBtn.click()
                      }, 100)
                    }}
                  >
                    {t('register')}
                  </Button>
                </div>
              )}
              <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="report" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 p-1 rounded-lg shadow-md">
            <TabsTrigger
              value="report"
              className="gap-2 data-[state=active]:bg-emerald-600 dark:data-[state=active]:bg-lime-600 data-[state=active]:text-white data-[state=active]:shadow-md text-slate-700 dark:text-slate-300"
            >
              <Camera className="w-4 h-4" />
              <span className="hidden sm:inline">{t('newComplaint')}</span>
            </TabsTrigger>
            <TabsTrigger
              value="complaints"
              className="gap-2 data-[state=active]:bg-emerald-600 dark:data-[state=active]:bg-lime-600 data-[state=active]:text-white data-[state=active]:shadow-md text-slate-700 dark:text-slate-300"
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="hidden sm:inline">{t('reports')}</span>
            </TabsTrigger>
            <TabsTrigger
              value="leaderboard"
              className="gap-2 data-[state=active]:bg-emerald-600 dark:data-[state=active]:bg-lime-600 data-[state=active]:text-white data-[state=active]:shadow-md text-slate-700 dark:text-slate-300"
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">{t('leaderboard')}</span>
            </TabsTrigger>
          </TabsList>

          {/* Report Issue Tab */}
          <TabsContent value="report">
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl">
              <CardHeader className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <CardTitle className="flex items-center gap-3 text-3xl text-slate-900 dark:text-slate-100">
                  <div className="w-10 h-10 bg-emerald-100 dark:bg-lime-900 rounded-lg flex items-center justify-center">
                    <Camera className="w-6 h-6 text-emerald-600 dark:text-lime-400" />
                  </div>
                  {t('newComplaint')}
                </CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-400 text-base mt-2">
                  Help keep our community clean by reporting issues in your area
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleSubmitComplaint} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-slate-700 dark:text-slate-300 font-semibold">
                        {t('title')}
                      </Label>
                      <Input
                        id="title"
                        placeholder="Brief description of the issue"
                        value={newComplaint.title}
                        onChange={(e) => setNewComplaint({ ...newComplaint, title: e.target.value })}
                        required
                        className="border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 focus:border-emerald-500 dark:focus:border-lime-400 focus:ring-emerald-500 dark:focus:ring-lime-400"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-slate-700 dark:text-slate-300 font-semibold">
                        {t('location')}
                      </Label>
                      <Input
                        id="location"
                        placeholder="Street address or landmark"
                        value={newComplaint.location}
                        onChange={(e) => setNewComplaint({ ...newComplaint, location: e.target.value })}
                        required
                        className="border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 focus:border-emerald-500 dark:focus:border-lime-400 focus:ring-emerald-500 dark:focus:ring-lime-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-slate-700 dark:text-slate-300 font-semibold">
                      {t('description')}
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Provide more details about the issue..."
                      value={newComplaint.description}
                      onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
                      required
                      className="border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 focus:border-emerald-500 dark:focus:border-lime-400 focus:ring-emerald-500 dark:focus:ring-lime-400 min-h-[120px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="urgency" className="text-slate-700 dark:text-slate-300 font-semibold">
                        {t('urgency')}
                      </Label>
                      <Select
                        value={newComplaint.urgency}
                        onValueChange={(value: "low" | "medium" | "high") =>
                          setNewComplaint({ ...newComplaint, urgency: value })
                        }
                      >
                        <SelectTrigger className="border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 focus:border-emerald-500 dark:focus:border-lime-400 focus:ring-emerald-500 dark:focus:ring-lime-400">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                          <SelectItem value="low" className="dark:text-slate-100">🟢 {t('low')} - Can wait a few days</SelectItem>
                          <SelectItem value="medium" className="dark:text-slate-100">🟡 {t('medium')} - Should be addressed soon</SelectItem>
                          <SelectItem value="high" className="dark:text-slate-100">🔴 {t('high')} - Needs immediate attention</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="image" className="text-slate-700 dark:text-slate-300 font-semibold">
                        {t('uploadImage')}
                      </Label>
                      <div className="relative">
                        <Input
                          id="image"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="cursor-pointer border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                        <Upload className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                      {newComplaint.image && (
                        <p className="text-sm text-emerald-600 dark:text-lime-400 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          Selected: {newComplaint.image.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 dark:from-lime-600 dark:to-emerald-600 hover:from-emerald-700 hover:to-emerald-800 dark:hover:from-lime-700 dark:hover:to-emerald-700 text-white py-6 text-lg font-semibold shadow-lg hover:shadow-xl"
                  >
                    <AlertTriangle className="w-5 h-5" />
                    {t('submitComplaint')}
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
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Community {t('reports')}</h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-2">Track and monitor all reported issues</p>
                </div>
                <Badge variant="outline" className="gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  <Clock className="w-4 h-4" />
                  {complaints.length} {t('reports')}
                </Badge>
              </div>

              <div className="grid gap-6">
                {complaints.length > 0 ? (
                  complaints.map((complaint) => (
                    <Card
                      key={complaint.id}
                      className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-md hover:shadow-lg dark:hover:shadow-xl transition-shadow"
                    >
                      <CardHeader className="pb-4 border-b border-slate-200 dark:border-slate-800">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-xl text-slate-900 dark:text-slate-100">{complaint.title}</CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-2 text-slate-600 dark:text-slate-400">
                              <MapPin className="w-4 h-4 text-emerald-600 dark:text-lime-400" />
                              {complaint.location}
                            </CardDescription>
                          </div>
                          <div className="flex gap-2">
                            <Badge className={`${getUrgencyColor(complaint.urgency)} font-medium`}>
                              {complaint.urgency === "high" ? "🔴" : complaint.urgency === "medium" ? "🟡" : "🟢"}{" "}
                              {t(complaint.urgency as any)}
                            </Badge>
                            <Badge className={`${getStatusColor(complaint.status)} font-medium`}>
                              {t(complaint.status as any)}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <p className="text-slate-700 dark:text-slate-300 mb-4 leading-relaxed">{complaint.description}</p>
                        <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200 dark:border-slate-800">
                          <span className="font-medium">{t('reporter')}: {complaint.reporter}</span>
                          <span>{complaint.date}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                    <CardContent className="pt-12 pb-12 text-center">
                      <p className="text-slate-500 dark:text-slate-400 text-lg">{t('noComplaints')}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard">
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl">
              <CardHeader className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <CardTitle className="flex items-center gap-3 text-3xl text-slate-900 dark:text-slate-100">
                  <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900 rounded-lg flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  {t('leaderboard')}
                </CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-400 text-base mt-2">
                  Top contributors making our community cleaner
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {leaderboard.map((user, index) => (
                    <div
                      key={user.id}
                      className={`flex items-center gap-4 p-6 rounded-xl transition-all hover:shadow-md ${
                        index < 3
                          ? "bg-gradient-to-r from-amber-50 to-emerald-50 dark:from-amber-950 dark:to-slate-800 border border-amber-200 dark:border-amber-900"
                          : "bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`text-2xl font-bold ${
                            index === 0
                              ? "text-amber-600 dark:text-amber-400"
                              : index === 1
                                ? "text-slate-500 dark:text-slate-400"
                                : index === 2
                                  ? "text-orange-600 dark:text-orange-400"
                                  : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          #{index + 1}
                        </div>
                        <Avatar className="w-12 h-12 border-2 border-white dark:border-slate-700 shadow-sm">
                          <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                          <AvatarFallback className="bg-emerald-100 dark:bg-lime-900 text-emerald-700 dark:text-lime-300 font-semibold">
                            {user.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-lg">{user.name}</h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {user.reports} {t('reportsCount')} • {user.resolved} {t('resolvedCount')}
                          </p>
                        </div>
                      </div>
                      <div className="ml-auto flex items-center gap-6">
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <Star className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                            <span className="font-bold text-xl text-slate-900 dark:text-slate-100">{user.points}</span>
                          </div>
                          <Progress value={(user.resolved / user.reports) * 100} className="w-24 mt-2" />
                        </div>
                        {index < 3 && (
                          <Badge variant="secondary" className="text-lg px-3 py-1 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200">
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
