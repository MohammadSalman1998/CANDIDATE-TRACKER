import { http } from './http';
import type { DashboardMetrics } from './types';

export async function getDashboard(): Promise<DashboardMetrics> {
  const res = await http.get('/api/dashboard');
  return res.data;
}

