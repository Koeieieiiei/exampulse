"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

type Question = {
  id: string
  content: string
  options: string[]
  correct_index: number
  difficulty_tag: string
  topic_tag: string
  trap_tag: boolean
  should_get: boolean
}

export default function QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [userId, setUserId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [loadingQuestions, setLoadingQuestions] = useState(true)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.push("/login")
      else setUserId(user.id)
    })
  }, [router])

  useEffect(() => {
    async function fetchQuestions() {
      const { data, error } = await supabase
        .from("questions")
        .select("*")
        .order("created_at", { ascending: true })

      if (error) {
        alert("Failed to load questions: " + error.message)
        return
      }

      if (data) {
        setQuestions(data.map(q => ({
          ...q,
          options: Array.isArray(q.options) ? q.options : JSON.parse(q.options)
        })))
      }
      setLoadingQuestions(false)
    }
    fetchQuestions()
  }, [])

  const handleSelectOption = (index: number) => {
    setAnswers(prev => ({
      ...prev,
      [questions[currentQuestionIdx].id]: index
    }))
  }

  const handleSubmit = async () => {
    if (!userId) return
    setSubmitting(true)

    let score = 0
    let trapFails = 0
    let shouldGetFails = 0
    let missedTopics: string[] = []

    questions.forEach(q => {
      const selectedIdx = answers[q.id]
      const isCorrect = selectedIdx === q.correct_index

      if (isCorrect) score++
      else {
        if (q.trap_tag) trapFails++
        if (q.should_get) shouldGetFails++
        if (!missedTopics.includes(q.topic_tag)) missedTopics.push(q.topic_tag)
      }
    })

    try {
      // 1. Insert quiz attempt
      const { data: attempt, error: attemptError } = await supabase
        .from("quiz_attempts")
        .insert({ user_id: userId, total_score: score })
        .select("id")
        .single()

      if (attemptError) throw attemptError

      // 2. Insert individual answers
      const answerRows = questions.map(q => ({
        attempt_id: attempt.id,
        question_id: q.id,
        selected_index: answers[q.id] ?? -1,
        is_correct: answers[q.id] === q.correct_index
      }))

      const { error: answersError } = await supabase
        .from("attempt_answers")
        .insert(answerRows)

      if (answersError) throw answersError

      // 3. Get JWT for API route
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error("No active session")

      // 4. Send to Gemini for analysis
      const payload = {
        attemptId: attempt.id,
        totalQuestions: questions.length,
        score,
        trapFails,
        shouldGetFails,
        missedTopics
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) throw new Error("Failed to analyze data")

      router.push(`/results/${attempt.id}`)

    } catch (err: any) {
      alert("Error saving quiz: " + err.message)
      setSubmitting(false)
    }
  }

  if (!userId || loadingQuestions) return <div className="p-8 text-center">Loading...</div>
  if (questions.length === 0) return <div className="p-8 text-center">No questions found.</div>

  const currentQ = questions[currentQuestionIdx]
  const hasAnsweredAll = Object.keys(answers).length === questions.length

  return (
    <div className="max-w-3xl mx-auto p-4 pt-12">
      <div className="mb-8 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Practice Quiz</h1>
        <span className="text-sm text-muted-foreground">
          Question {currentQuestionIdx + 1} of {questions.length}
        </span>
      </div>

      <div className="bg-card text-card-foreground border rounded-xl p-6 shadow-sm mb-6">
        <h2 className="text-xl font-medium mb-6">{currentQ.content}</h2>

        <div className="space-y-3">
          {currentQ.options.map((opt, i) => {
            const isSelected = answers[currentQ.id] === i
            return (
              <button
                key={i}
                onClick={() => handleSelectOption(i)}
                className={`w-full text-left p-4 rounded-lg border transition-colors ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                    : "hover:border-primary hover:bg-accent"
                }`}
              >
                {opt}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          disabled={currentQuestionIdx === 0 || submitting}
          onClick={() => setCurrentQuestionIdx(prev => prev - 1)}
          className="px-4 py-2 border rounded hover:bg-accent disabled:opacity-50"
        >
          Previous
        </button>

        {currentQuestionIdx < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQuestionIdx(prev => prev + 1)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            Next
          </button>
        ) : (
          <button
            disabled={!hasAnsweredAll || submitting}
            onClick={handleSubmit}
            className={`px-6 py-2 rounded font-bold ${
              submitting
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            {submitting ? "Analyzing by AI..." : "Submit to AI"}
          </button>
        )}
      </div>
    </div>
  )
}
