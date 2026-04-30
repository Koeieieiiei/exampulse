# ExamPulse AI

แอปพลิเคชันฝึกทำข้อสอบที่ขับเคลื่อนด้วย AI ผู้ใช้ทำแบบทดสอบและได้รับการวิเคราะห์ผลแบบส่วนตัวโดย Google Gemini AI

## เทคโนโลยีที่ใช้

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Database & Auth:** Supabase (PostgreSQL + Row Level Security)
- **AI:** Google Gemini 2.5 Flash
- **Styling:** Tailwind CSS v4, next-themes (dark mode)
- **Deployment:** AWS Amplify

## ฟีเจอร์

- สมัครสมาชิก / เข้าสู่ระบบ / ออกจากระบบ (Supabase Auth)
- แบบทดสอบ 10 ข้อที่ดึงมาจากฐานข้อมูล
- วิเคราะห์ผลด้วย AI (คะแนน, หัวข้อที่อ่อน, คำถามหลอก)
- Dashboard แสดงประวัติและกราฟผลการทำข้อสอบ
- ปุ่มสลับ Dark Mode

## ความต้องการก่อนติดตั้ง

- Node.js 18 ขึ้นไป
- โปรเจกต์ [Supabase](https://supabase.com)
- API Key จาก [Google AI Studio](https://aistudio.google.com) (Gemini)

## วิธีติดตั้งและรัน

**1. Clone โปรเจกต์**

```bash
git clone https://github.com/Koeieieiiiei/exampulse.git
cd exampulse
```

**2. ติดตั้ง dependencies**

```bash
npm install
```

**3. สร้างไฟล์ environment**

สร้างไฟล์ `.env.local` ที่ root ของโปรเจกต์ แล้วใส่ค่าดังนี้:

```
NEXT_PUBLIC_SUPABASE_URL=url_ของ_supabase_project
NEXT_PUBLIC_SUPABASE_ANON_KEY=anon_key_ของ_supabase
GEMINI_API_KEY=api_key_ของ_gemini
```

**4. ตั้งค่าฐานข้อมูล**

นำ SQL ในไฟล์ `schema.sql` ไปรันใน Supabase SQL Editor เพื่อสร้างตารางที่จำเป็น

**5. รัน development server**

```bash
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) ในเบราว์เซอร์

## Environment Variables

| ตัวแปร | คำอธิบาย |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL ของ Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon public key ของ Supabase |
| `GEMINI_API_KEY` | API Key ของ Google Gemini |

> **สำคัญ:** ห้าม commit ไฟล์ `.env.local` ขึ้น GitHub เด็ดขาด ไฟล์นี้ถูก ignore ไว้ใน `.gitignore` อยู่แล้ว
