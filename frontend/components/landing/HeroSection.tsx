import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  TrendingUp,
  Target,
} from "lucide-react";
import Reveal from "@/components/common/Reveal";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-teal-400/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-2 lg:px-8 lg:py-32">
        {/* Left Content */}
        <Reveal direction="left">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Sparkles className="h-4 w-4" />
              Your smarter career journey starts here
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
              Prepare Smarter.
              <span className="block text-emerald-600">Interview Better.</span>
              <span className="block">Get Hired Faster.</span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">
              Build confidence, improve your skills, and prepare for your dream
              job with AI-powered mock interviews, online assessments,
              personalized feedback, and career opportunities.
            </p>

            {/* CTA Buttons */}
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700"
              >
                Start Your Journey
                <ArrowRight className="h-5 w-5" />
              </Link>

              <Link
                href="#features"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-7 py-3.5 font-semibold transition hover:border-emerald-500 hover:text-emerald-600"
              >
                Explore Features
              </Link>
            </div>

            {/* Highlights */}
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                AI-powered preparation
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Personalized feedback
              </span>
            </div>
          </div>
        </Reveal>

        {/* Right Dashboard Preview */}
        <Reveal direction="right" delay={0.2}>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-emerald-400/20 to-teal-500/20 blur-2xl" />

            <div className="relative rounded-3xl border border-border bg-card p-6 shadow-2xl shadow-emerald-950/10 sm:p-8">
              {/* Dashboard Header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Your Interview Dashboard
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    Welcome to TalentAI
                  </h2>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950">
                  <BrainCircuit className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>

              {/* Feature Cards */}
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-950/40">
                  <Target className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />

                  <p className="mt-4 text-3xl font-bold">AI</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Smart Interviews
                  </p>
                </div>

                <div className="rounded-2xl bg-teal-50 p-5 dark:bg-teal-950/40">
                  <ClipboardCheck className="h-6 w-6 text-teal-600 dark:text-teal-400" />

                  <p className="mt-4 text-3xl font-bold">24/7</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Practice Anytime
                  </p>
                </div>
              </div>

              {/* Progress Card */}
              <div className="mt-5 rounded-2xl border border-border p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">Interview Readiness</p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Keep improving your skills
                    </p>
                  </div>

                  <TrendingUp className="h-6 w-6 text-emerald-600" />
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                </div>

                <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                  <span>Practice consistently</span>
                  <span>Illustrative progress</span>
                </div>
              </div>

              {/* Bottom Card */}
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-muted/60 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950">
                  <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>

                <div>
                  <p className="text-sm font-semibold">AI-powered feedback</p>

                  <p className="text-xs text-muted-foreground">
                    Improve with every practice
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
