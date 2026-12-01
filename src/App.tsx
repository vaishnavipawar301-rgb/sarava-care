import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AiAgentPage } from './pages/AiAgentPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { MentalWellnessPage } from './pages/MentalWellnessPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { MedicinePage } from './pages/MedicinePage';
import { RecordsPage } from './pages/RecordsPage';
import { AwarenessPage } from './pages/AwarenessPage';
import { ProfilePage } from './pages/ProfilePage';
import { PatientDashboardPage } from './pages/PatientDashboardPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/patient-dashboard" element={<PatientDashboardPage />} />
            <Route path="/ai-agent" element={<AiAgentPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/mental-wellness" element={<MentalWellnessPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/medicines" element={<MedicinePage />} />
            <Route path="/records" element={<RecordsPage />} />
            <Route path="/awareness" element={<AwarenessPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
