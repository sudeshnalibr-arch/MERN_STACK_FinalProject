"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

import {
  BrainCircuit,
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  FileText,
  Brain,
  CalendarDays,
  MessageCircle,
  Bell,
  ChartNoAxesCombined,
  Settings,
  UserRound,
  ClipboardCheck,
  X,
  LogOut,
  TrendingUp,
  MonitorSmartphone,
  MessageSquareText,
} from "lucide-react";

// --------------------------------------------------
// 1. User roles
// --------------------------------------------------

export type UserRole = "candidate" | "recruiter" | "interviewer" | "admin";

// --------------------------------------------------
// 2. Component props
// --------------------------------------------------

type SidebarProps = {
  role: UserRole;
  isOpen?: boolean;
  onClose?: () => void;
  onSignOut?: () => void;
};

// --------------------------------------------------
// 3. Navigation types
// --------------------------------------------------

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type NavigationGroup = {
  title: string;
  items: NavigationItem[];
};

// --------------------------------------------------
// 4. Role-based dashboard routes
// --------------------------------------------------

const dashboardRoutes: Record<UserRole, string> = {
  candidate: "/candidate",
  recruiter: "/recruiter",
  interviewer: "/interviewer",
  admin: "/admin",
};

// --------------------------------------------------
// 5. Role-based navigation configuration
// --------------------------------------------------

const navigationByRole: Record<UserRole, NavigationGroup[]> = {
  // ================================================
  // CANDIDATE NAVIGATION
  // ================================================

  candidate: [
    {
      title: "WORKSPACE",
      items: [
        {
          label: "Overview",
          href: "/candidate",
          icon: LayoutDashboard,
        },
        {
          label: "Find Jobs",
          href: "/candidate/jobs",
          icon: BriefcaseBusiness,
        },
        {
          label: "My Applications",
          href: "/candidate/applications",
          icon: FileText,
        },
      ],
    },

    {
      title: "INTERVIEW PREPARATION",
      items: [
        {
          label: "AI Mock Interviews",
          href: "/candidate/mock-interviews",
          icon: Brain,
        },
        {
          label: "Assessments",
          href: "/candidate/assessments",
          icon: ClipboardCheck,
        },
        {
          label: "My Interviews",
          href: "/candidate/interviews",
          icon: CalendarDays,
        },
      ],
    },

    {
      title: "PROGRESS",
      items: [
        {
          label: "My Progress",
          href: "/analytics",
          icon: TrendingUp,
        },
      ],
    },

    {
      title: "COMMUNICATION",
      items: [
        {
          label: "Interview Feedback",
          href: "/candidate/interviewFeedback",
          icon: MessageSquareText,
        },

        {
          label: "Messages",
          href: "/chat",
          icon: MessageCircle,
        },
        {
          label: "Notifications",
          href: "/notifications",
          icon: Bell,
        },
      ],
    },

    {
      title: "ACCOUNT",
      items: [
        {
          label: "My Resume",
          href: "/candidate/resumes",
          icon: FileText,
        },

        {
          label: "My Profile",
          href: "/profile",
          icon: UserRound,
        },
        {
          label: "Settings",
          href: "/settings",
          icon: Settings,
        },
        {
          label: "Active Sessions",
          href: "/active-sessions",
          icon: MonitorSmartphone,
        },
      ],
    },
  ],

  // ================================================
  // RECRUITER NAVIGATION
  // ================================================

  recruiter: [
    {
      title: "WORKSPACE",
      items: [
        {
          label: "Overview",
          href: "/recruiter",
          icon: LayoutDashboard,
        },
        {
          label: "Manage Jobs",
          href: "/recruiter/jobs",
          icon: BriefcaseBusiness,
        },
        {
          label: "Candidates",
          href: "/candidates",
          icon: Users,
        },
        {
          label: "Resumes",
          href: "/resumes",
          icon: FileText,
        },
        {
          label: "Applications",
          href: "/recruiter/applications",
          icon: FileText,
        },
      ],
    },

    {
      title: "RECRUITMENT",
      items: [
        {
          label: "Interviews",
          href: "/recruiter/interviews",
          icon: CalendarDays,
        },
        {
          label: "Assessments",
          href: "/recruiter/assessments",
          icon: ClipboardCheck,
        },
        {
          label: "Messages",
          href: "/chat",
          icon: MessageCircle,
        },

        {
          label: "Interview Feedback",
          href: "/recruiter/interviewFeedback",
          icon:  MessageSquareText,
        }
      ],
    },

    {
      title: "INSIGHTS",
      items: [
        {
          label: "Hiring Analytics",
          href: "/analytics",
          icon: ChartNoAxesCombined,
        },
        {
          label: "Notifications",
          href: "/notifications",
          icon: Bell,
        },
      ],
    },

    {
      title: "ACCOUNT",
      items: [
        {
          label: "My Profile",
          href: "/profile",
          icon: UserRound,
        },
        {
          label: "Settings",
          href: "/settings",
          icon: Settings,
        },
        {
          label: "Active Sessions",
          href: "/active-sessions",
          icon: MonitorSmartphone,
        },
      ],
    },
  ],

  // ================================================
  // INTERVIEWER NAVIGATION
  // ================================================

  interviewer: [
    {
      title: "WORKSPACE",
      items: [
        {
          label: "Overview",
          href: "/interviewer",
          icon: LayoutDashboard,
        },
        {
          label: "Assigned Interviews",
          href: "/interviewer/interviews",
          icon: CalendarDays,
        },
        // {
        //   label: "Assessments",
        //   href: "/assessments",
        //   icon: ClipboardCheck,
        // },
      ],
    },

    {
      title: "EVALUATION",
      items: [
        {
          label: "Interview Analytics",
          href: "/analytics",
          icon: ChartNoAxesCombined,
        },
      ],
    },

    {
      title: "COMMUNICATION",
      items: [
        {
          label: "Messages",
          href: "/chat",
          icon: MessageCircle,
        },
        {
          label: "Interview feedback",
          href: "/interviewer/interviewFeedback",
          icon: MessageSquareText,
        },
        {
          label: "Notifications",
          href: "/notifications",
          icon: Bell,
        },
      ],
    },

    {
      title: "ACCOUNT",
      items: [
        {
          label: "My Profile",
          href: "/profile",
          icon: UserRound,
        },
        {
          label: "Settings",
          href: "/settings",
          icon: Settings,
        },
        {
          label: "Active Sessions",
          href: "/active-sessions",
          icon: MonitorSmartphone,
        },
      ],
    },
  ],

  // ================================================
  // ADMIN NAVIGATION
  // ================================================

  admin: [
    {
      title: "ADMINISTRATION",
      items: [
        {
          label: "Overview",
          href: "/admin",
          icon: LayoutDashboard,
        },
        {
          label: "User Management",
          href: "/users",
          icon: Users,
        },
        {
          label: "Job Management",
          href: "/admin/jobs",
          icon: BriefcaseBusiness,
        },
        {
          label: "All Applications",
          href: "/admin/applications",
          icon: FileText,
        },
        {
          label: "Candidates",
          href: "/candidates",
          icon: UserRound,
        },
        {
          label: "Resumes",
          href: "/resumes",
          icon: FileText,
        },
      ],
    },

    {
      title: "PLATFORM MANAGEMENT",
      items: [
        {
          label: "All Interviews",
          href: "/admin/interviews",
          icon: CalendarDays,
        },
        {
          label: "Manage Assessments",
          href: "/admin/assessments",
          icon: ClipboardCheck,
        },
        {
          label: "Messages",
          href: "/chat",
          icon: MessageCircle,
        },
      ],
    },

    {
      title: "INSIGHTS & MONITORING",
      items: [
        {
          label: "Platform Analytics",
          href: "/analytics",
          icon: ChartNoAxesCombined,
        },
        {
          label: "Notifications",
          href: "/notifications",
          icon: Bell,
        },
      ],
    },

    {
      title: "ACCOUNT",
      items: [
        {
          label: "My Profile",
          href: "/profile",
          icon: UserRound,
        },
        {
          label: "Platform Settings",
          href: "/settings",
          icon: Settings,
        },
        {
          label: "Active Sessions",
          href: "/active-sessions",
          icon: MonitorSmartphone,
        },
      ],
    },
  ],
};

// --------------------------------------------------
// 6. Sidebar component
// --------------------------------------------------

export default function Sidebar({
  role,
  isOpen = false,
  onClose,
  onSignOut,
}: SidebarProps) {
  const pathname = usePathname();

  const navigation = navigationByRole[role];

  const dashboardHref = dashboardRoutes[role];

  // Check whether the current link is active.
  const isActive = (href: string) => {
    if (pathname === href) {
      return true;
    }

    // Dashboard root should not match nested dashboard pages.
    if (href === dashboardHref) {
      return false;
    }

    return pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`app-sidebar fixed inset-y-0 left-0 z-50 flex w-72 flex-col text-white transition-transform duration-300 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link
            href={dashboardHref}
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500">
              <BrainCircuit className="h-6 w-6 text-white" />
            </div>

            <span className="text-xl font-bold tracking-tight">
              Talent
              <span className="text-emerald-400">AI</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role label */}
        <div className="border-b border-white/10 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
            {role} workspace
          </p>
        </div>

        {/* Navigation groups */}
        <nav
          aria-label="Dashboard navigation"
          className="flex-1 space-y-7 overflow-y-auto px-4 py-6"
        >
          {navigation.map((group) => (
            <div key={group.title}>
              <h2 className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
                {group.title}
              </h2>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={`sidebar-nav-item group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-950/20"
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon className="h-5 w-5 shrink-0" />

                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom sign out */}
        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>

          <p className="mt-3 px-3 text-xs text-slate-500">
            TalentAI © {new Date().getFullYear()}
          </p>
        </div>
      </aside>
    </>
  );
}
