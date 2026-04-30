import { NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"
import { createClient } from "@supabase/supabase-js"

// สร้าง API สำหรับเรียกใช้ Gemini
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { attemptId, totalQuestions, score, trapFails, shouldGetFails, missedTopics } = body

    if (!attemptId) {
      return NextResponse.json({ error: "Missing attemptId" }, { status: 400 })
    }

    // ดึง JWT จาก Authorization header เพื่อให้ RLS ใน Supabase รู้จักผู้ใช้
    const authHeader = req.headers.get("Authorization")
    const token = authHeader?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // สร้าง Supabase client พร้อม user token เพื่อให้ RLS ทำงานถูกต้อง
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    )

    // Initialize Gemini API
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

    const prompt = `
      You are an expert exam analyzer.
      A student just took a practice test. Here are their performance statistics:
      - Total Score: ${score}/${totalQuestions}
      - Failed Trap Questions (Trick questions they fell for): ${trapFails}
      - Failed "Should-Get" Questions (Basic questions they missed): ${shouldGetFails}
      - Weakest Topics: ${missedTopics.join(", ") || "None"}

      Provide an actionable performance analysis. 
      You MUST respond ONLY with a raw JSON object (without markdown code blocks) using EXACTLY this structure:
      {
        "praise": "1 short encouraging sentence",
        "trap_analysis": "Explain why they might be falling for traps and how to be careful",
        "fundamental_gaps": "Did they miss 'should-get' questions? Give advice on paying attention to basics",
        "next_topic_to_study": "The specific topic they must practice immediately",
        "action_plan": ["step 1", "step 2", "step 3"]
      }
    `

    // ขอ JSON Response จาก Gemini
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    })

    const rawText = response.text || "{}"
    let feedbackJson
    try {
      feedbackJson = JSON.parse(rawText)
    } catch {
      console.error("Gemini returned invalid JSON:", rawText)
      return NextResponse.json({ error: "AI returned invalid response format" }, { status: 502 })
    }

    // บันทึกลง Supabase
    const { error } = await supabase
      .from("analysis_reports")
      .insert({
        attempt_id: attemptId,
        gemini_feedback_json: feedbackJson
      })

    if (error) {
      console.error("Supabase Error saving analysis:", error)
      return NextResponse.json({ error: "Failed to save analysis report to DB" }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: feedbackJson })

  } catch (error: any) {
    console.error("Gemini API Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
