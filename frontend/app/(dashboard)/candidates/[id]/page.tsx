
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  CalendarDays,
  LoaderCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { getCandidateById } from "@/features/candidates/candidate.api";
import RoleAccess from "@/features/dashboard/components/RoleAccess";

// ------------------------------------
// Types
// ------------------------------------

interface CandidateEducation {
  degree?: string;
  institution?: string;
  fieldOfStudy?: string;
  startYear?: string | number;
  endYear?: string | number;
}

interface CandidateDetails {
  user: {
    _id: string;
    name: string;
    email: string;
    role: "candidate";
    profileImage?: string | null;
    phone?: string | null;
    createdAt?: string;
  };

  profile?: {
    currentLocation?: string;
    summary?: string;
    experienceYears?: number | string;
    education?: CandidateEducation[];
    skills?: string[];
  };
}

interface CandidateResponse {
  success: boolean;
  message: string;
  data: CandidateDetails;
}

// ------------------------------------
// Animations
// ------------------------------------

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
    },
  },
};

// ------------------------------------
// Helper
// ------------------------------------

const formatDate = (date?: string) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

// ------------------------------------
// Candidate Details Page
// ------------------------------------

export default function CandidateDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const candidateId = params.id;

  const [imageError, setImageError] = useState(false);

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery<CandidateResponse>({
    queryKey: ["candidate", candidateId],
    queryFn: () => getCandidateById(candidateId),
    enabled: Boolean(candidateId),
  });

  const candidate = data?.data;
  const user = candidate?.user;
  const profile = candidate?.profile;

  const profileImage = user?.profileImage;

  useEffect(() => {
    setImageError(false);
  }, [profileImage]);

  return (
    <RoleAccess allowedRoles={["recruiter", "admin"]}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Back button */}
        <motion.div variants={itemVariants}>
          <Link
            href="/candidates"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Candidates
          </Link>
        </motion.div>

        {/* Loading */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex min-h-[50vh] items-center justify-center gap-3"
          >
            <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
            <p className="text-muted-foreground">
              Loading candidate details...
            </p>
          </motion.div>
        )}

        {/* Error */}
        {isError && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-red-200 bg-card p-8 text-center dark:border-red-900"
          >
            <h2 className="text-lg font-semibold">
              Unable to load candidate
            </h2>

            <p className="mt-2 text-sm text-red-500">
              {error instanceof Error
                ? error.message
                : "Something went wrong"}
            </p>

            <button
              type="button"
              onClick={() => router.back()}
              className="mt-5 rounded-lg border px-4 py-2 text-sm hover:bg-muted"
            >
              Go Back
            </button>
          </motion.div>
        )}

        {/* Candidate Details */}
        {!isLoading && !isError && candidate && user && (
          <>
            {/* Candidate Header */}
            <motion.section
              variants={itemVariants}
              whileHover={{ y: -2 }}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                {/* Profile Image */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary/20 bg-primary/10"
                >
                  <AnimatePresence mode="wait">
                    {profileImage && !imageError ? (
                      <motion.img
                        key={profileImage}
                        src={profileImage}
                        alt={`${user.name}'s profile`}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <motion.div
                        key="fallback-avatar"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex h-full w-full items-center justify-center"
                      >
                        <User className="h-12 w-12 text-primary" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                <div className="flex-1">
                  <h1 className="text-2xl font-bold">
                    {user.name}
                  </h1>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Candidate Profile
                  </p>

                  <span className="mt-3 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium capitalize text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                    {user.role}
                  </span>
                </div>
              </div>
            </motion.section>

            {/* Contact Information */}
            <motion.section
              variants={itemVariants}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold">
                Contact Information
              </h2>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">

                <div className="flex items-start gap-3">
                  <Mail className="mt-1 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Email
                    </p>
                    <p className="break-all font-medium">
                      {user.email}
                    </p>
                  </div>
                </div>

                {user.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-1 h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Phone
                      </p>
                      <p className="font-medium">{user.phone}</p>
                    </div>
                  </div>
                )}

                {profile?.currentLocation && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-1 h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Location
                      </p>
                      <p className="font-medium">
                        {profile.currentLocation}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-1 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Registered On
                    </p>
                    <p className="font-medium">
                      {formatDate(user.createdAt)}
                    </p>
                  </div>
                </div>

              </div>
            </motion.section>

            {/* About Candidate */}
            <motion.section
              variants={itemVariants}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold">
                About Candidate
              </h2>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                {profile?.summary ||
                  "No profile summary provided."}
              </p>
            </motion.section>

            {/* Experience */}
            <motion.section
              variants={itemVariants}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <BriefcaseBusiness className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">
                  Experience
                </h2>
              </div>

              <p className="mt-3 text-sm text-muted-foreground">
                {profile?.experienceYears !== undefined &&
                profile?.experienceYears !== null
                  ? `${profile.experienceYears} years`
                  : "No experience information provided."}
              </p>
            </motion.section>

            {/* Education */}
            <motion.section
              variants={itemVariants}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">
                  Education
                </h2>
              </div>

              {profile?.education?.length ? (
                <div className="mt-4 space-y-4">
                  {profile.education.map((item, index) => (
                    <motion.div
                      key={`${item.degree}-${index}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className="border-l-2 border-primary/30 pl-4"
                    >
                      <h3 className="font-medium">
                        {item.degree || "Degree not specified"}
                      </h3>

                      <p className="text-sm text-muted-foreground">
                        {item.institution}
                      </p>

                      {item.fieldOfStudy && (
                        <p className="text-sm text-muted-foreground">
                          {item.fieldOfStudy}
                        </p>
                      )}

                      <p className="text-xs text-muted-foreground">
                        {item.startYear || "—"} -{" "}
                        {item.endYear ?? "Present"}
                      </p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  No education information provided.
                </p>
              )}
            </motion.section>

            {/* Skills */}
            <motion.section
              variants={itemVariants}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold">
                Skills
              </h2>

              {profile?.skills?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.skills.map((skill, index) => (
                    <motion.span
                      key={`${skill}-${index}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.06 }}
                      className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  No skills added.
                </p>
              )}
            </motion.section>
          </>
        )}
      </motion.div>
    </RoleAccess>
  );
}
