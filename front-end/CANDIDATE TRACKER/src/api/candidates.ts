import { http } from './http';
import type { Candidate, CandidateDetail, CandidateQuery, CreateCandidateInput, Paginated, UpdateCandidateInput } from './types';

export async function getCandidates(query: CandidateQuery): Promise<Paginated<Candidate>> {
  const res = await http.get('/api/candidates', { params: query });
  return res.data;
}

export async function getCandidate(id: string): Promise<CandidateDetail> {
  const res = await http.get(`/api/candidates/${id}`);
  return res.data;
}

export async function createCandidate(payload: CreateCandidateInput): Promise<Candidate> {
  const res = await http.post('/api/candidates', payload);
  return res.data;
}

export async function updateCandidate(id: string, payload: UpdateCandidateInput): Promise<Candidate> {
  const res = await http.patch(`/api/candidates/${id}`, payload);
  return res.data;
}

export async function deleteCandidate(id: string): Promise<void> {
  await http.delete(`/api/candidates/${id}`);
}

