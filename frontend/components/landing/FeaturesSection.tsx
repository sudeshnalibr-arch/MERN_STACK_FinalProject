import {
  BrainCircuit,
  BriefcaseBusiness,
  ClipboardCheck,
  MessageSquare,
  Video,
  TrendingUp,
} from "lucide-react";
import Reveal from "@/components/common/Reveal";

const features = [
  {
    icon: BrainCircuit,
    title: "AI Mock Interviews",
    description:
      "Practice realistic interviews with AI-generated questions and intelligent feedback.",
  },
  {
    icon: ClipboardCheck,
    title: "Online Assessments",
    description:
      "Evaluate your technical knowledge through structured tests and skill assessments.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Job Opportunities",
    description:
      "Explore job openings, apply for positions, and track your applications.",
  },
  {
    icon: Video,
    title: "Interview Management",
    description:
      "Schedule interviews, manage interview sessions, and review your performance.",
  },
  {
    icon: MessageSquare,
    title: "Real-time Communication",
    description:
      "Connect with recruiters and interviewers through real-time messaging.",
  },
  {
    icon: TrendingUp,
    title: "Performance Analytics",
    description:
      "Understand your strengths and weaknesses with detailed performance insights.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="border-y border-border bg-muted/30 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-emerald-600">
            Platform Features
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything You Need to Succeed
          </h2>

          <p className="mt-5 leading-7 text-muted-foreground">
            A complete platform to prepare for interviews, demonstrate your
            abilities, and connect with career opportunities.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <Reveal key={feature.title} delay={index * 0.12}>
                <div
                  key={feature.title}
                  className="dashboard-card group rounded-2xl border border-border bg-card p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex h-13 w-13 items-center justify-center rounded-xl bg-emerald-100 transition group-hover:bg-emerald-600 dark:bg-emerald-950 dark:group-hover:bg-emerald-600">
                    <Icon className="h-6 w-6 text-emerald-600 transition group-hover:text-white dark:text-emerald-400" />
                  </div>

                  <h3 className="mt-6 text-lg font-bold">{feature.title}</h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
