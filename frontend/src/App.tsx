import { useEffect } from 'react';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Layout from './components/Layout/Layout';
import CompanyDetail from './pages/CompanyDetail/CompanyDetail';
import CompanyMap from './pages/CompanyMap/CompanyMap';
import Dashboard from './pages/Dashboard/Dashboard';
import Login from './pages/Login/Login';
import Profile from './pages/Profile/Profile';
import QuestGuild from './pages/QuestGuild/QuestGuild';
import Schedule from './pages/Schedule/Schedule';
import SkillBook from './pages/SkillBook/SkillBook';
import { useAuthStore } from './store/authStore';

function App() {
  const { isAuthenticated, initialize, initialized } = useAuthStore();

  useEffect(() => {
    console.log('App: Initializing auth store...');
    initialize();
  }, [initialize]);

  useEffect(() => {
    console.log('App state:', { isAuthenticated, initialized });
  }, [isAuthenticated, initialized]);

  if (!initialized) {
    return (
      <div className="loading-screen">
        🏰 Career Quest を読み込み中...
      </div>
    );
  }

  return (
    <Router>
      {!isAuthenticated ? (
        <>
          <Routes>
            <Route path="*" element={<Login />} />
          </Routes>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="dark"
          />
        </>
      ) : (
        <>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/quests" element={<QuestGuild />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/companies" element={<CompanyMap />} />
              <Route path="/companies/:id" element={<CompanyDetail />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/skills" element={<SkillBook />} />
            </Routes>
          </Layout>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="dark"
          />
        </>
      )}
    </Router>
  );
}

export default App;
