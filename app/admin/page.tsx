"use client"

import { useState, useEffect } from "react"
import { getToken, authFetch } from "@/lib/auth"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface User {
  id: number
  name: string
  email: string
}

interface Complaint {
  id: number
  title: string
  description: string
  location: string
  status: string
  userId: number
  createdAt: string
}

export default function AdminDashboard() {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false)
  const [adminPassword, setAdminPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [users, setUsers] = useState<User[]>([])
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const router = useRouter()

  // Check for admin session
  useEffect(() => {
    const adminToken = localStorage.getItem("admin_token")
    if (adminToken) {
      setIsAdminAuthenticated(true)
      fetchData()
    }
  }, [])

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // This would typically validate against a secure admin authentication endpoint
      // For simplicity, we're using a hardcoded password here (not recommended for production)
      if (adminPassword === process.env.NEXT_PUBLIC_ADMIN_PASSWORD || adminPassword === "admin1234") {
        localStorage.setItem("admin_token", "admin-session-token")
        setIsAdminAuthenticated(true)
        fetchData()
      } else {
        setError("Invalid admin password")
      }
    } catch (err) {
      setError("Login failed. Please try again.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // Fetch users data - using normal fetch since this is admin-only
      const usersResponse = await fetch("/api/admin/users", {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("admin_token")}`
        }
      })
      
      if (!usersResponse.ok) {
        throw new Error("Failed to fetch users")
      }
      
      const usersData = await usersResponse.json()
      setUsers(usersData)
      
      // Fetch all complaints
      const complaintsResponse = await fetch("/api/admin/complaints", {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("admin_token")}`
        }
      })
      
      if (!complaintsResponse.ok) {
        throw new Error("Failed to fetch complaints")
      }
      
      const complaintsData = await complaintsResponse.json()
      setComplaints(complaintsData)
    } catch (error) {
      console.error("Error fetching admin data:", error)
      setError("Failed to load admin data")
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem("admin_token")
    setIsAdminAuthenticated(false)
  }

  // Count complaints per user
  const getUserComplaints = (userId: number) => {
    return complaints.filter(complaint => complaint.userId === userId).length
  }

  // Get complaint status statistics
  const getStatusCounts = () => {
    const counts = {
      pending: 0,
      "in-progress": 0,
      resolved: 0,
      total: complaints.length
    }
    
    complaints.forEach(complaint => {
      if (complaint.status in counts) {
        counts[complaint.status as keyof typeof counts]++
      }
    })
    
    return counts
  }

  const stats = getStatusCounts()

  if (loading && !isAdminAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700">Loading admin dashboard...</h2>
        </div>
      </div>
    )
  }

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-20">
        <div className="max-w-md mx-auto">
          <Card className="bg-white/90 backdrop-blur-sm border-green-200 shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-gray-800">Admin Dashboard</CardTitle>
              <CardDescription className="text-center">Enter the admin password to continue</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdminLogin} className="space-y-6">
                <div className="space-y-2">
                  <Input
                    type="password"
                    placeholder="Admin Password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="border-green-200 focus:border-green-500 focus:ring-green-500"
                    required
                  />
                </div>
                
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-center text-sm">
                    {error}
                  </div>
                )}
                
                <Button 
                  type="submit" 
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  disabled={loading}
                >
                  {loading ? 'Authenticating...' : 'Login as Admin'}
                </Button>
              </form>
              
              <div className="mt-6 pt-4 border-t border-gray-200 text-center">
                <Button 
                  variant="link" 
                  onClick={() => router.push("/")}
                  className="text-green-600 hover:text-green-700"
                >
                  Return to Homepage
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage users and complaints</p>
          </div>
          <Button 
            onClick={logout}
            variant="outline"
            className="border-red-300 text-red-600 hover:bg-red-50"
          >
            Logout
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-700">Loading data...</h2>
          </div>
        ) : (
          <>
            {/* Dashboard Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-700">Total Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{users.length}</div>
                </CardContent>
              </Card>
              
              <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-700">Total Complaints</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{stats.total}</div>
                </CardContent>
              </Card>
              
              <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-700">Pending Issues</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-yellow-500">{stats.pending}</div>
                </CardContent>
              </Card>
              
              <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-700">Resolved Issues</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-500">{stats.resolved}</div>
                </CardContent>
              </Card>
            </div>
            
            {/* Users Table */}
            <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-md mb-8">
              <CardHeader>
                <CardTitle className="text-xl text-gray-800">Registered Users</CardTitle>
                <CardDescription>All users and their complaint statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ID
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Name
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Complaints
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-4 whitespace-nowrap text-center text-gray-500">
                            No users found
                          </td>
                        </tr>
                      ) : (
                        users.map(user => (
                          <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">#{user.id}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge className="bg-green-100 text-green-800 text-xs">
                                {getUserComplaints(user.id)} Complaints
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
            
            {/* Complaints Table */}
            <Card className="bg-white/80 backdrop-blur-sm border-green-200 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl text-gray-800">All Complaints</CardTitle>
                <CardDescription>Overview of all submitted issues</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ID
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Title
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Location
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          User ID
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {complaints.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-4 whitespace-nowrap text-center text-gray-500">
                            No complaints found
                          </td>
                        </tr>
                      ) : (
                        complaints.map(complaint => {
                          const user = users.find(u => u.id === complaint.userId)
                          const date = new Date(complaint.createdAt).toLocaleDateString()
                          
                          let statusBadgeClass = ''
                          switch (complaint.status) {
                            case 'pending':
                              statusBadgeClass = 'bg-yellow-100 text-yellow-800'
                              break
                            case 'in-progress':
                              statusBadgeClass = 'bg-blue-100 text-blue-800'
                              break
                            case 'resolved':
                              statusBadgeClass = 'bg-green-100 text-green-800'
                              break
                            default:
                              statusBadgeClass = 'bg-gray-100 text-gray-800'
                          }
                          
                          return (
                            <tr key={complaint.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">#{complaint.id}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">{complaint.title}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-500">{complaint.location}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <Badge className={statusBadgeClass}>
                                  {complaint.status.toUpperCase()}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-500">
                                  #{complaint.userId} {user ? `(${user.name})` : ''}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-500">{date}</div>
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
