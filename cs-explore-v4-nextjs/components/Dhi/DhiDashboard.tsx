'use client';

import type { ReactNode } from 'react';

interface DhiDashboardProps {
  children: ReactNode;
  customerName: string;
}

export default function DhiDashboard({ children, customerName }: DhiDashboardProps) {
  return (
    <>
      {/* Header */}
      <div className="text-center pt-10 pb-4">
        <h1 className="text-3xl font-semibold text-[#1c1263]">Digital Happiness Index</h1>
      </div>

      {/* Breadcrumb + Controls */}
      <div className="bg-gray-100 flex justify-between items-center px-10 py-4 rounded mx-10 mb-4">
        <div className="text-sm text-[#1c1263] font-medium">
          Digital Happiness Index / <span id="customerName"></span>
        </div>
        <div className="flex items-center gap-3">
          <button id="dataExport" title="Download DHI Metrics" className="text-[#1c1263] hover:text-[#302173]">
            <i className="fa fa-download" />
          </button>

          {/* Tailwind Dropdown */}
          <div className="relative inline-block text-left" id="customerDropdown">
            <button
              type="button"
              className="bg-[#1c1263] text-white text-sm px-4 py-2 rounded shadow inline-flex items-center"
              id="customer"
              aria-haspopup="true"
              aria-expanded="true"
            >
              <span id="selectedCustomerName"></span>
              <svg className="ml-2 w-3 h-3 fill-current" viewBox="0 0 20 20">
                <path d="M5.516 7.548L10 12.032l4.484-4.484L16 9.064 10 15.064 4 9.064z" />
              </svg>
            </button>

            <div
              className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none hidden z-50"
              role="menu"
              aria-orientation="vertical"
              aria-labelledby="customer"
              id="customerMenu"
            >
              {/* Populated by JS */}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="container mx-auto px-10 pb-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="form-group hidden" id="filter-startDate">
          <label htmlFor="startDate">Start Date:</label>
          <input type="date" id="startDate" className="form-control w-full" />
        </div>
        <div className="form-group hidden" id="filter-endDate">
          <label htmlFor="endDate">End Date:</label>
          <input type="date" id="endDate" className="form-control w-full" />
        </div>
        <div className="form-group hidden" id="filter-timeIncrement">
          <label htmlFor="timeIncrement">Time Increment:</label>
          <select id="timeIncrement" defaultValue="monthly" className="form-control w-full">
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
            <option value="daily">Daily</option>
          </select>
        </div>
        <div className="form-group hidden" id="filter-industry">
          <label htmlFor="industry">Industry:</label>
          <select id="industry" defaultValue="" className="form-control w-full">
          </select>
        </div>
        <div className="form-group hidden" id="filter-deviceType">
          <label htmlFor="deviceType">Device:</label>
          <select id="deviceType" defaultValue="0" className="form-control w-full">
            <option value="0">All</option>
            <option value="1">Desktop</option>
            <option value="2">Mobile</option>
          </select>
        </div>
        <div className="form-group hidden" id="filter-projectId">
          <label htmlFor="projectId">Project Id:</label>
          <select id="projectId" defaultValue="0" className="form-control w-full">
            <option value="0">All</option>
          </select>
        </div>
      </div>
      <div className="form-group hidden" id="filter-metricsType">
        <label htmlFor="metricsType">Metrics Type:</label>
        <select id="metricsType" defaultValue="0" className="form-control w-full">
          <option value="0">Default</option>
        </select>
      </div>

      {/* Tab Navigation */}
      <div className="border-b px-10 mb-6">
        <nav className="flex justify-center gap-4 text-sm font-medium text-[#1c1263]">
          {[
            'introduction',
            'overview',
            'flawless-detail',
            'engaged-detail',
            'intuitive-detail',
            'sticky-detail',
            'empowered-detail',
          ].map((id, idx) => (
            <button
              key={id}
              data-target={id}
              className={`tab-button px-4 py-2 border-transparent border-b-2 ${idx === 0 ? 'bg-gray-200 font-semibold' : 'hover:bg-gray-100'
                }`}
            >
              {id.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
            </button>
          ))}
        </nav>
      </div>

      {/* Page Content */}
      <div className="tab-content-wrapper px-10">{children}</div>
    </>
  );
}
