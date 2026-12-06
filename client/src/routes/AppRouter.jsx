import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { AppLayout } from '../layouts/AppLayout.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { PageLoader } from '../components/feedback/Loader.jsx';

import { LandingPage } from '../pages/LandingPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage.jsx';

const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage })));
const NotesPage = lazy(() => import('../pages/NotesPage.jsx').then((m) => ({ default: m.NotesPage })));
const NoteReaderPage = lazy(() => import('../pages/NoteReaderPage.jsx').then((m) => ({ default: m.NoteReaderPage })));
const LibraryPage = lazy(() => import('../pages/LibraryPage.jsx').then((m) => ({ default: m.LibraryPage })));
const ProfilePage = lazy(() => import('../pages/ProfilePage.jsx').then((m) => ({ default: m.ProfilePage })));
const GroupsPage = lazy(() => import('../pages/GroupsPage.jsx').then((m) => ({ default: m.GroupsPage })));
const DoubtsPage = lazy(() => import('../pages/DoubtsPage.jsx').then((m) => ({ default: m.DoubtsPage })));
const ChatPage = lazy(() => import('../pages/ChatPage.jsx').then((m) => ({ default: m.ChatPage })));
const QuizzesPage = lazy(() => import('../pages/QuizzesPage.jsx').then((m) => ({ default: m.QuizzesPage })));
const FlashcardsPage = lazy(() => import('../pages/FlashcardsPage.jsx').then((m) => ({ default: m.FlashcardsPage })));
const PlannerPage = lazy(() => import('../pages/PlannerPage.jsx').then((m) => ({ default: m.PlannerPage })));
const AiAssistantPage = lazy(() => import('../pages/AiAssistantPage.jsx').then((m) => ({ default: m.AiAssistantPage })));
const LeaderboardPage = lazy(() => import('../pages/LeaderboardPage.jsx').then((m) => ({ default: m.LeaderboardPage })));
const AdminPage = lazy(() => import('../pages/AdminPage.jsx').then((m) => ({ default: m.AdminPage })));
const FocusRoomsPage = lazy(() => import('../pages/FocusRoomsPage.jsx').then((m) => ({ default: m.FocusRoomsPage })));
const CollabDocsPage = lazy(() => import('../pages/CollabDocsPage.jsx').then((m) => ({ default: m.CollabDocsPage })));
const ExamPrepPage = lazy(() => import('../pages/ExamPrepPage.jsx').then((m) => ({ default: m.ExamPrepPage })));
const KnowledgeGraphPage = lazy(() => import('../pages/KnowledgeGraphPage.jsx').then((m) => ({ default: m.KnowledgeGraphPage })));
const MentorshipPage = lazy(() => import('../pages/MentorshipPage.jsx').then((m) => ({ default: m.MentorshipPage })));

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          <Route element={<AppLayout />}>
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/notes/:id" element={<NoteReaderPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/groups" element={<GroupsPage />} />
              <Route path="/doubts" element={<DoubtsPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/quizzes" element={<QuizzesPage />} />
              <Route path="/flashcards" element={<FlashcardsPage />} />
              <Route path="/planner" element={<PlannerPage />} />
              <Route path="/ai" element={<AiAssistantPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/focus-rooms" element={<FocusRoomsPage />} />
              <Route path="/collab-docs" element={<CollabDocsPage />} />
              <Route path="/exam-prep" element={<ExamPrepPage />} />
              <Route path="/knowledge-graph" element={<KnowledgeGraphPage />} />
              <Route path="/mentorship" element={<MentorshipPage />} />
            </Route>

            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
