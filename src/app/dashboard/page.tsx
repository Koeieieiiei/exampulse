"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function DashboardPage() {
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // ดึงข้อมูลประวัติการสอบจาก Database
    async function fetchHistory() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push("/login")
        return
      }
      
      const { data } = await supabase
        .from("quiz_attempts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        
      if (data) {
        // แปลงรูปแบบข้อมูลให้กราฟเอาไปใช้ง่ายๆ
        const formatted = data.map((d, i) => ({
          name: `Attempt ${i + 1}`,
          score: d.total_score
        }))
        setHistory(formatted)
      }
      setLoading(false)
    }
    fetchHistory()
  }, [router])

  if (loading) return <div className="p-8 text-center">Loading Dashboard...</div>

  return (
    <div className="max-w-6xl mx-auto p-4 pt-8">
      <h1 className="text-3xl font-bold mb-8">Your Performance Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* กล่องสรุปสถิติ (Stats Cards) */}
        <div className="bg-card text-card-foreground p-6 rounded-xl border shadow-sm">
          <p className="text-sm text-muted-foreground">Total Quizzes Taken</p>
          <p className="text-4xl font-extrabold mt-2 text-blue-600">{history.length}</p>
        </div>
        <div className="bg-card text-card-foreground p-6 rounded-xl border shadow-sm">
          <p className="text-sm text-muted-foreground">Average Score</p>
          <p className="text-4xl font-extrabold mt-2 text-green-600">
            {history.length > 0 
              ? (history.reduce((acc, curr) => acc + curr.score, 0) / history.length).toFixed(1) 
              : "0"}
          </p>
        </div>
      </div>

      <div className="bg-card text-card-foreground p-6 rounded-xl border shadow-sm h-[400px]">
        <h2 className="text-xl font-semibold mb-6">Score Progression</h2>
        
        {/* กราฟเส้นแสดงพัฒนาการ (Recharts) */}
        {history.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            No quiz history yet. Take a quiz to see your progress!
          </div>
        )}
      </div>
    </div>
  )
}
