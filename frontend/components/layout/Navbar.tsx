
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BrainCircuit,
  Menu,
  X,
  Bell,
  UserRound,
  LogOut,
  Settings,
  LayoutDashboard,
} from "lucide-react";

import ThemeToggle from "@/components/common/ThemeToggle";

type NavbarUser = {
  name: string;
  email: string;
  avatar?: string;
};

type NavbarProps = {
  user?: NavbarUser | null;
  onSignOut?: () => void;
};

export default function Navbar({
  user = null,
  onSignOut,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = Boolean(user);

const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

return (
    <header className="app-navbar sticky top-0 z-50 border-b border-border/70 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">

{/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3"
          onClick={closeMobileMenu}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <BrainCircuit className="h-6 w-6" />
          </div>

<span className="text-2xl font-bold tracking-tight text-foreground">
            Talent<span className="text-emerald-600">AI</span>
          </span>
        </Link>

{/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {!isAuthenticated ? (
            <>
              <Link
                href="/#features"
                className="text-sm font-medium text-muted-foreground transition hover:text-emerald-600"
              >
                Features
              </Link>

<Link
                href="/#how-it-works"
                className="text-sm font-medium text-muted-foreground transition hover:text-emerald-600"
              >
                How It Works
              </Link>

<Link
                href="/#about"
                className="text-sm font-medium text-muted-foreground transition hover:text-emerald-600"
              >
                About
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-muted-foreground transition hover:text-emerald-600"
              >
                Dashboard
              </Link>

<Link
                href="/jobs"
                className="text-sm font-medium text-muted-foreground transition hover:text-emerald-600"
              >
                Jobs
              </Link>

<Link
                href="/interviews"
                className="text-sm font-medium text-muted-foreground transition hover:text-emerald-600"
              >
                Interviews
              </Link>
            </>
          )}
        </nav>

{/* Right Side Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />

{!isAuthenticated ? (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Sign In
              </Link>

<Link
                href="/register"
                className="inline-flex items-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Get Started
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/notifications"
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition hover:bg-muted"
              >
                <Bell className="h-5 w-5" />
              </Link>

{/* Profile Dropdown */}
              <details className="group relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-border bg-card p-1.5 pr-3 transition hover:bg-muted">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                      {initials}
                    </div>
                  )}

<span className="max-w-28 truncate text-sm font-semibold">
                    {user?.name}
                  </span>
                </summary>

<div className="absolute right-0 mt-3 w-64 rounded-xl border border-border bg-card p-2 shadow-xl">
                  <div className="border-b border-border px-3 py-3">
                    <p className="truncate text-sm font-semibold">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>

<Link
                    href="/dashboard"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-muted"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>

<Link
                    href="/profile"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-muted"
                  >
                    <UserRound className="h-4 w-4" />
                    My Profile
                  </Link>

<Link
                    href="/settings"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-muted"
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>

<button
                    type="button"
                    onClick={onSignOut}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </details>
            </>
          )}
        </div>

{/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />

<button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

{/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-6 py-5 md:hidden">
          <nav className="flex flex-col gap-4">
            {!isAuthenticated ? (
              <>
                <Link href="/#features" onClick={closeMobileMenu} className="text-sm font-medium">
                  Features
                </Link>

<Link href="/#how-it-works" onClick={closeMobileMenu} className="text-sm font-medium">
                  How It Works
                </Link>

<Link href="/#about" onClick={closeMobileMenu} className="text-sm font-medium">
                  About
                </Link>

<Link href="/login" onClick={closeMobileMenu} className="text-sm font-medium">
                  Sign In
                </Link>

<Link
                  href="/register"
                  onClick={closeMobileMenu}
                  className="rounded-lg bg-emerald-600 px-4 py-3 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                    {initials}
                  </div>

<div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user?.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                </div>

<Link href="/dashboard" onClick={closeMobileMenu} className="text-sm font-medium">
                  Dashboard
                </Link>

<Link href="/jobs" onClick={closeMobileMenu} className="text-sm font-medium">
                  Jobs
                </Link>

<Link href="/interviews" onClick={closeMobileMenu} className="text-sm font-medium">
                  Interviews
                </Link>

<Link href="/notifications" onClick={closeMobileMenu} className="text-sm font-medium">
                  Notifications
                </Link>

<Link href="/profile" onClick={closeMobileMenu} className="text-sm font-medium">
                  My Profile
                </Link>

<button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    onSignOut?.();
                  }}
                  className="flex items-center gap-2 text-left text-sm font-semibold text-red-600"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
