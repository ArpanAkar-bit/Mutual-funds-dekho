/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ToastContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { ResearchPage } from './pages/ResearchPage';
import { FundDetailPage } from './pages/FundDetailPage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { GoalPlannerPage } from './pages/GoalPlannerPage';
import { DashboardPage } from './pages/DashboardPage';
import { DekhoAiPage } from './pages/DekhoAiPage';
import { BlogPage } from './pages/BlogPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { CompliancePage } from './pages/CompliancePage';
import { SplashCurtain } from './components/SplashCurtain';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SplashCurtain />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/mf-research" element={<ResearchPage />} />
            <Route path="/mf-research/scheme/:schemeCode" element={<FundDetailPage />} />
            <Route path="/mf-research/:moduleSlug" element={<ResearchPage />} />
            <Route path="/calculators" element={<CalculatorsPage />} />
            <Route path="/calculators/:calcSlug" element={<CalculatorsPage />} />
            <Route path="/goal-planner" element={<GoalPlannerPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/dekho-ai" element={<DekhoAiPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPage />} />
            <Route path="/about-us" element={<AboutPage />} />
            <Route path="/contact-us" element={<ContactPage />} />
            <Route path="/compliance" element={<CompliancePage />} />
            <Route path="/compliance/:docSlug" element={<CompliancePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </ToastProvider>
    </BrowserRouter>
  );
}
