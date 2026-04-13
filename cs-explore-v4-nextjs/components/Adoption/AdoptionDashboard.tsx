'use client';
import React from 'react';
import Filters from './Filters';
import Charts from './Charts';

export default function AdoptionDashboard() {
  return (
    <div className="app p-4">
      <h1 className="text-2xl font-bold mb-4">Adoption Dashboard</h1>
      <Filters />
      <Charts />

      {/* Privacy Consent Modal (Tailwind-compliant, initially hidden) */}
      <div
        id="privacyConsentModal"
        className="fixed inset-0 z-50 hidden items-center justify-center bg-black/30 backdrop-blur-sm"
      >
        <div className="bg-white w-full max-w-4xl rounded-lg shadow-lg p-6">
          <div className="mb-4 border-b pb-3">
            <h2 className="text-xl font-semibold">Privacy Notice Consent</h2>
          </div>
          <div className="mb-6">
            <p className="text-gray-700">
              By enabling this feature, you acknowledge and agree that you provide users with a
              privacy notice and obtain the required consent in accordance with applicable privacy
              laws.
            </p>
            <div className="mt-4 flex items-center">
              <input
                type="checkbox"
                id="consentCheckbox"
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
              <label htmlFor="consentCheckbox" className="ml-2 text-sm text-gray-700">
                I agree
              </label>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              id="acceptButton"
              className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
              disabled
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
