
"use client";


import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
const { theme, setTheme, resolvedTheme } = useTheme();
const [mounted, setMounted] = useState(false);

useEffect(() => {
setMounted(true);
}, []);

if (!mounted) {
return (
<button
        type="button"
        aria-label="Change theme"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
<Sun className="h-5 w-5" />
</button>
);
}

const isDark = resolvedTheme === "dark";

return (
<button
type="button"
onClick={() => setTheme(isDark ? "light" : "dark")}
aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
title={`Switch to ${isDark ? "light" : "dark"} mode`}
className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted"
>
{isDark ? (
<Sun className="h-5 w-5 text-amber-400" />
) : (
<Moon className="h-5 w-5 text-slate-600" />
)}
</button>
);
}
