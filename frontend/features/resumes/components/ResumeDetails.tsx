
"use client";

import { useState } from "react";

import {
  FileText,
  X,
  Code2,
  FileSearch,
  CalendarDays,
  Download,
  Sparkles,
  Loader2,
  UserRound,
} from "lucide-react";

import { AnimatePresence, motion } from "framer-motion";

import axiosInstance from "@/lib/axios";
import type { Resume } from "../resume.types";

interface ResumeDetailsProps {
  resume: Resume | null;
  onClose: () => void;
}

export default function ResumeDetails({
  resume,
  onClose,
}: ResumeDetailsProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const isBuilderResume = resume?.source === "builder";

  const formattedDate = resume?.createdAt
    ? new Date(resume.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  // Generate and download builder resume PDF
  const handleDownloadPDF = async () => {
    if (!resume?._id) return;

    try {
      setIsDownloading(true);
      setDownloadError("");

      const response = await axiosInstance.get(
        `/resumes/${resume._id}/pdf`,
        {
          responseType: "blob",
        }
      );

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const downloadUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${resume.title || resume.fileName || "resume"}.pdf`;

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Resume PDF download failed:", error);
      setDownloadError(
        "Unable to download the PDF. Please try again."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <AnimatePresence>
      {resume && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-details-title"
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-background p-6 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{
              duration: 0.25,
              ease: "easeOut",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            {/* Header */}
            <div className="mb-6 flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-3">
                  {isBuilderResume ? (
                    <Sparkles className="h-6 w-6 text-primary" />
                  ) : (
                    <FileText className="h-6 w-6 text-primary" />
                  )}
                </div>

                <div className="min-w-0">
                  <h2
                    id="resume-details-title"
                    className="font-semibold text-foreground"
                  >
                    Resume Details
                  </h2>

                  <p className="max-w-xs truncate text-xs text-muted-foreground">
                    {resume.title || resume.fileName}
                  </p>

                  <span className="mt-1 inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    {isBuilderResume
                      ? "Created with Resume Builder"
                      : "Uploaded Resume"}
                  </span>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={onClose}
                aria-label="Close resume details"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            {/* Resume information */}
            <motion.div
              className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
            >
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  <span className="text-xs">File format</span>
                </div>

                <p className="text-sm font-semibold uppercase text-foreground">
                  {resume.fileType}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="h-4 w-4" />
                  <span className="text-xs">Created on</span>
                </div>

                <p className="text-sm font-semibold text-foreground">
                  {formattedDate}
                </p>
              </div>
            </motion.div>

            {/* Default resume status */}
            {resume.isDefault && (
              <div className="mb-6 flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
                <Sparkles className="h-4 w-4 text-primary" />
                <p className="text-sm font-medium text-foreground">
                  This is your default resume.
                </p>
              </div>
            )}

            {/* Skills */}
            <motion.section
              className="mb-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
            >
              <div className="mb-3 flex items-center gap-2">
                <Code2 className="h-5 w-5 text-primary" />

                <h3 className="font-semibold text-foreground">
                  {isBuilderResume ? "Skills" : "Extracted Skills"}
                </h3>
              </div>

              {resume.skills?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {resume.skills.map((skill, index) => (
                    <motion.span
                      key={`${skill}-${index}`}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 + index * 0.03 }}
                      className="rounded-full border border-primary/15 bg-primary/10 px-3 py-2 text-xs font-medium text-foreground"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No skills are available for this resume yet.
                </p>
              )}
            </motion.section>

            {/* Extracted text - uploaded resumes */}
            {!isBuilderResume && (
              <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 }}
              >
                <div className="mb-3 flex items-center gap-2">
                  <FileSearch className="h-5 w-5 text-primary" />

                  <h3 className="font-semibold text-foreground">
                    Extracted Resume Text
                  </h3>
                </div>

                {resume.extractedText ? (
                  <pre className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-border bg-muted/50 p-4 text-sm leading-6 text-foreground">
                    {resume.extractedText}
                  </pre>
                ) : (
                  <p className="rounded-xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
                    Resume text has not been extracted yet.
                  </p>
                )}
              </motion.section>
            )}

            {/* Builder resume information */}
            {isBuilderResume && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <UserRound className="h-5 w-5 text-primary" />

                  <h3 className="font-semibold text-foreground">
                    Builder Resume
                  </h3>
                </div>

                <p className="text-sm leading-6 text-muted-foreground">
                  This resume was created using the Resume Builder.
                  Your personal information, education, experience,
                  projects, and certifications are saved in your
                  resume profile.
                </p>
              </div>
            )}

            {/* Download error */}
            {downloadError && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {downloadError}
              </p>
            )}

            {/* Footer actions */}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              {isBuilderResume ? (
                <motion.button
                  type="button"
                  onClick={handleDownloadPDF}
                  disabled={isDownloading}
                  whileHover={{ scale: isDownloading ? 1 : 1.03 }}
                  whileTap={{ scale: isDownloading ? 1 : 0.97 }}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      Download PDF
                    </>
                  )}
                </motion.button>
              ) : resume.fileUrl ? (
                <motion.a
                  href={resume.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <Download className="h-4 w-4" />
                  View / Download File
                </motion.a>
              ) : null}

              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-full border border-border px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Close
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
