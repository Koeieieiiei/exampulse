"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { ShieldAlert, Sparkles, AlertCircle, BookOpen } from "lucide-react"

export default function ResultsPage() {
  const params = useParams()
  const router = useRouter()
  const attemptId = params.attemptId as string

  const [score, setScore] = useState<number>(0)
  const [analysis, setAnalysis] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchResults() {
      // 0. ตรวจสอบ auth ก่อนดึงข้อมูล
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push("/login")
        return
      }

      // 1. ดึงคะแนน
      const { data: attempt } = await supabase
        .from("quiz_attempts")
        .select("total_score")
        .eq("id", attemptId)
        .single()

      if (attempt) setScore(attempt.total_score)

      // 2. ดึงบทวิเคราะห์จาก Gemini ที่ถูกเซพลงตาราง analysis_reports
      const { data: report } = await supabase
        .from("analysis_reports")
        .select("gemini_feedback_json")
        .eq("attempt_id", attemptId)
        .single()

      if (report) {
        setAnalysis(report.gemini_feedback_json)
      }

      setLoading(false)
    }

    if (attemptId) fetchResults()
  }, [attemptId, router])

  if (loading) return <div className="p-8 text-center">Loading AI analysis...</div>

  return (
    <div className="max-w-4xl mx-auto p-4 pt-12">
      <div className="flex flex-col items-center justify-center mb-12 text-center">
        <h1 className="text-3xl font-extrabold mb-2">Quiz Results</h1>
        <div className="bg-primary/10 text-primary text-6xl font-black rounded-full w-32 h-32 flex items-center justify-center border-4 border-primary">
          {score}
        </div>
        <p className="mt-4 text-muted-foreground">Great job finishing the quiz!</p>
      </div>

      {!analysis ? (
        <div className="bg-destructive/10 p-4 rounded-xl text-destructive border border-destructive text-center">
          Failed to load AI Analysis. Please try again.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-card text-card-foreground p-6 rounded-xl border border-blue-200 dark:border-blue-900 shadow-md">
             <div className="flex items-center gap-2 mb-4">
               <Sparkles className="w-6 h-6 text-blue-600" />
               <h2 className="text-xl font-bold">AI Feedback from Gemini</h2>
             </div>
             <p className="text-lg italic font-medium">"{analysis.praise}"</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
             <div className="bg-card text-card-foreground p-6 rounded-xl border">
               <div className="flex items-center gap-2 font-semibold text-orange-600 mb-3">
                 <ShieldAlert className="w-5 h-5" />
                 Trap Analysis
               </div>
               <p className="text-sm">{analysis.trap_analysis}</p>
             </div>
             
             <div className="bg-card text-card-foreground p-6 rounded-xl border">
               <div className="flex items-center gap-2 font-semibold text-red-600 mb-3">
                 <AlertCircle className="w-5 h-5" />
                 Fundamental Gaps
               </div>
               <p className="text-sm">{analysis.fundamental_gaps}</p>
             </div>
          </div>

          <div className="bg-card text-card-foreground p-6 rounded-xl border">
            <div className="flex items-center gap-2 font-semibold text-green-600 mb-3">
               <BookOpen className="w-5 h-5" />
               Action Plan & Next Topic: {analysis.next_topic_to_study}
            </div>
            <ul className="list-disc pl-5 space-y-2 mt-4 text-sm bg-accent/50 p-4 rounded-md">
               {Array.isArray(analysis.action_plan) && analysis.action_plan.map((step: string, i: number) => (
                 <li key={i}>{step}</li>
               ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-12 flex justify-center gap-4">
         <button onClick={() => router.push("/dashboard")} className="px-6 py-2 border rounded-md hover:bg-accent font-medium">
           View Dashboard
         </button>
         <button onClick={() => router.push("/quiz")} className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 font-medium">
           Take Another Quiz
         </button>
      </div>
    </div>
  )
}
