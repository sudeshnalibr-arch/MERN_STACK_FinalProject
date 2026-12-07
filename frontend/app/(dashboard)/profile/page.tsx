"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { motion, AnimatePresence } from "framer-motion";

import {
  UserRound,
  Camera,
  Save,
  X,
  Edit3,
  Loader2,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Code2,
  Globe,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Link as LinkIcon,
  RotateCcw,
} from "lucide-react";

import { SiGithub, SiLinkerd } from "@icons-pack/react-simple-icons";

import axiosInstance from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";
import RoleAccess from "@/features/dashboard/components/RoleAccess";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  profileImage?: string | null;
  phone?: string | null;
  isActive?: boolean;
  isEmailVerified?: boolean;
}

interface UserData {
  _id: string;
  name: string;
  email: string;
  role: string;
  profileImage?: string | null;
  phone?: string | null;
  isActive?: boolean;
  isEmailVerified?: boolean;
}

interface Education {
  degree: string;
  institution: string;
  fieldOfStudy: string;
  startYear?: number;
  endYear?: number | null;
}

interface CandidateProfile {
  _id?: string;
  userId?: string | { _id: string };
  headline?: string;
  summary?: string;
  skills?: string[];
  experienceYears?: number;
  education?: Education[];
  currentLocation?: string;
  preferredJobRoles?: string[];
  portfolioUrl?: string;
  linkedInUrl?: string;
  githubUrl?: string;
}

interface UserForm {
  name: string;
  phone: string;
}

interface CandidateForm {
  headline: string;
  summary: string;
  skills: string[];
  experienceYears: number;
  education: Education[];
  currentLocation: string;
  preferredJobRoles: string[];
  portfolioUrl: string;
  linkedInUrl: string;
  githubUrl: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// --------------------------------------------------
// DEFAULT VALUES
// --------------------------------------------------

const emptyCandidateForm: CandidateForm = {
  headline: "",
  summary: "",
  skills: [],
  experienceYears: 0,
  education: [],
  currentLocation: "",
  preferredJobRoles: [],
  portfolioUrl: "",
  linkedInUrl: "",
  githubUrl: "",
};

// --------------------------------------------------
// REUSABLE UI COMPONENTS
// --------------------------------------------------

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="rounded-xl bg-primary/10 p-3 text-primary">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-card-foreground">{title}</h2>

        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function FormField({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon?: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium text-card-foreground">
        {Icon && <Icon size={15} className="text-muted-foreground" />}
        {label}
      </label>

      {children}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-80";

const textareaClass =
  "w-full min-h-28 rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-80";

function ActionButton({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "outline" | "danger";
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const styles = {
    primary: "bg-primary text-primary-foreground hover:opacity-90",
    outline:
      "border border-border bg-background text-foreground hover:bg-muted",
    danger: "border border-red-500/30 text-red-600 hover:bg-red-500/10",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]}`}
    >
      {children}
    </button>
  );
}

// --------------------------------------------------
// MAIN PROFILE COMPONENT
// --------------------------------------------------

function ProfileContent() {
  const queryClient = useQueryClient();

  const { user: reduxUser, role } = useAuth();

  // Redux user type may vary depending on your auth slice.
  const authUser = reduxUser as unknown as AuthUser | null;

  const userId = authUser?._id;

  const isCandidate = role === "candidate";

  // ----------------------------------------------
  // STATES
  // ----------------------------------------------

  const [isEditingPersonal, setIsEditingPersonal] = useState(false);

  const [isEditingCandidate, setIsEditingCandidate] = useState(false);

  const [userForm, setUserForm] = useState<UserForm>({
    name: "",
    phone: "",
  });

  const [candidateForm, setCandidateForm] =
    useState<CandidateForm>(emptyCandidateForm);

  const [newSkill, setNewSkill] = useState("");
  const [newJobRole, setNewJobRole] = useState("");

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // ----------------------------------------------
  // GET USER INFORMATION
  // ----------------------------------------------

  const userQuery = useQuery({
    queryKey: ["user", userId],

    enabled: Boolean(userId),

    queryFn: async () => {
      const response = await axiosInstance.get<ApiResponse<UserData>>(
        `/users/${userId}`,
      );

      return response.data.data;
    },
  });

  const user = userQuery.data;

  // ----------------------------------------------
  // GET CANDIDATE PROFILE
  // ----------------------------------------------

  const candidateQuery = useQuery({
    queryKey: ["candidate-profile"],

    enabled: Boolean(userId) && isCandidate,

    queryFn: async () => {
      const response = await axiosInstance.get<ApiResponse<CandidateProfile>>(
        "/candidates/profile/me",
      );

      return response.data.data;
    },
  });

  const candidateProfile = candidateQuery.data;

  // ----------------------------------------------
  // SYNC USER DATA WITH FORM
  // ----------------------------------------------

  useEffect(() => {
    if (!user) return;

    setUserForm({
      name: user.name || "",
      phone: user.phone || "",
    });
  }, [user]);

  // ----------------------------------------------
  // SYNC CANDIDATE DATA WITH FORM
  // ----------------------------------------------

  useEffect(() => {
    if (!candidateProfile) return;

    setCandidateForm({
      headline: candidateProfile.headline || "",
      summary: candidateProfile.summary || "",
      skills: candidateProfile.skills || [],
      experienceYears: candidateProfile.experienceYears || 0,

      education: (candidateProfile.education || []).map((item) => ({
        ...item,
      })),

      currentLocation: candidateProfile.currentLocation || "",

      preferredJobRoles: candidateProfile.preferredJobRoles || [],

      portfolioUrl: candidateProfile.portfolioUrl || "",
      linkedInUrl: candidateProfile.linkedInUrl || "",
      githubUrl: candidateProfile.githubUrl || "",
    });
  }, [candidateProfile]);

  // ----------------------------------------------
  // PERSONAL INFORMATION UPDATE
  // ----------------------------------------------

  const updateUserMutation = useMutation({
    mutationFn: async (payload: UserForm) => {
      const response = await axiosInstance.patch(`/users/${userId}`, payload);

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["user", userId],
      });

      setIsEditingPersonal(false);

      setNotice({
        type: "success",
        message: "Personal information updated successfully.",
      });
    },

    onError: (error: any) => {
      setNotice({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to update personal information.",
      });
    },
  });

  // ----------------------------------------------
  // CANDIDATE PROFILE UPDATE
  // ----------------------------------------------

  const updateCandidateMutation = useMutation({
    mutationFn: async (payload: CandidateForm) => {
      const response = await axiosInstance.patch(
        "/candidates/profile/me",
        payload,
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["candidate-profile"],
      });

      setIsEditingCandidate(false);

      setNotice({
        type: "success",
        message: "Professional profile updated successfully.",
      });
    },

    onError: (error: any) => {
      setNotice({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to update professional information.",
      });
    },
  });

  // ----------------------------------------------
  // PROFILE IMAGE UPLOAD
  // ----------------------------------------------

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();

      formData.append("profileImage", file);

      const response = await axiosInstance.patch(
        `/users/${userId}/profile-image`,
        formData,
      );

      console.log("Selected file:", file);
      console.log("FormData file:", formData.get("profileImage"));
      console.log("FormData entries:", [...formData.entries()]);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["user", userId],
      });

      clearImageSelection();

      setNotice({
        type: "success",
        message: "Profile picture updated successfully.",
      });
    },

    onError: (error: any) => {
      setNotice({
        type: "error",
        message:
          error.response?.data?.message || "Unable to upload profile picture.",
      });
    },
  });

  // ----------------------------------------------
  // PERSONAL FORM HANDLERS
  // ----------------------------------------------

  const handleUserChange = (field: keyof UserForm, value: string) => {
    setUserForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handlePersonalSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    if (!userForm.name.trim()) {
      setNotice({
        type: "error",
        message: "Name is required.",
      });
      return;
    }

    updateUserMutation.mutate({
      name: userForm.name.trim(),
      phone: userForm.phone.trim(),
    });
  };

  const cancelPersonalEdit = () => {
    if (!user) return;

    setUserForm({
      name: user.name || "",
      phone: user.phone || "",
    });

    setIsEditingPersonal(false);
  };

  // ----------------------------------------------
  // CANDIDATE FORM HANDLERS
  // ----------------------------------------------

  const handleCandidateChange = (
    field: keyof CandidateForm,
    value: string | number,
  ) => {
    setCandidateForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCandidateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    const validEducation = candidateForm.education.map((item) => ({
      degree: item.degree.trim(),
      institution: item.institution.trim(),
      fieldOfStudy: item.fieldOfStudy.trim(),

      ...(item.startYear ? { startYear: Number(item.startYear) } : {}),

      endYear:
        item.endYear === undefined ||
        item.endYear === null ||
        item.endYear === 0
          ? null
          : Number(item.endYear),
    }));

    if (validEducation.some((item) => !item.degree || !item.institution)) {
      setNotice({
        type: "error",
        message:
          "Please enter the degree and institution for every education entry.",
      });
      return;
    }

    updateCandidateMutation.mutate({
      ...candidateForm,
      headline: candidateForm.headline.trim(),
      summary: candidateForm.summary.trim(),
      currentLocation: candidateForm.currentLocation.trim(),
      education: validEducation,
    });
  };

  const cancelCandidateEdit = () => {
    if (!candidateProfile) return;

    setCandidateForm({
      headline: candidateProfile.headline || "",
      summary: candidateProfile.summary || "",
      skills: [...(candidateProfile.skills || [])],
      experienceYears: candidateProfile.experienceYears || 0,

      education: (candidateProfile.education || []).map((item) => ({
        ...item,
      })),

      currentLocation: candidateProfile.currentLocation || "",

      preferredJobRoles: [...(candidateProfile.preferredJobRoles || [])],

      portfolioUrl: candidateProfile.portfolioUrl || "",
      linkedInUrl: candidateProfile.linkedInUrl || "",
      githubUrl: candidateProfile.githubUrl || "",
    });

    setIsEditingCandidate(false);
  };

  // ----------------------------------------------
  // SKILLS
  // ----------------------------------------------

  const addSkill = () => {
    const skill = newSkill.trim();

    if (!skill) return;

    if (
      candidateForm.skills.some(
        (item) => item.toLowerCase() === skill.toLowerCase(),
      )
    ) {
      setNewSkill("");
      return;
    }

    if (candidateForm.skills.length >= 50) {
      setNotice({
        type: "error",
        message: "You can add up to 50 skills.",
      });
      return;
    }

    setCandidateForm((previous) => ({
      ...previous,
      skills: [...previous.skills, skill],
    }));

    setNewSkill("");
  };

  const removeSkill = (skill: string) => {
    setCandidateForm((previous) => ({
      ...previous,
      skills: previous.skills.filter((item) => item !== skill),
    }));
  };

  // ----------------------------------------------
  // PREFERRED JOB ROLES
  // ----------------------------------------------

  const addJobRole = () => {
    const jobRole = newJobRole.trim();

    if (!jobRole) return;

    if (
      candidateForm.preferredJobRoles.some(
        (item) => item.toLowerCase() === jobRole.toLowerCase(),
      )
    ) {
      setNewJobRole("");
      return;
    }

    if (candidateForm.preferredJobRoles.length >= 20) {
      setNotice({
        type: "error",
        message: "You can add up to 20 preferred job roles.",
      });
      return;
    }

    setCandidateForm((previous) => ({
      ...previous,
      preferredJobRoles: [...previous.preferredJobRoles, jobRole],
    }));

    setNewJobRole("");
  };

  const removeJobRole = (jobRole: string) => {
    setCandidateForm((previous) => ({
      ...previous,
      preferredJobRoles: previous.preferredJobRoles.filter(
        (item) => item !== jobRole,
      ),
    }));
  };

  // ----------------------------------------------
  // EDUCATION
  // ----------------------------------------------

  const addEducation = () => {
    if (candidateForm.education.length >= 20) {
      setNotice({
        type: "error",
        message: "You can add up to 20 education entries.",
      });
      return;
    }

    setCandidateForm((previous) => ({
      ...previous,
      education: [
        ...previous.education,
        {
          degree: "",
          institution: "",
          fieldOfStudy: "",
          startYear: undefined,
          endYear: null,
        },
      ],
    }));
  };

  const updateEducation = (
    index: number,
    field: keyof Education,
    value: string,
  ) => {
    setCandidateForm((previous) => ({
      ...previous,

      education: previous.education.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,

              [field]:
                field === "startYear"
                  ? value === ""
                    ? undefined
                    : Number(value)
                  : field === "endYear"
                    ? value === ""
                      ? null
                      : Number(value)
                    : value,
            }
          : item,
      ),
    }));
  };

  const removeEducation = (index: number) => {
    setCandidateForm((previous) => ({
      ...previous,
      education: previous.education.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  // ----------------------------------------------
  // IMAGE HANDLERS
  // ----------------------------------------------

  const clearImageSelection = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setNotice({
        type: "error",
        message: "Only JPG, PNG and WEBP images are allowed.",
      });

      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setNotice({
        type: "error",
        message: "Image size must be less than 2 MB.",
      });

      event.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setNotice(null);
  };

  const handleImageUpload = () => {
    if (!selectedImage) return;

    uploadImageMutation.mutate(selectedImage);
  };

  // ----------------------------------------------
  // LOADING AND ERROR STATES
  // ----------------------------------------------

  if (userQuery.isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (userQuery.isError || !user) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <AlertCircle size={35} className="mx-auto mb-3 text-red-500" />

        <h2 className="font-semibold">Unable to load profile</h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Please refresh the page and try again.
        </p>

        <div className="mt-4">
          <ActionButton onClick={() => userQuery.refetch()}>
            <RotateCcw size={16} />
            Retry
          </ActionButton>
        </div>
      </div>
    );
  }

  if (isCandidate && candidateQuery.isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  // ----------------------------------------------
  // MAIN UI
  // ----------------------------------------------

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">
      {/* PAGE HEADER */}

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage your personal information and profile details.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm">
          <span
            className={`h-2 w-2 rounded-full ${
              user.isActive ? "bg-emerald-500" : "bg-red-500"
            }`}
          />

          <span className="capitalize text-card-foreground">{user.role}</span>
        </div>
      </motion.div>

      {/* NOTICE */}

      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              notice.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 size={19} className="mt-0.5" />
            ) : (
              <AlertCircle size={19} className="mt-0.5" />
            )}

            <p className="flex-1 text-sm">{notice.message}</p>

            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROFILE SUMMARY */}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
      >
        <div className="h-28 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600" />

        <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:px-8">
          <div className="-mt-14 flex items-end gap-4">
            <div className="relative h-28 w-28 shrink-0">
              {imagePreview || user.profileImage ? (
                <img
                  src={imagePreview || user.profileImage || ""}
                  alt="Profile"
                  className="h-28 w-28 rounded-2xl border-4 border-card bg-muted object-cover shadow-md"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-card bg-muted shadow-md">
                  <UserRound size={48} className="text-muted-foreground" />
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadImageMutation.isPending}
                title="Change profile picture"
                className="absolute -bottom-2 -right-2 rounded-full border-2 border-card bg-primary p-2 text-primary-foreground shadow-md transition hover:scale-105 disabled:opacity-50"
              >
                <Camera size={17} />
              </button>
            </div>
          </div>

          <div className="min-w-0 flex-1 pt-2 sm:pb-1">
            <h2 className="truncate text-xl font-bold text-card-foreground">
              {user.name}
            </h2>

            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <Mail size={15} />
              <span className="truncate">{user.email}</span>
            </p>

            <p className="mt-2 text-xs capitalize text-muted-foreground">
              {user.role} account
            </p>
          </div>
        </div>

        {/* IMAGE UPLOAD CONTROLS */}

        <div className="border-t border-border px-5 py-5 sm:px-8">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleImageSelect}
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-card-foreground">
                Profile Picture
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                JPG, PNG or WEBP. Maximum file size: 2 MB.
              </p>

              {selectedImage && (
                <p className="mt-1 text-xs text-primary">
                  Selected: {selectedImage.name}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <ActionButton
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={16} />
                Choose Image
              </ActionButton>

              {selectedImage && (
                <>
                  <ActionButton
                    onClick={handleImageUpload}
                    disabled={uploadImageMutation.isPending}
                  >
                    {uploadImageMutation.isPending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    Upload Image
                  </ActionButton>

                  <ActionButton
                    variant="outline"
                    onClick={clearImageSelection}
                    disabled={uploadImageMutation.isPending}
                  >
                    Cancel
                  </ActionButton>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* PERSONAL INFORMATION */}

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <SectionHeading
            icon={UserRound}
            title="Personal Information"
            description="Update your basic account information."
          />

          {!isEditingPersonal && (
            <ActionButton
              variant="outline"
              onClick={() => {
                setNotice(null);
                setIsEditingPersonal(true);
              }}
            >
              <Edit3 size={16} />
              Edit Profile
            </ActionButton>
          )}
        </div>

        <form onSubmit={handlePersonalSubmit}>
          <fieldset
            disabled={!isEditingPersonal}
            className="grid gap-5 sm:grid-cols-2 disabled:opacity-80"
          >
            <FormField label="Full Name" icon={UserRound}>
              <input
                className={inputClass}
                value={userForm.name}
                onChange={(event) =>
                  handleUserChange("name", event.target.value)
                }
                placeholder="Enter your full name"
                required
                minLength={2}
                maxLength={100}
              />
            </FormField>

            <FormField label="Email Address" icon={Mail}>
              <input
                className={`${inputClass} cursor-not-allowed`}
                value={user.email || ""}
                disabled
                readOnly
              />

              <p className="text-xs text-muted-foreground">
                Email changes are currently not supported.
              </p>
            </FormField>

            <FormField label="Phone Number" icon={Phone}>
              <input
                className={inputClass}
                value={userForm.phone}
                onChange={(event) =>
                  handleUserChange("phone", event.target.value)
                }
                placeholder="Enter your phone number"
                maxLength={20}
              />
            </FormField>

            <FormField label="Account Role" icon={Briefcase}>
              <input
                className={`${inputClass} cursor-not-allowed capitalize`}
                value={user.role}
                disabled
                readOnly
              />
            </FormField>
          </fieldset>

          {isEditingPersonal && (
            <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-border pt-5">
              <ActionButton
                variant="outline"
                onClick={cancelPersonalEdit}
                disabled={updateUserMutation.isPending}
              >
                <X size={16} />
                Cancel
              </ActionButton>

              <ActionButton
                type="submit"
                disabled={updateUserMutation.isPending}
              >
                {updateUserMutation.isPending ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                Save Changes
              </ActionButton>
            </div>
          )}
        </form>
      </motion.section>

      {/* CANDIDATE PROFESSIONAL INFORMATION */}

      {isCandidate && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-7"
        >
          <form onSubmit={handleCandidateSubmit} className="space-y-7">
            {/* PROFESSIONAL SUMMARY */}

            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <SectionHeading
                  icon={Briefcase}
                  title="Professional Information"
                  description="Tell recruiters about your experience and career goals."
                />

                {!isEditingCandidate && (
                  <ActionButton
                    variant="outline"
                    onClick={() => {
                      setNotice(null);
                      setIsEditingCandidate(true);
                    }}
                  >
                    <Edit3 size={16} />
                    Edit Profile
                  </ActionButton>
                )}
              </div>

              <fieldset
                disabled={!isEditingCandidate}
                className="space-y-5 disabled:opacity-80"
              >
                <FormField label="Professional Headline">
                  <input
                    className={inputClass}
                    value={candidateForm.headline}
                    onChange={(event) =>
                      handleCandidateChange("headline", event.target.value)
                    }
                    placeholder="e.g. Full Stack Developer | Node.js | React"
                    maxLength={150}
                  />
                </FormField>

                <FormField label="Professional Summary">
                  <textarea
                    className={textareaClass}
                    value={candidateForm.summary}
                    onChange={(event) =>
                      handleCandidateChange("summary", event.target.value)
                    }
                    placeholder="Write a short introduction about your professional background..."
                    maxLength={3000}
                  />
                </FormField>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Years of Experience" icon={Briefcase}>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      className={inputClass}
                      value={candidateForm.experienceYears}
                      onChange={(event) =>
                        handleCandidateChange(
                          "experienceYears",
                          Number(event.target.value),
                        )
                      }
                    />
                  </FormField>

                  <FormField label="Current Location" icon={MapPin}>
                    <input
                      className={inputClass}
                      value={candidateForm.currentLocation}
                      onChange={(event) =>
                        handleCandidateChange(
                          "currentLocation",
                          event.target.value,
                        )
                      }
                      placeholder="e.g. Kolkata, India"
                      maxLength={150}
                    />
                  </FormField>
                </div>

                {/* SKILLS */}

                <FormField label="Skills" icon={Code2}>
                  {candidateForm.skills.length > 0 ? (
                    <div className="mb-3 flex flex-wrap gap-2">
                      {candidateForm.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-sm text-primary"
                        >
                          {skill}

                          {isEditingCandidate && (
                            <button
                              type="button"
                              onClick={() => removeSkill(skill)}
                              aria-label={`Remove ${skill}`}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mb-3 text-sm text-muted-foreground">
                      No skills added yet.
                    </p>
                  )}

                  {isEditingCandidate && (
                    <div className="flex gap-2">
                      <input
                        className={inputClass}
                        value={newSkill}
                        onChange={(event) => setNewSkill(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            addSkill();
                          }
                        }}
                        placeholder="Enter a skill"
                      />

                      <ActionButton onClick={addSkill}>
                        <Plus size={16} />
                        Add
                      </ActionButton>
                    </div>
                  )}
                </FormField>

                {/* PREFERRED JOB ROLES */}

                <FormField label="Preferred Job Roles" icon={Briefcase}>
                  {candidateForm.preferredJobRoles.length > 0 ? (
                    <div className="mb-3 flex flex-wrap gap-2">
                      {candidateForm.preferredJobRoles.map((jobRole) => (
                        <span
                          key={jobRole}
                          className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1.5 text-sm"
                        >
                          {jobRole}

                          {isEditingCandidate && (
                            <button
                              type="button"
                              onClick={() => removeJobRole(jobRole)}
                              aria-label={`Remove ${jobRole}`}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mb-3 text-sm text-muted-foreground">
                      No preferred job roles added.
                    </p>
                  )}

                  {isEditingCandidate && (
                    <div className="flex gap-2">
                      <input
                        className={inputClass}
                        value={newJobRole}
                        onChange={(event) => setNewJobRole(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            addJobRole();
                          }
                        }}
                        placeholder="e.g. Backend Developer"
                      />

                      <ActionButton onClick={addJobRole}>
                        <Plus size={16} />
                        Add
                      </ActionButton>
                    </div>
                  )}
                </FormField>
              </fieldset>
            </div>

            {/* EDUCATION */}

            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <SectionHeading
                  icon={GraduationCap}
                  title="Education"
                  description="Add your academic qualifications."
                />

                {isEditingCandidate && (
                  <ActionButton variant="outline" onClick={addEducation}>
                    <Plus size={16} />
                    Add Education
                  </ActionButton>
                )}
              </div>

              <fieldset
                disabled={!isEditingCandidate}
                className="space-y-5 disabled:opacity-80"
              >
                {candidateForm.education.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border py-8 text-center">
                    <GraduationCap
                      size={30}
                      className="mx-auto mb-2 text-muted-foreground"
                    />

                    <p className="text-sm text-muted-foreground">
                      No education details added yet.
                    </p>

                    {isEditingCandidate && (
                      <button
                        type="button"
                        onClick={addEducation}
                        className="mt-3 text-sm font-medium text-primary"
                      >
                        Add your education
                      </button>
                    )}
                  </div>
                )}

                {candidateForm.education.map((education, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-border bg-background p-4 sm:p-5"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-semibold text-card-foreground">
                        Education {index + 1}
                      </h3>

                      {isEditingCandidate && (
                        <button
                          type="button"
                          onClick={() => removeEducation(index)}
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10"
                          aria-label="Remove education"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField label="Degree">
                        <input
                          className={inputClass}
                          value={education.degree || ""}
                          onChange={(event) =>
                            updateEducation(index, "degree", event.target.value)
                          }
                          placeholder="e.g. B.Tech"
                          maxLength={150}
                        />
                      </FormField>

                      <FormField label="Institution">
                        <input
                          className={inputClass}
                          value={education.institution || ""}
                          onChange={(event) =>
                            updateEducation(
                              index,
                              "institution",
                              event.target.value,
                            )
                          }
                          placeholder="College or University"
                          maxLength={200}
                        />
                      </FormField>

                      <FormField label="Field of Study">
                        <input
                          className={inputClass}
                          value={education.fieldOfStudy || ""}
                          onChange={(event) =>
                            updateEducation(
                              index,
                              "fieldOfStudy",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. Computer Science"
                          maxLength={150}
                        />
                      </FormField>

                      <div className="grid grid-cols-2 gap-3">
                        <FormField label="Start Year">
                          <input
                            type="number"
                            min="1950"
                            max="2100"
                            className={inputClass}
                            value={education.startYear ?? ""}
                            onChange={(event) =>
                              updateEducation(
                                index,
                                "startYear",
                                event.target.value,
                              )
                            }
                            placeholder="2020"
                          />
                        </FormField>

                        <FormField label="End Year">
                          <input
                            type="number"
                            min="1950"
                            max="2100"
                            className={inputClass}
                            value={education.endYear ?? ""}
                            onChange={(event) =>
                              updateEducation(
                                index,
                                "endYear",
                                event.target.value,
                              )
                            }
                            placeholder="2024"
                          />
                        </FormField>
                      </div>
                    </div>
                  </div>
                ))}
              </fieldset>
            </div>

            {/* PROFESSIONAL LINKS */}

            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
              <SectionHeading
                icon={Globe}
                title="Professional Links"
                description="Share your portfolio and professional profiles."
              />

              <fieldset
                disabled={!isEditingCandidate}
                className="grid gap-5 disabled:opacity-80"
              >
                <FormField label="Portfolio Website" icon={LinkIcon}>
                  <input
                    type="url"
                    className={inputClass}
                    value={candidateForm.portfolioUrl}
                    onChange={(event) =>
                      handleCandidateChange("portfolioUrl", event.target.value)
                    }
                    placeholder="https://yourportfolio.com"
                  />
                </FormField>

                <FormField label="LinkedIn Profile" icon={SiLinkerd}>
                  <input
                    type="url"
                    className={inputClass}
                    value={candidateForm.linkedInUrl}
                    onChange={(event) =>
                      handleCandidateChange("linkedInUrl", event.target.value)
                    }
                    placeholder="https://linkedin.com/in/username"
                  />
                </FormField>

                <FormField label="GitHub Profile" icon={SiGithub}>
                  <input
                    type="url"
                    className={inputClass}
                    value={candidateForm.githubUrl}
                    onChange={(event) =>
                      handleCandidateChange("githubUrl", event.target.value)
                    }
                    placeholder="https://github.com/username"
                  />
                </FormField>
              </fieldset>
            </div>

            {/* CANDIDATE SAVE BUTTONS */}

            {isEditingCandidate && (
              <div className="flex flex-wrap justify-end gap-3 rounded-2xl border border-border bg-card p-5">
                <ActionButton
                  variant="outline"
                  onClick={cancelCandidateEdit}
                  disabled={updateCandidateMutation.isPending}
                >
                  <X size={16} />
                  Cancel
                </ActionButton>

                <ActionButton
                  type="submit"
                  disabled={updateCandidateMutation.isPending}
                >
                  {updateCandidateMutation.isPending ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  Save Professional Profile
                </ActionButton>
              </div>
            )}
          </form>
        </motion.section>
      )}

      {/* PROFILE COMPLETION MESSAGE */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border border-primary/20 bg-primary/5 p-5"
      >
        <div className="flex items-start gap-3">
          <FileText size={21} className="mt-0.5 text-primary" />

          <div>
            <h3 className="font-semibold text-card-foreground">
              Keep your profile updated
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              A complete profile helps recruiters and interviewers understand
              your background and professional experience.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// --------------------------------------------------
// PAGE EXPORT
// --------------------------------------------------

export default function ProfilePage() {
  return (
    <RoleAccess
      allowedRoles={["candidate", "recruiter", "interviewer", "admin"]}
    >
      <ProfileContent />
    </RoleAccess>
  );
}
