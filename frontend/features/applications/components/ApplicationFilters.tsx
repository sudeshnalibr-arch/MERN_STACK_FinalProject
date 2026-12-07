import type {
  ApplicationFilters as Filters,
  ApplicationStatus,
} from "../application.types";

interface ApplicationFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function ApplicationFilters({
  filters,
  onChange,
}: ApplicationFiltersProps) {
  const updateStatus = (status: string) => {
    onChange({
      ...filters,
      status: status
        ? (status as ApplicationStatus)
        : undefined,
      page: 1,
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        className="form-input max-w-xs"
        value={filters.status ?? ""}
        onChange={(event) => updateStatus(event.target.value)}
      >
        <option value="">All statuses</option>
        <option value="submitted">Submitted</option>
        <option value="under_review">Under Review</option>
        <option value="shortlisted">Shortlisted</option>
        <option value="interview">Interview</option>
        <option value="accepted">Accepted</option>
        <option value="rejected">Rejected</option>
        <option value="withdrawn">Withdrawn</option>
      </select>
    </div>
  );
}