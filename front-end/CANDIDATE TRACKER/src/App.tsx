import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './ui/components';
import { DashboardPage } from './pages/DashboardPage';
import { CandidatesListPage } from './pages/CandidatesListPage';
import { CandidateDetailPage } from './pages/CandidateDetailPage';
import { CandidateFormPage } from './pages/CandidateFormPage';
import { ApplicationsListPage } from './pages/ApplicationsListPage';
import { ApplicationFormPage } from './pages/ApplicationFormPage';

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />

        <Route path="/candidates" element={<CandidatesListPage />} />
        <Route path="/candidates/new" element={<CandidateFormPage mode="create" />} />
        <Route path="/candidates/:id" element={<CandidateDetailPage />} />
        <Route path="/candidates/:id/edit" element={<CandidateFormPage mode="edit" />} />

        <Route path="/applications" element={<ApplicationsListPage />} />
        <Route path="/applications/new" element={<ApplicationFormPage mode="create" />} />
        <Route path="/applications/:id/edit" element={<ApplicationFormPage mode="edit" />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
