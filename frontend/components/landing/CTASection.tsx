// import Link from "next/link";
// import { ArrowRight, BrainCircuit } from "lucide-react";
// import Reveal from "@/components/common/Reveal";

// export default function CTASection() {
//   return (
//     <Reveal direction="up">
//       <section id="about" className="px-6 pb-24 lg:px-8">
//         <div className="ai-banner mx-auto max-w-7xl overflow-hidden rounded-3xl px-8 py-16 text-center text-white sm:px-16">
//           <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
//             <BrainCircuit className="h-8 w-8" />
//           </div>

//           <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-bold sm:text-4xl">
//             Ready to Take the Next Step in Your Career?
//           </h2>

//           <p className="mx-auto mt-5 max-w-xl leading-7 text-white/80">
//             Start preparing with TalentAI and turn your interview goals into
//             real career opportunities.
//           </p>

//           <Link
//             href="/register"
//             className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-emerald-700 transition hover:bg-emerald-50"
//           >
//             Create Your Account
//             <ArrowRight className="h-5 w-5" />
//           </Link>
//         </div>
//       </section>
//     </Reveal>
//   );
// }



import Link from "next/link";
import { ArrowRight, BrainCircuit } from "lucide-react";
import Reveal from "@/components/common/Reveal";

export default function CTASection() {
  return (
    <Reveal direction="up">
      <section id="about" className="px-6 pb-24 lg:px-8">
        <div className="ai-banner mx-auto max-w-7xl overflow-hidden rounded-3xl px-8 py-16 text-center sm:px-16">

          {/* Icon */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/60">
            <BrainCircuit className="h-8 w-8 text-emerald-700 dark:text-emerald-300" />
          </div>

          {/* Heading */}
          <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
            Ready to Take the Next Step in Your Career?
          </h2>

          {/* Description */}
          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-700 dark:text-emerald-50">
            Start preparing with TalentAI and turn your interview goals into
            real career opportunities.
          </p>

          {/* CTA Button */}
          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-emerald-800 shadow-sm transition hover:-translate-y-1 hover:bg-emerald-50 hover:shadow-md dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
          >
            Create Your Account
            <ArrowRight className="h-5 w-5" />
          </Link>

        </div>
      </section>
    </Reveal>
  );
}
