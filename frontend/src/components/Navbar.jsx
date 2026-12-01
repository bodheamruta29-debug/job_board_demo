import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HeartPulse, FileUp, ShieldCheck } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';

export default function Navbar({ onOpenTalentPool }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          {BRAND_CONFIG.logoUrl ? (
            <img
              src={BRAND_CONFIG.logoUrl}
              alt={BRAND_CONFIG.companyName}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <div className="h-9 w-9 rounded-xl bg-[#3065F5] text-white flex items-center justify-center shadow-sm group-hover:bg-[#2554D9] transition-colors">
              <HeartPulse className="h-5 w-5" />
            </div>
          )}
          <div>
            <span className="text-lg font-bold text-[#17212B] tracking-tight block leading-none">
              {BRAND_CONFIG.companyName}
            </span>
            <span className="text-[11px] font-medium text-[#64748B] hidden sm:block mt-0.5">
              Healthcare Careers
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/'
                ? 'text-[#3065F5] bg-blue-50/70'
                : 'text-[#64748B] hover:text-[#17212B] hover:bg-[#F5F7FA]'
            }`}
          >
            Find Jobs
          </Link>

          {!isAdminRoute && (
            <button
              type="button"
              onClick={onOpenTalentPool}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-[#3065F5] text-white hover:bg-[#2554D9] transition-colors shadow-sm"
            >
              <FileUp className="h-4 w-4" />
              <span className="hidden sm:inline">Submit Resume</span>
              <span className="sm:hidden">Resume</span>
            </button>
          )}

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-[#64748B] hover:text-[#17212B] hover:bg-[#F5F7FA] transition-colors"
            title="Recruiter Admin Portal"
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden md:inline">Admin</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
