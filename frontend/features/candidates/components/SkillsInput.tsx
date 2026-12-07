
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Code2 } from "lucide-react";

interface SkillsInputProps {
  skills: string[];
  onChange: (skills: string[]) => void;
  error?: string;
}

export default function SkillsInput({
  skills,
  onChange,
  error,
}: SkillsInputProps) {
  const [newSkill, setNewSkill] = useState("");

  const addSkill = () => {
    const value = newSkill.trim();

    if (!value) return;

    const alreadyExists = skills.some(
      (skill) => skill.toLowerCase() === value.toLowerCase()
    );

    if (alreadyExists || skills.length >= 50) return;

    onChange([...skills, value]);
    setNewSkill("");
  };

  const removeSkill = (skillToRemove: string) => {
    onChange(skills.filter((skill) => skill !== skillToRemove));
  };

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <Code2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        <label className="text-sm font-medium text-slate-800 dark:text-slate-200">
          Professional Skills
        </label>
      </div>

      <div className="flex gap-2">
        <input
          value={newSkill}
          onChange={(event) => setNewSkill(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addSkill();
            }
          }}
          placeholder="Example: React, Node.js, MongoDB"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
        />

        <button
          type="button"
          onClick={addSkill}
          disabled={!newSkill.trim() || skills.length >= 50}
          className="rounded-xl bg-slate-950 px-4 text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-emerald-400 dark:text-slate-950"
          aria-label="Add skill"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <AnimatePresence>
          {skills.map((skill) => (
            <motion.span
              key={skill}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="inline-flex items-center gap-2 rounded-full bg-[#DDF7EE] px-3 py-2 text-xs font-medium text-slate-800 dark:bg-emerald-950 dark:text-emerald-300"
            >
              {skill}

              <button
                type="button"
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
              >
                <X className="h-3 w-3" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {error && (
        <p className="mt-2 text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}
