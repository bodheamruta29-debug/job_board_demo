import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Modal from './components/Modal';
import ApplicationForm from './components/ApplicationForm';
import JobBoardPage from './pages/JobBoardPage';
import JobDetailsPage from './pages/JobDetailsPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

function PublicLayout({ children, onOpenTalentPool }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <Navbar onOpenTalentPool={onOpenTalentPool} />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}

export default function App() {
  const [talentPoolOpen, setTalentPoolOpen] = useState(false);

  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <PublicLayout onOpenTalentPool={() => setTalentPoolOpen(true)}>
                  <JobBoardPage onOpenTalentPool={() => setTalentPoolOpen(true)} />
                </PublicLayout>
              }
            />
            <Route
              path="/jobs/:identifier"
              element={
                <PublicLayout onOpenTalentPool={() => setTalentPoolOpen(true)}>
                  <JobDetailsPage />
                </PublicLayout>
              }
            />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/*" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Global Submit Resume (Talent Pool) Modal */}
          <Modal
            isOpen={talentPoolOpen}
            onClose={() => setTalentPoolOpen(false)}
            title="Submit Your Resume"
            subtitle="Join our clinical talent pool so recruiters can match you with upcoming roles."
          >
            <ApplicationForm job={null} />
          </Modal>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
