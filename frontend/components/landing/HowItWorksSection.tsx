
const steps = [
  {
    number: "01",
    title: "Create Your Account",
    description:
      "Register on TalentAI and complete your professional profile with your skills and experience.",
  },
  {
    number: "02",
    title: "Practice with AI",
    description:
      "Take AI-powered mock interviews and skill-based assessments to prepare for real interviews.",
  },
  {
    number: "03",
    title: "Track Your Progress",
    description:
      "Review personalized feedback, understand your strengths, and improve your performance.",
  },
  {
    number: "04",
    title: "Explore Opportunities",
    description:
      "Discover suitable job openings, apply for positions, and move forward in your career.",
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">

{/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-emerald-600">
            Simple Process
          </span>

<h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Your Journey to Career Success
          </h2>

<p className="mt-5 text-muted-foreground">
            Four simple steps to prepare, improve, and move forward
            with confidence.
          </p>
        </div>

{/* Steps */}
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.number}
              className="relative rounded-2xl border border-border bg-card p-7 transition hover:-translate-y-1 hover:border-emerald-500 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-lg font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                {step.number}
              </div>

<h3 className="mt-6 text-lg font-bold">
                {step.title}
              </h3>

<p className="mt-3 text-sm leading-7 text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
