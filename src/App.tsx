/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FocusedPublicLayout } from './components/FocusedPublicLayout';
import { SiteProvider } from './context/SiteContext';
import { FocusedHomePage } from './pages/FocusedHomePage';
const FocusedBuybackPage = lazy(() => import('./pages/FocusedBuybackPage').then(m => ({default:m.FocusedBuybackPage})));
const FocusedSponsorsPage = lazy(() => import('./pages/FocusedSponsorsPage').then(m => ({default:m.FocusedSponsorsPage})));
const LegalPage = lazy(() => import('./pages/LegalPage').then(m => ({default:m.LegalPage})));

const AdminPage = lazy(() => import('./pages/admin/AdminPage').then(m => ({default:m.AdminPage})));

const NotFoundPage: React.FC = () => (
  <div className="nova-container nova-section text-center"><h1 className="text-3xl font-semibold">페이지를 찾을 수 없습니다</h1><p className="my-6">요청하신 주소가 변경되었거나 존재하지 않습니다.</p><Link to="/" className="nova-btn nova-btn-dark">NOVA 홈으로</Link></div>
);

export default function App() {
  return <ErrorBoundary><BrowserRouter><Routes>
    <Route path="/admin/*" element={<Suspense fallback={<div className="p-10 text-center">관리자 페이지를 불러오는 중입니다.</div>}><AdminPage/></Suspense>}/>
    <Route path="*" element={<SiteProvider focused><FocusedPublicLayout><Suspense fallback={<div className="nova-container nova-section" role="status">페이지를 불러오는 중입니다.</div>}><Routes>
      <Route path="/" element={<FocusedHomePage/>}/>
      <Route path="/sell" element={<FocusedBuybackPage/>}/>
      <Route path="/sell/psa" element={<FocusedBuybackPage/>}/>
      <Route path="/sell/singles" element={<FocusedBuybackPage/>}/>
      <Route path="/sell/sealed" element={<FocusedBuybackPage/>}/>
      <Route path="/sponsors" element={<FocusedSponsorsPage/>}/>
      <Route path="/partners" element={<Navigate to="/sponsors" replace/>}/>
      <Route path="/legal" element={<LegalPage/>}/>
      <Route path="/legal/:tab" element={<LegalPage/>}/>
      {/* Retire the former public modules without deleting their source or database records. */}
      {['/shop/*','/market/*','/drops/*','/oripa/*','/news/*','/events/*'].map(path => <Route key={path} path={path} element={<Navigate to="/" replace/>}/>)}
      <Route path="*" element={<NotFoundPage/>}/>
    </Routes></Suspense></FocusedPublicLayout></SiteProvider>}/>
  </Routes></BrowserRouter></ErrorBoundary>;
}
