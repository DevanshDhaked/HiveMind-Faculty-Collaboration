/**
 * Layout Component
 * Shared layout wrapper with Navbar and Footer.
 * Provides consistent page structure across the portal.
 */

import React, { Suspense, useLayoutEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout: React.FC = () => {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  // New pages start at the top (or at the #section asked for). The browser
  // restores the old position itself on Back and Forward.
  useLayoutEffect(() => {
    if (navigationType === 'POP') return;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, navigationType]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<p role="status" className="p-8 text-center text-gray-600">Loading…</p>}><Outlet /></Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
