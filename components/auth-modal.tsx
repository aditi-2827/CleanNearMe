"use client"

import { useState, useRef, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function AuthModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    setError("")
    setSuccess("")
    if (formRef.current) {
      formRef.current.reset()
    }
  }, [isSignUp])

  useEffect(() => {
    if (open) {
      setError("")
      setSuccess("")
      setLoading(false)
      if (formRef.current) {
        formRef.current.reset()
      }
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)
    
    try {
      const form = e.currentTarget
      const formData = new FormData(form)
      const data = Object.fromEntries(formData.entries())
      const endpoint = isSignUp ? "/api/auth/signup" : "/api/auth/signin"
      
      console.log(`Submitting to ${endpoint}:`, 
        JSON.stringify({
          ...data,
          password: data.password ? "********" : undefined
        })
      )
      
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        cache: "no-store" // Prevent caching
      })
      
      // Check if response is JSON before parsing
      const contentType = res.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        console.error("Non-JSON response received:", await res.text())
        setError("Server error: Unexpected response format")
        setLoading(false)
        return
      }
      
      let result
      try {
        result = await res.json()
        console.log("Response:", res.status, result)
      } catch (jsonError) {
        console.error("JSON parse error:", jsonError)
        setError("Failed to parse server response")
        setLoading(false)
        return
      }
      
      if (!res.ok) {
        setError(result?.error || "Something went wrong")
        setLoading(false)
        return
      }
      
      setSuccess(result.message || (isSignUp ? "Account created successfully!" : "Signed in successfully!"))
      form.reset()
      
      if (result.token) {
        localStorage.setItem("auth_token", result.token)
        console.log("Token stored in localStorage")
      }
      
      if (isSignUp) {
        setTimeout(() => {
          setIsSignUp(false)
          setSuccess("")
        }, 2000)
      } else {
        setTimeout(() => {
          onOpenChange(false)
          window.location.reload()
        }, 1500)
      }
    } catch (err) {
      console.error("Auth error:", err)
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{isSignUp ? "Sign Up" : "Sign In"}</DialogTitle>
          <DialogDescription>
            {isSignUp ? "Create a new account to report and track issues." : "Sign in to your account."}
          </DialogDescription>
        </DialogHeader>
        
        {error && (
          <Alert variant="destructive" className="bg-red-50 border-red-200">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {success && (
          <Alert className="bg-green-50 border-green-200">
            <AlertDescription className="text-green-600 font-medium">{success}</AlertDescription>
          </Alert>
        )}
        
        <form className="space-y-4 py-2" onSubmit={handleSubmit} ref={formRef}>
          {isSignUp && (
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                name="name" 
                placeholder="John Doe" 
                required 
                disabled={loading} 
                className="focus:ring-2 focus:ring-offset-1"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input 
              id="email" 
              name="email" 
              type="email" 
              placeholder="you@example.com" 
              required 
              disabled={loading}
              className="focus:ring-2 focus:ring-offset-1"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              name="password" 
              type="password" 
              placeholder="••••••••" 
              required 
              minLength={6}
              disabled={loading}
              className="focus:ring-2 focus:ring-offset-1" 
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full mt-4" 
            disabled={loading}
            size="lg"
          >
            {loading ? "Processing..." : isSignUp ? "Create Account" : "Sign In"}
          </Button>
        </form>
        
        <div className="flex justify-center items-center mt-4 pt-2 border-t text-sm text-muted-foreground">
          {isSignUp ? "Already have an account? " : "Don't have an account? "}
          <Button 
            variant="link" 
            type="button" 
            onClick={() => setIsSignUp(!isSignUp)}
            className="ml-1 p-0 h-auto font-semibold"
            disabled={loading}
          >
            {isSignUp ? "Sign In" : "Sign Up"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
