import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ThesisPage } from './pages/ThesisPage';
import { FoundryPage } from './pages/FoundryPage';
import { AiCpuPage } from './pages/AiCpuPage';
import { TrackerPage } from './pages/TrackerPage';
import { AboutPage } from './pages/AboutPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { QuarterlyPage } from './pages/QuarterlyPage';
import { ScrollToTop } from './components/ScrollToTop';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/thesis" element={<ThesisPage />} />
          <Route path="/foundry" element={<FoundryPage />} />
          <Route path="/ai-cpu" element={<AiCpuPage />} />
          <Route path="/tracker" element={<TrackerPage />} />
          <Route path="/quarterly" element={<QuarterlyPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/articles/:slug" element={<ArticleDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Analytics />
    </BrowserRouter>
  );
};

export default App;
