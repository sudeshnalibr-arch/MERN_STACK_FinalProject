import Link from "next/link";
import { BrainCircuit, Code2, BriefcaseBusiness, Mail } from "lucide-react";
import { Suspense } from "react";
import { connection } from "next/server";

async function Copyright() {
  await connection();

  return <p>© {new Date().getFullYear()} TalentAI. All rights reserved.</p>;
}

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <BrainCircuit className="h-6 w-6" />
              </div>

              <span className="text-2xl font-bold">
                Talent<span className="text-emerald-600">AI</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-muted-foreground">
              Your intelligent career companion. Prepare smarter, improve your
              skills, and move confidently toward your professional goals.
            </p>

            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border transition hover:border-emerald-500 hover:text-emerald-600"
              >
                <Code2 className="h-4 w-4" />
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border transition hover:border-emerald-500 hover:text-emerald-600"
              >
                <BriefcaseBusiness className="h-4 w-4" />
              </a>

              <a
                href="mailto:contact@talentai.example"
                aria-label="Email"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border transition hover:border-emerald-500 hover:text-emerald-600"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="font-semibold">Platform</h3>

            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/#features"
                  className="transition hover:text-emerald-600"
                >
                  Features
                </Link>
              </li>

              <li>
                <Link
                  href="/mock-interview"
                  className="transition hover:text-emerald-600"
                >
                  AI Mock Interviews
                </Link>
              </li>

              <li>
                <Link
                  href="/assessments"
                  className="transition hover:text-emerald-600"
                >
                  Assessments
                </Link>
              </li>

              <li>
                <Link
                  href="/jobs"
                  className="transition hover:text-emerald-600"
                >
                  Job Opportunities
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold">Quick Links</h3>

            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/about"
                  className="transition hover:text-emerald-600"
                >
                  About Us
                </Link>
              </li>

              <li>
                <Link
                  href="/login"
                  className="transition hover:text-emerald-600"
                >
                  Sign In
                </Link>
              </li>

              <li>
                <Link
                  href="/register"
                  className="transition hover:text-emerald-600"
                >
                  Create Account
                </Link>
              </li>

              <li>
                <Link
                  href="/#how-it-works"
                  className="transition hover:text-emerald-600"
                >
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold">Get in Touch</h3>

            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              Have questions or suggestions? We'd love to hear from you.
            </p>

            <a
              href="mailto:contact@talentai.example"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              <Mail className="h-4 w-4" />
              Contact Us
            </a>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Suspense fallback={<p>© TalentAI. All rights reserved.</p>}>
            <Copyright />
          </Suspense>

          <div className="flex gap-6">
            <Link href="/privacy" className="transition hover:text-emerald-600">
              Privacy Policy
            </Link>

            <Link href="/terms" className="transition hover:text-emerald-600">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
