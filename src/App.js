import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import useAuth from "./hooks/useAuth";
import Login from "./user/login";
import Registration from "./user/registration";
import MultiStepForm from "./components/multistepform/MultiStepForm";
import Dashboard from "./dashboard/Dashboard";
import ChatBot from "./chatBot/bot";
import PageLoader from "./components/PageLoader";
import ResetPassword from "./user/ResetPassword";

const AppRoutes = () => {
  const { user, fitnessData, loading, fitnessLoading, setFitnessData } = useAuth();
  const navigate = useNavigate();

  if (loading) return <PageLoader />;
  if (fitnessLoading) return <PageLoader />;  return (
    <Routes>
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Public routes */}
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <Registration /> : <Navigate to="/" />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Root: decide where to send user */}
      <Route
        path="/"
        element={
          !user
            ? <Navigate to="/login" />
            : fitnessData
            ? <Navigate to="/chatbot" />
            : <Navigate to="/onboarding" />
        }
      />

      {/* Onboarding: only for logged-in users without fitness data */}
      <Route
        path="/onboarding"
        element={
          !user
            ? <Navigate to="/login" />
            : fitnessData
            ? <Navigate to="/chatbot" />
            : <MultiStepForm onDone={(data) => { setFitnessData(data); navigate("/chatbot"); }} />
        }
      />

      {/* Chatbot: only for fully onboarded users */}
      <Route
        path="/chatbot"
        element={
          !user
            ? <Navigate to="/login" />
            : !fitnessData
            ? <Navigate to="/onboarding" />
            : <ChatBot fitnessData={fitnessData} onProfileUpdate={(data) => setFitnessData(data)} />
        }
      />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          !user
            ? <Navigate to="/login" />
            : !fitnessData
            ? <Navigate to="/onboarding" />
            : <Dashboard fitnessData={fitnessData} />
        }
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

const App = () => (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
);

export default App;
