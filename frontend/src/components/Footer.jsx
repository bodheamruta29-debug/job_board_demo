import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND_CONFIG } from '../config/brand';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-[#E2E8F0] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#64748B]">
        <div>
          <span className="font-semibold text-[#17212B]">{BRAND_CONFIG.companyName}</span>
          <span className="mx-2">·</span>
          <span>{BRAND_CONFIG.tagline}</span>
        </div>
        <div className="flex items-center gap-5">
          <a
            href={`mailto:${BRAND_CONFIG.supportEmail}`}
            className="hover:text-[#3065F5] transition-colors"
          >
            {BRAND_CONFIG.supportEmail}
          </a>
          <Link to="/admin" className="hover:text-[#17212B] transition-colors">
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
