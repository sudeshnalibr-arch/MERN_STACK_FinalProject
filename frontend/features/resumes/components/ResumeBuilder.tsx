
"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { Resume } from "../resume.types";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Plus,
  Trash2,
  User,
  BriefcaseBusiness,
  GraduationCap,
  FolderKanban,
  Sparkles,
  Loader2,
} from "lucide-react";

import { useCreateBuilderResume } from "../hooks/useCreateBuilderResume";
import { useUpdateBuilderResume } from "../hooks/useUpdateBuilderResume";

import type {
  ResumeBuilderData,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  CertificationItem,
  CreatedResume,
  ResumeDetails,
} from "../types/resume-builder.types";

// --------------------------------------------------
// Initial form data
// --------------------------------------------------

const initialFormData: ResumeBuilderData = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    linkedInUrl: "",
    githubUrl: "",
  },
  headline: "",
  summary: "",
  skills: [],
  education: [],
  experience: [],
  projects: [],
  certifications: [],
};

const steps = [
  {
    title: "Personal Information",
    description: "Tell us how employers can contact you.",
    icon: User,
  },
  {
    title: "Professional Profile",
    description: "Introduce yourself and highlight your skills.",
    icon: Sparkles,
  },
  {
    title: "Work Experience",
    description: "Add your professional experience.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Education",
    description: "Add your academic qualifications.",
    icon: GraduationCap,
  },
  {
    title: "Projects & Certifications",
    description: "Showcase your projects and achievements.",
    icon: FolderKanban,
  },
];

// --------------------------------------------------
// Component props
// --------------------------------------------------

interface ResumeBuilderProps {
   resumeId?: string;
  initialResume?: Resume | null;
}

// --------------------------------------------------
// Main component
// --------------------------------------------------

export default function ResumeBuilder({
  resumeId,
  initialResume,
}: ResumeBuilderProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const [resumeTitle, setResumeTitle] = useState(
    "My Professional Resume"
  );

  const [formData, setFormData] =
    useState<ResumeBuilderData>(initialFormData);

  const [skillInput, setSkillInput] = useState("");
  const [validationError, setValidationError] = useState("");
  const [createdResume, setCreatedResume] =
    useState<CreatedResume | null>(null);

  const createResume = useCreateBuilderResume();
  const updateResume = useUpdateBuilderResume();

  const isEditMode = Boolean(resumeId);

  const isSaving =
    createResume.isPending || updateResume.isPending;

  const progress = ((currentStep + 1) / steps.length) * 100;

  // ------------------------------------------------
  // Load existing resume when editing
  // ------------------------------------------------

  useEffect(() => {
    if (!initialResume) return;

    const savedData =
      initialResume.builderData ?? initialFormData;

    setResumeTitle(initialResume.title);

    setFormData({
      ...initialFormData,
      ...savedData,

      personalInfo: {
        ...initialFormData.personalInfo,
        ...savedData.personalInfo,
      },

      education: savedData.education ?? [],
      experience: savedData.experience ?? [],
      projects: savedData.projects ?? [],
      certifications: savedData.certifications ?? [],
      skills: savedData.skills ?? [],
    });
  }, [initialResume]);

  // ------------------------------------------------
  // Update personal information
  // ------------------------------------------------

  const updatePersonalInfo = (
    field: keyof ResumeBuilderData["personalInfo"],
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      personalInfo: {
        ...previous.personalInfo,
        [field]: value,
      },
    }));
  };

  // ------------------------------------------------
  // Update general form fields
  // ------------------------------------------------

  const updateField = (
    field: "headline" | "summary",
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ------------------------------------------------
  // Skills
  // ------------------------------------------------

  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    const alreadyExists = formData.skills.some(
      (item) => item.toLowerCase() === skill.toLowerCase()
    );

    if (alreadyExists) {
      setSkillInput("");
      return;
    }

    setFormData((previous) => ({
      ...previous,
      skills: [...previous.skills, skill],
    }));

    setSkillInput("");
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData((previous) => ({
      ...previous,
      skills: previous.skills.filter(
        (skill) => skill !== skillToRemove
      ),
    }));
  };

  // ------------------------------------------------
  // Experience
  // ------------------------------------------------

  const addExperience = () => {
    const newExperience: ExperienceItem = {
      jobTitle: "",
      company: "",
      location: "",
      employmentType: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: "",
    };

    setFormData((previous) => ({
      ...previous,
      experience: [...previous.experience, newExperience],
    }));
  };

  const updateExperience = (
    index: number,
    field: keyof ExperienceItem,
    value: string | boolean
  ) => {
    setFormData((previous) => ({
      ...previous,
      experience: previous.experience.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  const removeExperience = (index: number) => {
    setFormData((previous) => ({
      ...previous,
      experience: previous.experience.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  // ------------------------------------------------
  // Education
  // ------------------------------------------------

  const addEducation = () => {
    const newEducation: EducationItem = {
      degree: "",
      institution: "",
      fieldOfStudy: "",
      startYear: "",
      endYear: "",
      description: "",
    };

    setFormData((previous) => ({
      ...previous,
      education: [...previous.education, newEducation],
    }));
  };

  const updateEducation = (
    index: number,
    field: keyof EducationItem,
    value: string | number
  ) => {
    setFormData((previous) => ({
      ...previous,
      education: previous.education.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  const removeEducation = (index: number) => {
    setFormData((previous) => ({
      ...previous,
      education: previous.education.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  // ------------------------------------------------
  // Projects
  // ------------------------------------------------

  const addProject = () => {
    const newProject: ProjectItem = {
      name: "",
      description: "",
      technologies: [],
      projectUrl: "",
      startDate: "",
      endDate: "",
    };

    setFormData((previous) => ({
      ...previous,
      projects: [...previous.projects, newProject],
    }));
  };

  const updateProject = (
    index: number,
    field: keyof ProjectItem,
    value: string | string[]
  ) => {
    setFormData((previous) => ({
      ...previous,
      projects: previous.projects.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  const removeProject = (index: number) => {
    setFormData((previous) => ({
      ...previous,
      projects: previous.projects.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  // ------------------------------------------------
  // Certifications
  // ------------------------------------------------

  const addCertification = () => {
    const newCertification: CertificationItem = {
      name: "",
      issuingOrganization: "",
      issueDate: "",
      credentialUrl: "",
    };

    setFormData((previous) => ({
      ...previous,
      certifications: [
        ...previous.certifications,
        newCertification,
      ],
    }));
  };

  const updateCertification = (
    index: number,
    field: keyof CertificationItem,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      certifications: previous.certifications.map(
        (item, itemIndex) =>
          itemIndex === index
            ? { ...item, [field]: value }
            : item
      ),
    }));
  };

  const removeCertification = (index: number) => {
    setFormData((previous) => ({
      ...previous,
      certifications: previous.certifications.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  // ------------------------------------------------
  // Validation
  // ------------------------------------------------

  const validateCurrentStep = (): boolean => {
    setValidationError("");

    if (currentStep === 0) {
      const { fullName, email } = formData.personalInfo;

      if (!fullName.trim() || !email.trim()) {
        setValidationError(
          "Please enter your full name and email address."
        );
        return false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setValidationError(
          "Please enter a valid email address."
        );
        return false;
      }
    }

    if (currentStep === 1) {
      if (!formData.headline.trim()) {
        setValidationError(
          "Please enter your professional headline."
        );
        return false;
      }
    }

    if (currentStep === 2) {
      const invalidExperience = formData.experience.some(
        (item) => !item.jobTitle.trim() || !item.company.trim()
      );

      if (invalidExperience) {
        setValidationError(
          "Please enter the job title and company for each experience."
        );
        return false;
      }
    }

    if (currentStep === 3) {
      const invalidEducation = formData.education.some(
        (item) =>
          !item.degree.trim() || !item.institution.trim()
      );

      if (invalidEducation) {
        setValidationError(
          "Please enter the degree and institution for each education entry."
        );
        return false;
      }
    }

    if (currentStep === 4) {
      const invalidProject = formData.projects.some(
        (item) => !item.name.trim()
      );

      const invalidCertification =
        formData.certifications.some(
          (item) =>
            !item.name.trim() ||
            !item.issuingOrganization.trim()
        );

      if (invalidProject || invalidCertification) {
        setValidationError(
          "Please complete the required project and certification fields."
        );
        return false;
      }
    }

    return true;
  };

  // ------------------------------------------------
  // Navigation
  // ------------------------------------------------

  const handleNext = () => {
    if (!validateCurrentStep()) return;

    setCurrentStep((previous) =>
      Math.min(previous + 1, steps.length - 1)
    );
  };

  const handlePrevious = () => {
    setValidationError("");

    setCurrentStep((previous) =>
      Math.max(previous - 1, 0)
    );
  };

  // ------------------------------------------------
  // Save resume
  // ------------------------------------------------

  const handleSave = async () => {
    if (!validateCurrentStep()) return;

    if (!resumeTitle.trim()) {
      setValidationError("Please enter a resume title.");
      return;
    }

    try {
      setValidationError("");

      // Convert empty education years to undefined.
      // This prevents sending empty strings to Joi validation.
      const normalizedBuilderData: ResumeBuilderData = {
        ...formData,

        education: formData.education.map((item) => ({
          ...item,
          startYear:
            item.startYear === "" ? undefined : item.startYear,
          endYear:
            item.endYear === "" ? undefined : item.endYear,
        })),
      };

      const payload = {
        title: resumeTitle.trim(),
        builderData: normalizedBuilderData,
      };

      const savedResume =
        isEditMode && resumeId
          ? await updateResume.mutateAsync({
              resumeId,
              payload,
            })
          : await createResume.mutateAsync(payload);

      setCreatedResume(savedResume);
    } catch (error) {
      console.error("Resume save error:", error);

      setValidationError(
        "Unable to save your resume. Please check your information and try again."
      );
    }
  };

  // ------------------------------------------------
  // Success screen
  // ------------------------------------------------

  if (createdResume) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <CheckCircle2 className="h-9 w-9 text-primary" />
        </div>

        <h2 className="text-2xl font-bold text-foreground">
          {isEditMode
            ? "Resume updated successfully!"
            : "Resume created successfully!"}
        </h2>

        <p className="mt-3 text-muted-foreground">
          Your resume has been saved successfully.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={`/candidate/resumes/${createdResume._id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            <FileText className="h-4 w-4" />
            Preview Resume
          </Link>

          <Link
            href="/candidate/resumes"
            className="inline-flex items-center justify-center rounded-xl border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            View My Resumes
          </Link>

          {!isEditMode && (
            <button
              type="button"
              onClick={() => {
                setFormData(initialFormData);
                setResumeTitle("My Professional Resume");
                setCurrentStep(0);
                setCreatedResume(null);
                setSkillInput("");
                setValidationError("");
              }}
              className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
            >
              Create Another Resume
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  // ------------------------------------------------
  // Main builder UI
  // ------------------------------------------------

  return (
    <div className="mx-auto max-w-5xl">
      {/* Header */}

      <div className="mb-8">
        <Link
          href="/candidate/resumes"
          className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Resumes
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {isEditMode ? "Edit Resume" : "Resume Builder"}
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Build a professional resume step by step.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3">
            <FileText className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-foreground">
              Guided Resume Builder
            </span>
          </div>
        </div>
      </div>

      {/* Resume title */}

      <div className="mb-6 rounded-2xl border border-border bg-card p-5">
        <label className="mb-2 block text-sm font-semibold text-foreground">
          Resume Title
        </label>

        <input
          type="text"
          value={resumeTitle}
          onChange={(event) =>
            setResumeTitle(event.target.value)
          }
          placeholder="My Professional Resume"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
        />
      </div>

      {/* Progress */}

      <div className="mb-6 rounded-2xl border border-border bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground">
            Step {currentStep + 1} of {steps.length}
          </span>

          <span className="text-sm text-muted-foreground">
            {Math.round(progress)}% completed
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="mt-5 grid grid-cols-5 gap-2">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <button
                key={step.title}
                type="button"
                onClick={() => {
                  if (index < currentStep) {
                    setCurrentStep(index);
                    setValidationError("");
                  }
                }}
                disabled={index >= currentStep || isSaving}
                className={`flex flex-col items-center gap-2 text-center ${
                  index === currentStep
                    ? "text-primary"
                    : index < currentStep
                      ? "text-muted-foreground"
                      : "text-muted-foreground/50"
                }`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                    index === currentStep
                      ? "border-primary bg-primary/10"
                      : index < currentStep
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background"
                  }`}
                >
                  {index < currentStep ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </span>

                <span className="hidden text-xs font-medium sm:block">
                  {step.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form content */}

      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mb-7">
              <h2 className="text-xl font-bold text-foreground">
                {steps[currentStep].title}
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {steps[currentStep].description}
              </p>
            </div>

            {/* STEP 1: Personal information */}

            {currentStep === 0 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <InputField
                  label="Full Name *"
                  value={formData.personalInfo.fullName}
                  onChange={(value) =>
                    updatePersonalInfo("fullName", value)
                  }
                  placeholder="Your full name"
                />

                <InputField
                  label="Email Address *"
                  inputType="email"
                  value={formData.personalInfo.email}
                  onChange={(value) =>
                    updatePersonalInfo("email", value)
                  }
                  placeholder="you@example.com"
                />

                <InputField
                  label="Phone Number"
                  value={formData.personalInfo.phone}
                  onChange={(value) =>
                    updatePersonalInfo("phone", value)
                  }
                  placeholder="+91 9876543210"
                />

                <InputField
                  label="Location"
                  value={formData.personalInfo.location}
                  onChange={(value) =>
                    updatePersonalInfo("location", value)
                  }
                  placeholder="City, Country"
                />

                <InputField
                  label="Personal Website"
                  value={formData.personalInfo.website}
                  onChange={(value) =>
                    updatePersonalInfo("website", value)
                  }
                  placeholder="https://yourwebsite.com"
                />

                <InputField
                  label="LinkedIn URL"
                  value={formData.personalInfo.linkedInUrl}
                  onChange={(value) =>
                    updatePersonalInfo("linkedInUrl", value)
                  }
                  placeholder="https://linkedin.com/in/..."
                />

                <InputField
                  label="GitHub URL"
                  value={formData.personalInfo.githubUrl}
                  onChange={(value) =>
                    updatePersonalInfo("githubUrl", value)
                  }
                  placeholder="https://github.com/..."
                />
              </div>
            )}

            {/* STEP 2: Professional profile */}

            {currentStep === 1 && (
              <div className="space-y-5">
                <InputField
                  label="Professional Headline *"
                  value={formData.headline}
                  onChange={(value) =>
                    updateField("headline", value)
                  }
                  placeholder="Full Stack Developer | Node.js | React"
                />

                <TextAreaField
                  label="Professional Summary"
                  value={formData.summary}
                  onChange={(value) =>
                    updateField("summary", value)
                  }
                  placeholder="Write a short professional introduction..."
                  rows={5}
                />

                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    Skills
                  </label>

                  <div className="flex gap-2">
                    <input
                      value={skillInput}
                      onChange={(event) =>
                        setSkillInput(event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addSkill();
                        }
                      }}
                      placeholder="Enter a skill, e.g. Node.js"
                      className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                    />

                    <button
                      type="button"
                      onClick={addSkill}
                      className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
                    >
                      <Plus className="h-4 w-4" />
                      Add
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {formData.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-2 text-sm text-foreground"
                      >
                        {skill}

                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          aria-label={`Remove ${skill}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                        </button>
                      </span>
                    ))}

                    {formData.skills.length === 0 && (
                      <EmptyHint>
                        Add your technical and professional skills.
                      </EmptyHint>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Experience */}

            {currentStep === 2 && (
              <div className="space-y-5">
                {formData.experience.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-border p-5"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-semibold text-foreground">
                        Experience {index + 1}
                      </h3>

                      <RemoveButton
                        onClick={() => removeExperience(index)}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <InputField
                        label="Job Title *"
                        value={item.jobTitle}
                        onChange={(value) =>
                          updateExperience(index, "jobTitle", value)
                        }
                        placeholder="Software Developer"
                      />

                      <InputField
                        label="Company *"
                        value={item.company}
                        onChange={(value) =>
                          updateExperience(index, "company", value)
                        }
                        placeholder="Company name"
                      />

                      <InputField
                        label="Location"
                        value={item.location}
                        onChange={(value) =>
                          updateExperience(index, "location", value)
                        }
                        placeholder="City"
                      />

                      <InputField
                        label="Employment Type"
                        value={item.employmentType}
                        onChange={(value) =>
                          updateExperience(
                            index,
                            "employmentType",
                            value
                          )
                        }
                        placeholder="Full-time / Internship"
                      />

                      <InputField
                        label="Start Date"
                        value={item.startDate}
                        onChange={(value) =>
                          updateExperience(index, "startDate", value)
                        }
                        placeholder="Jan 2024"
                      />

                      <InputField
                        label="End Date"
                        value={item.endDate}
                        onChange={(value) =>
                          updateExperience(index, "endDate", value)
                        }
                        placeholder="Dec 2025"
                        disabled={item.isCurrent}
                      />
                    </div>

                    <label className="mt-4 flex items-center gap-2 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={item.isCurrent}
                        onChange={(event) => {
                          updateExperience(
                            index,
                            "isCurrent",
                            event.target.checked
                          );

                          if (event.target.checked) {
                            updateExperience(index, "endDate", "");
                          }
                        }}
                        className="h-4 w-4 accent-primary"
                      />
                      I currently work here
                    </label>

                    <TextAreaField
                      label="Job Description"
                      value={item.description}
                      onChange={(value) =>
                        updateExperience(index, "description", value)
                      }
                      placeholder="Describe your responsibilities and achievements..."
                      rows={4}
                    />
                  </div>
                ))}

                {formData.experience.length === 0 && (
                  <EmptyHint>
                    No work experience added yet. You can add your
                    internships, employment, or practical experience.
                  </EmptyHint>
                )}

                <AddButton
                  onClick={addExperience}
                  label="Add Experience"
                />
              </div>
            )}

            {/* STEP 4: Education */}

            {currentStep === 3 && (
              <div className="space-y-5">
                {formData.education.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-border p-5"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-semibold text-foreground">
                        Education {index + 1}
                      </h3>

                      <RemoveButton
                        onClick={() => removeEducation(index)}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <InputField
                        label="Degree *"
                        value={item.degree}
                        onChange={(value) =>
                          updateEducation(index, "degree", value)
                        }
                        placeholder="B.Tech / BCA / MCA"
                      />

                      <InputField
                        label="Institution *"
                        value={item.institution}
                        onChange={(value) =>
                          updateEducation(index, "institution", value)
                        }
                        placeholder="College or university"
                      />

                      <InputField
                        label="Field of Study"
                        value={item.fieldOfStudy}
                        onChange={(value) =>
                          updateEducation(
                            index,
                            "fieldOfStudy",
                            value
                          )
                        }
                        placeholder="Computer Science"
                      />

                      <InputField
                        label="Start Year"
                        inputType="number"
                        value={item.startYear}
                        onChange={(value) =>
                          updateEducation(
                            index,
                            "startYear",
                            value === "" ? "" : Number(value)
                          )
                        }
                        placeholder="2020"
                      />

                      <InputField
                        label="End Year"
                        inputType="number"
                        value={item.endYear}
                        onChange={(value) =>
                          updateEducation(
                            index,
                            "endYear",
                            value === "" ? "" : Number(value)
                          )
                        }
                        placeholder="2024"
                      />
                    </div>

                    <TextAreaField
                      label="Description"
                      value={item.description}
                      onChange={(value) =>
                        updateEducation(index, "description", value)
                      }
                      placeholder="Additional academic details..."
                      rows={3}
                    />
                  </div>
                ))}

                {formData.education.length === 0 && (
                  <EmptyHint>
                    Add your educational qualifications.
                  </EmptyHint>
                )}

                <AddButton
                  onClick={addEducation}
                  label="Add Education"
                />
              </div>
            )}

            {/* STEP 5: Projects and certifications */}

            {currentStep === 4 && (
              <div className="space-y-8">
                {/* Projects */}

                <section>
                  <h3 className="mb-4 text-lg font-semibold text-foreground">
                    Projects
                  </h3>

                  <div className="space-y-4">
                    {formData.projects.map((item, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-border p-5"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h4 className="font-semibold text-foreground">
                            Project {index + 1}
                          </h4>

                          <RemoveButton
                            onClick={() => removeProject(index)}
                          />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <InputField
                            label="Project Name *"
                            value={item.name}
                            onChange={(value) =>
                              updateProject(index, "name", value)
                            }
                            placeholder="E-commerce Application"
                          />

                          <InputField
                            label="Project URL"
                            value={item.projectUrl}
                            onChange={(value) =>
                              updateProject(
                                index,
                                "projectUrl",
                                value
                              )
                            }
                            placeholder="https://github.com/..."
                          />

                          <InputField
                            label="Technologies"
                            value={item.technologies.join(", ")}
                            onChange={(value) =>
                              updateProject(
                                index,
                                "technologies",
                                value
                                  .split(",")
                                  .map((technology) => technology.trim())
                                  .filter(Boolean)
                              )
                            }
                            placeholder="Node.js, React, MongoDB"
                          />

                          <InputField
                            label="Start Date"
                            value={item.startDate}
                            onChange={(value) =>
                              updateProject(index, "startDate", value)
                            }
                            placeholder="Jan 2025"
                          />

                          <InputField
                            label="End Date"
                            value={item.endDate}
                            onChange={(value) =>
                              updateProject(index, "endDate", value)
                            }
                            placeholder="Mar 2025"
                          />
                        </div>

                        <TextAreaField
                          label="Project Description"
                          value={item.description}
                          onChange={(value) =>
                            updateProject(index, "description", value)
                          }
                          placeholder="Explain what the project does and your contribution..."
                          rows={3}
                        />
                      </div>
                    ))}

                    {formData.projects.length === 0 && (
                      <EmptyHint>
                        Add projects to demonstrate your practical skills.
                      </EmptyHint>
                    )}

                    <AddButton
                      onClick={addProject}
                      label="Add Project"
                    />
                  </div>
                </section>

                {/* Certifications */}

                <section>
                  <h3 className="mb-4 text-lg font-semibold text-foreground">
                    Certifications
                  </h3>

                  <div className="space-y-4">
                    {formData.certifications.map((item, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-border p-5"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h4 className="font-semibold text-foreground">
                            Certification {index + 1}
                          </h4>

                          <RemoveButton
                            onClick={() =>
                              removeCertification(index)
                            }
                          />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <InputField
                            label="Certification Name *"
                            value={item.name}
                            onChange={(value) =>
                              updateCertification(index, "name", value)
                            }
                            placeholder="AWS Cloud Practitioner"
                          />

                          <InputField
                            label="Issuing Organization *"
                            value={item.issuingOrganization}
                            onChange={(value) =>
                              updateCertification(
                                index,
                                "issuingOrganization",
                                value
                              )
                            }
                            placeholder="Amazon / Google / Microsoft"
                          />

                          <InputField
                            label="Issue Date"
                            value={item.issueDate}
                            onChange={(value) =>
                              updateCertification(
                                index,
                                "issueDate",
                                value
                              )
                            }
                            placeholder="Jan 2025"
                          />

                          <InputField
                            label="Credential URL"
                            value={item.credentialUrl}
                            onChange={(value) =>
                              updateCertification(
                                index,
                                "credentialUrl",
                                value
                              )
                            }
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                    ))}

                    {formData.certifications.length === 0 && (
                      <EmptyHint>
                        Add your professional certifications.
                      </EmptyHint>
                    )}

                    <AddButton
                      onClick={addCertification}
                      label="Add Certification"
                    />
                  </div>
                </section>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Validation error */}

        {validationError && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {validationError}
          </div>
        )}

        {/* Navigation buttons */}

        <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-border pt-6 sm:flex-row">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentStep === 0 || isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {currentStep < steps.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  {isEditMode ? "Update Resume" : "Save Resume"}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// Reusable input component
// --------------------------------------------------

interface InputFieldProps {
  label: string;
  value: string | number | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  inputType?: string;
  disabled?: boolean;
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  inputType = "text",
  disabled = false,
}: InputFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-foreground">
        {label}
      </label>

      <input
        type={inputType}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}

// --------------------------------------------------
// Reusable textarea component
// --------------------------------------------------

interface TextAreaFieldProps {
  label: string;
  value: string | number | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: TextAreaFieldProps) {
  return (
    <div className="mt-4">
      <label className="mb-2 block text-sm font-semibold text-foreground">
        {label}
      </label>

      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-primary"
      />
    </div>
  );
}

// --------------------------------------------------
// Empty state component
// --------------------------------------------------

function EmptyHint({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

// --------------------------------------------------
// Add button
// --------------------------------------------------

function AddButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-xl border border-dashed border-primary/50 px-4 py-3 text-sm font-semibold text-primary transition hover:bg-primary/5"
    >
      <Plus className="h-4 w-4" />
      {label}
    </button>
  );
}

// --------------------------------------------------
// Remove button
// --------------------------------------------------

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Remove entry"
      className="rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
