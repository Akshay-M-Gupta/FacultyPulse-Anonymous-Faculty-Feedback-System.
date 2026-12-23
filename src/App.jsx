import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DataProvider } from './context/DataContext';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { FeedbackSuccessPage } from './pages/FeedbackSuccessPage';
import { DashboardPage } from './pages/DashboardPage';
import { FacultyListPage } from './pages/FacultyListPage';
import { FacultyReportPage } from './pages/FacultyReportPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { FeedbackRecordsPage } from './pages/FeedbackRecordsPage';
import { ComparePage } from './pages/ComparePage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <DataProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/feedback" element={<FeedbackPage />} />
                <Route path="/feedback/success" element={<FeedbackSuccessPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/faculty" element={<FacultyListPage />} />
                <Route path="/faculty/:id" element={<FacultyReportPage />} />
                <Route path="/subjects" element={<SubjectsPage />} />
                <Route path="/feedback-records" element={<FeedbackRecordsPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                {/* Fallback route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </DataProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
