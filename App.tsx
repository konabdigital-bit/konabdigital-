
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import TransactionsPage from './pages/Transactions';
import BudgetPage from './pages/Budget';
import GoalsPage from './pages/Goals';
import AIAdvisor from './pages/AIAdvisor';
import AdminPage from './pages/Admin';
import ProfilePage from './pages/Profile';
import TransactionModal from './components/TransactionModal';

const AuthenticatedApp: React.FC = () => {
  const { user } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <Layout onOpenAddModal={() => setIsModalOpen(true)}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/budget" element={<BudgetPage />} />
        <Route path="/goals" element={<GoalsPage />} />
        <Route path="/advisor" element={<AIAdvisor />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <TransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </Layout>
  );
};

const AppRoutes: React.FC = () => {
  const { user } = useFinance();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/*" element={<AuthenticatedApp />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <FinanceProvider>
      <Router>
        <AppRoutes />
      </Router>
    </FinanceProvider>
  );
};

export default App;
