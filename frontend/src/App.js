import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Layout from "@/components/Layout";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Resumes from "@/pages/Resumes";
import ResumeDetail from "@/pages/ResumeDetail";
import JobMatch from "@/pages/JobMatch";
import Interview from "@/pages/Interview";
import MockInterview from "@/pages/MockInterview";
import CodingTest from "@/pages/CodingTest";
import CodingProblem from "@/pages/CodingProblem";
import Analytics from "@/pages/Analytics";
import Profile from "@/pages/Profile";
import Admin from "@/pages/Admin";
import "@/App.css";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ className: "font-mono text-xs" }} />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/app/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="resumes" element={<Resumes />} />
                    <Route path="resumes/:id" element={<ResumeDetail />} />
                    <Route path="job-match" element={<JobMatch />} />
                    <Route path="interview" element={<Interview />} />
                    <Route path="interview/:id" element={<MockInterview />} />
                    <Route path="coding" element={<CodingTest />} />
                    <Route path="coding/:id" element={<CodingProblem />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="profile" element={<Profile />} />
                    <Route
                      path="admin"
                      element={
                        <ProtectedRoute requireAdmin>
                          <Admin />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
