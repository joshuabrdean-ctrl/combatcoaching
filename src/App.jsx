import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Home from './pages/Home';
import Schedule from './pages/Schedule';
import Announcements from './pages/Announcements';
import Support from './pages/Support';
import Resources from './pages/Resources';
import Profile from './pages/Profile';

import AdminLayout from './pages/admin/AdminLayout';
import AdminSessions from './pages/admin/Sessions';
import AdminAnnouncements from './pages/admin/Announcements';
import AdminRequests from './pages/admin/Requests';
import AdminResources from './pages/admin/Resources';
import AdminParticipants from './pages/admin/Participants';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Participant app */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Home />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/news" element={<Announcements />} />
        <Route path="/support" element={<Support />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/profile" element={<Profile />} />

        {/* Staff app (Base44 email/password auth + admin role) */}
        <Route path="/staff" element={<AdminLayout />}>
          <Route index element={<Navigate to="/staff/sessions" replace />} />
          <Route path="sessions" element={<AdminSessions />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="requests" element={<AdminRequests />} />
          <Route path="resources" element={<AdminResources />} />
          <Route path="participants" element={<AdminParticipants />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
