"use client"

import Link from "next/link"
import { useTheme } from "next-themes"
import { Moon, Sun, MonitorPlay } from "lucide-react"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // ตรวจสอบ session ตอนโหลด
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session)
    })

    // ติดตามการเปลี่ยนแปลง auth state (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <nav className="border-b bg-background">
      <div className="flex h-16 items-center px-4 max-w-6xl mx-auto justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <MonitorPlay className="w-6 h-6 text-blue-600" />
          <span>ExamPulse AI</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm font-medium hover:underline">
            Dashboard
          </Link>
          <Link href="/quiz" className="text-sm font-medium hover:underline">
            Take Quiz
          </Link>

          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-md hover:bg-accent"
            aria-label="Toggle dark mode"
          >
            <Sun className="h-5 w-5 dark:hidden" />
            <Moon className="hidden h-5 w-5 dark:block" />
          </button>

          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="text-sm font-medium bg-destructive text-destructive-foreground px-4 py-2 rounded-md hover:bg-destructive/90"
            >
              Logout
            </button>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
