
"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios";
import Link from "next/link";

import type {
  Application,
  ApplicationStatus,
} from "@/features/applications/application.types";

import ApplicationStatusBadge from "@/features/applications/components/ApplicationStatus";

interface RecruiterJob {
  _id: string;
  title: string;
  company?: string;
}

interface JobsApiResponse {
  success: boolean;
  data: RecruiterJob[];
}

interface ApplicationsApiResponse {
  success: boolean;
  data: Application[];
  pagination: {
    totalApplications: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export default function RecruiterApplicationsPage() {
  const [selectedJobId, setSelectedJobId] = useState("");
  const [page, setPage] = useState(1);

  // Fetch the recruiter's jobs.
  const {
    data: jobs = [],
    isLoading: isJobsLoading,
    isError: isJobsError,
  } = useQuery({
    queryKey: ["recruiter-jobs"],
    queryFn: async () => {
      const response =
        await axiosInstance.get<JobsApiResponse>("/jobs/my-jobs");

      return response.data.data;
    },
  });

  // Fetch applications only after a job is selected.
  const {
    data: applicationsData,
    isLoading: isApplicationsLoading,
    isError: isApplicationsError,
  } = useQuery({
    queryKey: ["job-applications", selectedJobId, page],
    queryFn: async () => {
      const response =
        await axiosInstance.get<ApplicationsApiResponse>(
          `/applications/jobs/${selectedJobId}`,
          {
            params: {
              page,
              limit: 10,
            },
          }
        );

      return response.data;
    },
    enabled: Boolean(selectedJobId),
  });

  const applications = applicationsData?.data ?? [];
  const pagination = applicationsData?.pagination;

  const handleJobChange = (jobId: string) => {
    setSelectedJobId(jobId);
    setPage(1);
  };

  if (isJobsLoading) {
    return <p className="p-6">Loading your jobs...</p>;
  }

  if (isJobsError) {
    return (
      <p className="p-6 text-red-600">
        Unable to load your jobs. Please try again.
      </p>
    );
  }

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Applications
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Review candidates who have applied to your job postings.
        </p>
      </div>

      {/* Job selection */}
      <div className="max-w-md space-y-2">
        <label
          htmlFor="job"
          className="text-sm font-medium"
        >
          Select a job
        </label>

        <select
          id="job"
          value={selectedJobId}
          onChange={(event) =>
            handleJobChange(event.target.value)
          }
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Choose a job</option>

          {jobs.map((job) => (
            <option key={job._id} value={job._id}>
              {job.title}
              {job.company ? ` - ${job.company}` : ""}
            </option>
          ))}
        </select>
      </div>

      {!selectedJobId && (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <h2 className="font-semibold">
            Select a job to view applications
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Choose one of your job postings from the dropdown above.
          </p>
        </div>
      )}

      {selectedJobId && isApplicationsLoading && (
        <p>Loading applications...</p>
      )}

      {selectedJobId && isApplicationsError && (
        <p className="text-red-600">
          Unable to load applications for this job.
        </p>
      )}

      {selectedJobId &&
        !isApplicationsLoading &&
        !isApplicationsError && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Applicants
              </h2>

              <span className="text-sm text-muted-foreground">
                {pagination?.totalApplications ?? 0} applications
              </span>
            </div>

            {applications.length === 0 ? (
              <div className="rounded-xl border border-dashed p-8 text-center">
                <h3 className="font-semibold">
                  No applications yet
                </h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  Applications for this job will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="p-4">Candidate</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Resume</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Applied on</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {applications.map((application) => {
                      const candidate =
                        typeof application.candidateId === "string"
                          ? null
                          : application.candidateId;

                      const resume =
                        typeof application.resumeId === "string"
                          ? null
                          : application.resumeId;

                      return (
                        <tr
                          key={application._id}
                          className="border-t"
                        >
                          <td className="p-4 font-medium">
                            {candidate?.name ?? "Candidate"}
                          </td>

                          <td className="p-4">
                            {candidate?.email ?? "—"}
                          </td>

                          <td className="p-4">
                            {resume?.fileUrl ? (
                              <a
                                href={resume.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary underline"
                              >
                                View resume
                              </a>
                            ) : (
                              "Not available"
                            )}
                          </td>

                          <td className="p-4">
                            <ApplicationStatusBadge
                              status={application.status}
                            />
                          </td>

                          <td className="p-4">
                            {new Date(
                              application.appliedAt ??
                                application.createdAt
                            ).toLocaleDateString()}
                          </td>

                          <td className="p-4">
                            <Link
                              href={`/recruiter/applications/${application._id}`}
                              className="font-medium text-primary hover:underline"
                            >
                              View details
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <span className="text-sm text-muted-foreground">
                  Page {pagination.currentPage} of{" "}
                  {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </section>
        )}
    </main>
  );
}
