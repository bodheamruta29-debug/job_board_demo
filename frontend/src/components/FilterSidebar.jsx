import React, { useState } from 'react';
import {
  FileUp,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  MapPin,
} from 'lucide-react';
import { FILTER_OPTIONS } from '../config/brand';

function FilterGroup({ title, options, selected, onToggle }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border-b border-[#E2E8F0] py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between text-left text-sm font-semibold text-[#17212B] mb-2.5"
      >
        <span>{title}</span>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-[#64748B]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#64748B]" />
        )}
      </button>

      {expanded && (
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {options.map((option) => {
            const checked = selected.includes(option);
            return (
              <label
                key={option}
                className="flex items-center gap-2.5 text-sm text-[#17212B] cursor-pointer select-none group"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(option)}
                  className="h-4 w-4 rounded border-[#E2E8F0] text-[#3065F5] focus:ring-[#3065F5]"
                />
                <span className="group-hover:text-[#3065F5] transition-colors">{option}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function FilterSidebar({
  filters,
  meta,
  onToggleMultiFilter,
  onChangeFilter,
  onClearAll,
  onOpenTalentPool,
  activeFilterCount,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const jobTypeOptions = meta?.jobTypes || FILTER_OPTIONS.jobTypes;
  const staffTypeOptions = meta?.staffTypes || FILTER_OPTIONS.staffTypes;
  const specialtyOptions = meta?.specialties || FILTER_OPTIONS.specialties;
  const shiftOptions = meta?.shifts || FILTER_OPTIONS.shifts;

  const filterContent = (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#3065F5]" />
          <h2 className="text-base font-bold text-[#17212B]">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-[#3065F5]">
              {activeFilterCount}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClearAll}
          disabled={activeFilterCount === 0}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#3065F5] hover:text-[#2554D9] disabled:text-[#64748B]/50 disabled:cursor-not-allowed transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear All Filters
        </button>
      </div>

      <FilterGroup
        title="Job Type"
        options={jobTypeOptions}
        selected={filters.job_type}
        onToggle={(val) => onToggleMultiFilter('job_type', val)}
      />

      <FilterGroup
        title="Staff Type"
        options={staffTypeOptions}
        selected={filters.staff_type}
        onToggle={(val) => onToggleMultiFilter('staff_type', val)}
      />

      <FilterGroup
        title="Specialty"
        options={specialtyOptions}
        selected={filters.specialty}
        onToggle={(val) => onToggleMultiFilter('specialty', val)}
      />

      <div className="border-b border-[#E2E8F0] py-4">
        <h3 className="text-sm font-semibold text-[#17212B] mb-2.5 flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-[#64748B]" />
          Location
        </h3>
        <div className="grid grid-cols-1 gap-2.5">
          <input
            type="text"
            placeholder="City (e.g. Austin)"
            value={filters.city}
            onChange={(e) => onChangeFilter('city', e.target.value)}
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#17212B] placeholder:text-[#64748B] focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
          />
          <input
            type="text"
            placeholder="State (e.g. TX)"
            value={filters.state}
            onChange={(e) => onChangeFilter('state', e.target.value)}
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#17212B] placeholder:text-[#64748B] focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
          />
        </div>
      </div>

      <FilterGroup
        title="Shift"
        options={shiftOptions}
        selected={filters.shift}
        onToggle={(val) => onToggleMultiFilter('shift', val)}
      />

      <button
        type="button"
        onClick={onClearAll}
        className="mt-4 w-full py-2.5 px-4 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#17212B] hover:bg-[#F5F7FA] transition-colors"
      >
        Clear All Filters
      </button>
    </div>
  );

  return (
    <aside className="w-full lg:w-72 xl:w-80 shrink-0">
      <div className="lg:sticky lg:top-20 space-y-4">
        {/* Prominent Submit Resume CTA above filters */}
        <div className="bg-gradient-to-br from-[#17212B] to-[#233242] rounded-2xl p-5 text-white shadow-sm">
          <h3 className="text-base font-bold">Don&apos;t see the right fit?</h3>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            Join our clinical talent pool and let our recruiters match you with upcoming openings.
          </p>
          <button
            type="button"
            onClick={onOpenTalentPool}
            className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#3065F5] hover:bg-[#2554D9] px-4 py-2.5 text-sm font-semibold text-white transition-colors shadow-sm"
          >
            <FileUp className="h-4 w-4" />
            Submit Resume
          </button>
        </div>

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="w-full flex items-center justify-between bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm font-semibold text-[#17212B] shadow-sm"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#3065F5]" />
              Filter Jobs
              {activeFilterCount > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-[#3065F5]">
                  {activeFilterCount}
                </span>
              )}
            </span>
            {mobileOpen ? (
              <ChevronUp className="h-4 w-4 text-[#64748B]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#64748B]" />
            )}
          </button>
          {mobileOpen && <div className="mt-3">{filterContent}</div>}
        </div>

        {/* Desktop Sticky Filter Sidebar */}
        <div className="hidden lg:block">{filterContent}</div>
      </div>
    </aside>
  );
}
