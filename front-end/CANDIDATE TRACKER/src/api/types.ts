import type {
  Application,
  ApplicationStatus,
  ApplicationQuery,
  Candidate,
  CandidateQuery,
  CreateApplicationInput,
  CreateCandidateInput,
  DashboardMetrics,
  UpdateApplicationInput,
  UpdateCandidateInput,
} from '@candidate-tracker/shared';

export type Paginated<T> = {
  data: T[];
  page: number;
  limit: number;
  total: number;
};

export type CandidateDetail = Candidate & { applications: Application[] };

export type CandidateSummary = Pick<Candidate, 'id' | 'name' | 'email'>;

export type ApplicationWithCandidate = Application & { candidate: CandidateSummary };

export type { ApplicationStatus };
export type { Candidate, CandidateQuery, CreateCandidateInput, UpdateCandidateInput };
export type { Application, ApplicationQuery, CreateApplicationInput, UpdateApplicationInput };
export type { DashboardMetrics };
