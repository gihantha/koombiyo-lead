import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import SellersPage from './pages/SellersPage';
import SellerDetailPage from './pages/SellerDetailPage';
import AddSellerPage from './pages/AddSellerPage';
import HotLeadsPage from './pages/HotLeadsPage';
import Layout from './components/Layout';
import ScrapingPage from './pages/ScrapingPage';


function AppContent() {
  const isLoggedIn = !!sessionStorage.getItem('koombiyo_token');
  
  if (!isLoggedIn) {
    return (
      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    );
  }
  
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/overview" />} />
          <Route path="/overview" element={<OverviewPage />} />
          <Route path="/sellers" element={<SellersPage />} />
          <Route path="/hot-leads" element={<HotLeadsPage />} />
          <Route path="/sellers/:id" element={<SellerDetailPage />} />
          <Route path="/add" element={<AddSellerPage />} />
          <Route path="/scraping" element={<ScrapingPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;