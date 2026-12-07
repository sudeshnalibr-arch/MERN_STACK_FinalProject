
export type AssessmentCategory =
  | "technical"
  | "aptitude"
  | "coding"
  | "communication"
  | "general";

export type AssessmentDifficulty = "easy" | "medium" | "hard";

export type QuestionType =
  | "mcq"
  | "multiple-select"
  | "true-false"
  | "descriptive"
  | "coding";

// export type AssessmentStatus = "draft" | "published" | "archived";

export interface AssessmentOption {
  _id?: string;
  text: string;
}

export interface AssessmentQuestion {
  _id?: string;
  question: string;
  questionType: QuestionType;
  options: AssessmentOption[];
  correctAnswers?: string[];
  explanation?: string;
  marks: number;
  difficulty?: AssessmentDifficulty;
  order: number;
}

export interface Assessment {
  _id: string;
  title: string;
  description: string;
  category: AssessmentCategory;
  difficulty: AssessmentDifficulty;
  duration: number;
  totalMarks: number;
  passingMarks: number;
  isPublished: boolean;
  startDate?: string | null;
  endDate?: string | null;
  createdBy: string | { _id: string; name: string; email?: string };
  questions?: AssessmentQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentFormData {
  title: string;
  description: string;
  category: AssessmentCategory;
  difficulty: AssessmentDifficulty;
  duration: number;
  passingMarks: number;
  isPublished: boolean;
  startDate?: string | null;
  endDate?: string | null;
  questions: Omit<AssessmentQuestion, "_id">[];
}

export interface AssessmentFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: AssessmentCategory;
  difficulty?: AssessmentDifficulty;
  isPublished?: boolean;
}

export interface AssessmentListResponse {
  success: boolean;
  message: string;
  data: Assessment[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AssessmentResponse {
  success: boolean;
  message: string;
  data: {
    assessment: Assessment;
    questions?: AssessmentQuestion[];
  };
}

export interface AssessmentAnswer {
  questionId: string;
  selectedAnswers: string[];
  writtenAnswer?: string;
  isCorrect?: boolean | null;
  marksObtained?: number;
}

export type AttemptStatus =
  | "in-progress"
  | "submitted"
  | "evaluated"
  | "abandoned";

export interface AssessmentAttempt {
  _id: string;
  assessmentId: string | Assessment;
  userId: string | { _id: string; name: string; email?: string };
  answers: AssessmentAnswer[];
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  status: AttemptStatus;
  startedAt: string;
  submittedAt?: string | null;
  timeTaken?: number;
  passed?: boolean | null;
}

export interface StartAttemptResponse {
  success: boolean;
  message: string;
  data: {
    attemptId: string;
    assessment: {
      title: string;
      duration: number;
      totalMarks: number;
      passingMarks: number;
    };
    questions: AssessmentQuestion[];
    startedAt: string;
    resumed: boolean;
  };
}

export interface SubmitAssessmentPayload {
  answers: Array<{
    questionId: string;
    selectedAnswers?: string[];
    writtenAnswer?: string;
  }>;
}

export interface SubmitAssessmentResponse {
  success: boolean;
  message: string;
  data: {
    attemptId: string;
    status: AttemptStatus;
    totalMarks: number;
    obtainedMarks: number;
    percentage: number;
    passed: boolean | null;
    pendingEvaluationCount: number;
  };
}

export interface AttemptsResponse {
  success: boolean;
  message: string;
  data: AssessmentAttempt[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AssessmentResultAttempt
  extends Omit<AssessmentAttempt, "assessmentId"> {
  assessmentId:
    | string
    | {
        _id: string;
        title: string;
        category: AssessmentCategory;
        difficulty: AssessmentDifficulty;
        duration: number;
        passingMarks: number;
      };
}

export interface AssessmentResult {
  attempt: AssessmentResultAttempt;
  answerDetails: AssessmentResultAnswerDetail[];
}

export interface AttemptResultResponse {
  success: boolean;
  message: string;
  data: AssessmentResult;
}

export interface AssessmentResultQuestion {
  _id: string;
  question: string;
  questionType: QuestionType;
  options: AssessmentOption[];
  explanation?: string;
  marks: number;
}

export interface AssessmentResultAnswerDetail {
  question: AssessmentResultQuestion;
  selectedAnswers: string[];
  writtenAnswer?: string;
  isCorrect: boolean | null;
  marksObtained: number;
}

// export interface AssessmentResult {
//   attempt: AssessmentAttempt & {
//     assessmentId:
//       | string
//       | {
//           _id: string;
//           title: string;
//           category: AssessmentCategory;
//           difficulty: AssessmentDifficulty;
//           duration: number;
//           passingMarks: number;
//         };
//   };
//   answerDetails: AssessmentResultAnswerDetail[];
// }

