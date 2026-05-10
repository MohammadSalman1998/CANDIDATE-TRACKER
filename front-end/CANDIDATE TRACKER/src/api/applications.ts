import { http } from './http';
import type {
  ApplicationQuery,
  ApplicationWithCandidate,
  CreateApplicationInput,
  Paginated,
  UpdateApplicationInput,
} from './types';

export async function getApplications(query: ApplicationQuery): Promise<Paginated<ApplicationWithCandidate>> {
  const res = await http.get('/api/applications', { params: query });
  return res.data;
}

export async function getApplication(id: string): Promise<ApplicationWithCandidate> {
  const res = await http.get(`/api/applications/${id}`);
  return res.data;
}

export async function createApplication(payload: CreateApplicationInput): Promise<ApplicationWithCandidate> {
  const res = await http.post('/api/applications', payload);
  return res.data;
}

export async function updateApplication(id: string, payload: UpdateApplicationInput): Promise<ApplicationWithCandidate> {
  const res = await http.patch(`/api/applications/${id}`, payload);
  return res.data;
}

export async function deleteApplication(id: string): Promise<void> {
  await http.delete(`/api/applications/${id}`);
}

