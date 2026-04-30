import Link from "next/link";
import { ArrowRight, BrainCircuit, LineChart, Target } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center pt-24 px-4 text-center max-w-5xl mx-auto">
      <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80 mb-6">
        ✨ AI-Powered Exam Preparation
      </div>
      <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
        Master Your Exams with <span className="text-blue-600 dark:text-blue-500">AI Insights</span>
      </h1>
      <p className="text-xl text-muted-foreground mb-10 max-w-2xl">
        Stop guessing what your weaknesses are. Take practice tests, and let our Gemini AI engine analyze your mistakes, identify traps you fall for, and map out your path to success.
      </p>
      
      <div className="flex gap-4 mb-20">
        <Link 
          href="/login" 
          className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8"
        >
          Get Started <ArrowRight className="ml-2 w-4 h-4" />
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-8 text-left w-full">
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
          <BrainCircuit className="w-10 h-10 text-blue-600 mb-4" />
          <h3 className="font-semibold text-lg mb-2">Detailed AI Feedback</h3>
          <p className="text-sm text-muted-foreground">Every attempt is analyzed down to the question tags. Discover if you&apos;re falling for traps or missing easy points.</p>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
          <Target className="w-10 h-10 text-blue-600 mb-4" />
          <h3 className="font-semibold text-lg mb-2">Targeted Weaknesses</h3>
          <p className="text-sm text-muted-foreground">The system figures out exactly which topics you should study next to maximize your score improvements.</p>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
          <LineChart className="w-10 h-10 text-blue-600 mb-4" />
          <h3 className="font-semibold text-lg mb-2">Track Improvement</h3>
          <p className="text-sm text-muted-foreground">Beautiful charts and dashboards track your attempt history, allowing you to see your progression over time.</p>
        </div>
      </div>
    </div>
  );
}
