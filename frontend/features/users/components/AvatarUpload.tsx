
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Upload, UserRound } from "lucide-react";

import useUploadAvatar from "../hooks/useUploadAvatar";

interface AvatarUploadProps {
  currentAvatar?: string;
  userName: string;
}

export default function AvatarUpload({
  currentAvatar,
  userName,
}: AvatarUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState("");

  const uploadMutation = useUploadAvatar();

  useEffect(() => {
    if (!selectedFile) {
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    setValidationError("");
    uploadMutation.reset();

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setValidationError("Please select an image file.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setValidationError("Image size must not exceed 2 MB.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = () => {
    if (!selectedFile) return;

    uploadMutation.mutate(selectedFile, {
      onSuccess: () => {
        setSelectedFile(null);
      },
    });
  };

  const displayedAvatar = preview || currentAvatar;

  return (
    <motion.section
      initial={{ opacity: 0, x: 15 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-slate-900"
    >
      <div className="mb-5 flex items-center gap-2">
        <Camera className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        <h3 className="font-semibold text-slate-950 dark:text-white">
          Profile Picture
        </h3>
      </div>

      <div className="flex flex-col items-center text-center">
        <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-[#CEFBD4] bg-[#DDF7EE] dark:border-emerald-900 dark:bg-slate-800">
          {displayedAvatar ? (
            <img
              src={displayedAvatar}
              alt={`${userName}'s avatar`}
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound className="h-12 w-12 text-emerald-700 dark:text-emerald-400" />
          )}
        </div>

        <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
          {userName}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          JPG, PNG or WebP. Maximum 2 MB.
        </p>

        <label className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-[#DDF7EE] dark:text-slate-200 dark:hover:bg-slate-800">
          <Upload className="h-4 w-4" />
          Choose Image

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {selectedFile && (
          <div className="mt-3 w-full">
            <p className="mb-2 truncate text-xs text-slate-600 dark:text-slate-400">
              {selectedFile.name}
            </p>

            <button
              type="button"
              onClick={handleUpload}
              disabled={uploadMutation.isPending}
              className="w-full rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300"
            >
              {uploadMutation.isPending ? "Uploading..." : "Upload Picture"}
            </button>
          </div>
        )}

        {validationError && (
          <p role="alert" className="mt-3 text-xs text-red-500">
            {validationError}
          </p>
        )}

        {uploadMutation.isSuccess && (
          <p role="status" className="mt-3 text-xs text-emerald-600 dark:text-emerald-400">
            Profile picture updated successfully.
          </p>
        )}

        {uploadMutation.isError && (
          <p role="alert" className="mt-3 text-xs text-red-500">
            {uploadMutation.error.message || "Image upload failed."}
          </p>
        )}
      </div>
    </motion.section>
  );
}
