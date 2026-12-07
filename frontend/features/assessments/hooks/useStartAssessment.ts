import { useMutation } from "@tanstack/react-query";
import { startAssessment } from "../assessment.api";

export function useStartAssessment() {
  return useMutation({
    mutationFn: startAssessment,
  });
}