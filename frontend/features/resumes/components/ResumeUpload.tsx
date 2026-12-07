
"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileUp, FileText, X, UploadCloud } from "lucide-react";

import useUploadResume from "../hooks/useUploadResume";
import { validateResumeFile } from "../resume.schema";

export default function ResumeUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const uploadMutation = useUploadResume();

  const handleFileChange = (file?: File) => {
    if (!file) return;

    setError("");

    const validationError = validateResumeFile(file);

    if (validationError) {
      setSelectedFile(null);
      setError(validationError);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = () => {
    if (!selectedFile) {
      setError("Please select a resume first.");
      return;
    }

    uploadMutation.mutate(selectedFile, {
      onSuccess: () => {
        setSelectedFile(null);
        setError("");

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      },
      onError: (err) => {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to upload resume."
        );
      },
    });
  };

  const formatFileSize = (size: number) => {
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7 dark:bg-slate-900"
    >
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
          Upload Your Resume
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Upload your latest resume to improve your job opportunities.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={(event) =>
          handleFileChange(event.target.files?.[0])
        }
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-[#F8F9E9] px-5 py-10 text-center transition hover:bg-[#E8F7BE] dark:border-emerald-800 dark:bg-slate-800 dark:hover:bg-slate-700"
      >
        <div className="mb-3 rounded-2xl bg-[#CEFBD4] p-4 dark:bg-emerald-950">
          <UploadCloud className="h-7 w-7 text-emerald-700 dark:text-emerald-400" />
        </div>

        <p className="font-semibold text-slate-900 dark:text-white">
          Click to select your resume
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          PDF, DOC or DOCX · Maximum size 5 MB
        </p>
      </button>

      {selectedFile && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-border p-3">
          <FileText className="h-6 w-6 shrink-0 text-emerald-600" />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
              {selectedFile.name}
            </p>

            <p className="text-xs text-muted-foreground">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedFile(null)}
            disabled={uploadMutation.isPending}
            aria-label="Remove selected file"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-500">
          {error}
        </p>
      )}

      {uploadMutation.isSuccess && (
        <p role="status" className="mt-3 text-sm text-emerald-600">
          Resume uploaded successfully!
        </p>
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={handleUpload}
          disabled={!selectedFile || uploadMutation.isPending}
          className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300"
        >
          <FileUp className="h-4 w-4" />

          {uploadMutation.isPending ? "Uploading..." : "Upload Resume"}
        </button>
      </div>
    </motion.section>
  );
}
