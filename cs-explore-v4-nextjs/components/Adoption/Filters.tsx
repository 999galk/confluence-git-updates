'use client';
import { useState, useEffect } from 'react';
import SelectFilter from './SelectFilter';

export default function Filters() {
  const [open, setOpen] = useState(false);

  /* Optional : close with Esc key */
  useEffect(() => {
    window.closeFiltersModal = () => setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  return (
    <>
      {/* ---------- TOP FILTER GRID ---------- */}
      <div className="flex flex-wrap -mx-2 items-stretch">
        {/* ——— Main Filters ——— */}
        <div className="w-[35%] px-2 flex flex-col">
          <div className="p-4 bg-white rounded shadow flex flex-col h-full">
            <h5 className="text-lg font-semibold mb-4">Main Filters</h5>
            <div className="flex flex-wrap -mx-2">
              <SelectFilter label="Module Name" id="moduleName" dataLabel="module_name" />
              <SelectFilter label="UXA Project" id="projectName" dataLabel="project_name" />
              <SelectFilter label="User Email" id="userEmail" dataLabel="email" />
            </div>
            <div className="mt-4 text-right">
              <button
                onClick={() => setOpen(true)}
                className="bg-purple-800 text-white px-4 py-2 rounded"
              >
                More Filters
              </button>
            </div>
          </div>
        </div>

        {/* ——— Date Controls ——— */}
        <div className="w-1/4 px-2 flex flex-col">
          <div className="p-4 bg-white rounded shadow flex flex-col h-full">
            <h5 className="text-lg font-semibold mb-4">Date Controls</h5>
            <label>Analysis Period</label>
            <input className="date w-full" type="text" id="analysisDateRange" />
            <input className="date" type="hidden" id="analysisStartDate" name="startDate" />
            <input className="date" type="hidden" id="analysisEndDate" name="endDate" />

            <label className="mt-4">Comparison Period</label>
            <input className="date w-full" type="text" id="comparisonDateRange" />
            <input className="date" type="hidden" id="comparisonStartDate" name="startDate" />
            <input className="date" type="hidden" id="comparisonEndDate" name="endDate" />
          </div>
        </div>

        {/* ——— Group By ——— */}
        <div className="w-[15%] px-2 flex flex-col">
          <div className="p-4 bg-white rounded shadow flex flex-col h-full">
            <h5 className="text-lg font-semibold mb-4">Group By Control</h5>
            <label htmlFor="groupByControlFilter" className="block text-sm font-medium">Control</label>
            <select id="groupByControlFilter" className="form-control w-full" data-label="control" defaultValue="module_name">
              <option value="overall">Overall</option>
              <option value="project_name">UXA Project</option>
              <option value="module_name">UXA Module</option>
              <option value="email">Console User</option>
              <option value="team">Console Team</option>
              <option value="job_position">Console Job Position</option>
              <option value="is_certified_user">Is Certified User</option>
              <option value="user_certification_level">User Certification Level</option>
            </select>
          </div>
        </div>

        {/* ——— Evolution Options ——— */}
        <div className="w-1/4 px-2 flex flex-col">
          <div className="p-4 bg-white rounded shadow flex flex-col h-full">
            <h5 className="text-lg font-semibold mb-4">Evolution Chart Options</h5>
            <label htmlFor="labelSelectFilter" className="block text-sm font-medium">Labels</label>
            <select id="labelSelectFilter" className="form-control w-full" defaultValue="true">
              <option value="false">Hide</option>
              <option value="true">Show</option>
            </select>

            <label htmlFor="timeIncrementFilter" className="block text-sm font-medium mt-4">
              Time Increment
            </label>
            <select id="timeIncrementFilter" className="form-control w-full" defaultValue="weekly">
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
              <option value="daily">Daily</option>
            </select>
          </div>
        </div>

        {/* Apply Filters */}
        <div className="w-full px-2 mt-10 mb-6 text-center">
          <button id="applyFilters" className="bg-purple-800 hover:bg-purple-900 text-white font-semibold px-6 py-2 rounded">
            Apply Filters
          </button>
        </div>
      </div>

      {/* ---------- MODAL (always in DOM) ---------- */}
      <div
        id="filtersModal"
        className={`fixed inset-0 z-50 ${open ? 'flex' : 'hidden'} items-center justify-center bg-black/50`}
        aria-labelledby="filtersModalLabel"
        role="dialog"
      >
        <div className="w-full max-w-3xl mx-4 sm:mx-auto bg-white rounded-lg shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b px-6 py-4">
            <span id="filtersModalLabel" className="font-semibold">
              Use the toggles to exclude selected values per filter
            </span>
            <button
              onClick={() => setOpen(false)}
              className="text-2xl leading-none hover:text-red-600"
              aria-label="Close"
            >
              &times;
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-6 space-y-6 overflow-y-auto max-h-[70vh]">
            {/* Row 1 */}
            <div className="flex flex-wrap -mx-2">
              <SelectFilter label="Account Tier" id="accountTier" dataLabel="gainsight_company_tier" />
              <SelectFilter label="Console Job Position" id="consoleJobPosition" dataLabel="job_position" />
              <SelectFilter label="User Type" id="userType" dataLabel="user_type" />
            </div>

            {/* Row 2 */}
            <div className="flex flex-wrap -mx-2">
              <SelectFilter label="Account Region" id="accountRegion" dataLabel="account_region" />
              <SelectFilter label="Console Team" id="consoleTeam" dataLabel="team" />
              <SelectFilter label="User Current Status" id="userCurrentStatus" dataLabel="placeholder" />
            </div>

            {/* Row 3 */}
            <div className="flex flex-wrap -mx-2">
              <SelectFilter label="Accs. that purchased" id="accountsThatPurchased" dataLabel="product_line" />
              <SelectFilter
                label="Incl. Test / Demo Projects"
                id="includeTestDemoProjects"
                dataLabel="is_demo"
                defaultValue="false"
              >
                <option value="false">No</option>
                <option value="true">Yes</option>
              </SelectFilter>
              <SelectFilter label="Is Certified User" id="isCertifiedUser" dataLabel="is_certified_user" />
            </div>

            {/* Row 4 */}
            <div className="flex flex-wrap -mx-2">
              <div className="w-1/3 px-2" />
              <div className="w-1/3 px-2" />
              <SelectFilter label="User Certification Level" id="userCertificationLevel" dataLabel="user_certification_level" />
            </div>

            {/* Apply */}
            <div className="flex justify-center pt-4">
              <button
                id="applyFiltersModal"
                className="bg-purple-800 hover:bg-purple-900 text-white font-semibold px-6 py-2 rounded min-w-[138px]"
                onClick={() => setOpen(false)}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
