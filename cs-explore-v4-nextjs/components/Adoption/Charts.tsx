'use client';
import React from 'react';

export default function Charts() {
  return (
    <>
      {/* Evolution charts */}
      <div className="flex flex-wrap -mx-2 mb-4">
        <div className="w-1/2 px-2">
          <div className="border rounded p-4">
            <div className="text-center text-lg font-bold mb-2">
              Evolution of Active Users by <span className="controlName"></span>
            </div>
            <div id="rankedControlActiveUsersChart" className="c3 chart-container"></div>
          </div>
        </div>
        <div className="w-1/2 px-2">
          <div className="border rounded p-4">
            <div className="text-center text-lg font-bold mb-2">
              Evolution of Connections by <span className="controlName"></span>
            </div>
            <div id="rankedControlConnectionsChart" className="c3 chart-container"></div>
          </div>
        </div>
      </div>

      {/* Timeseries Legend */}
      <div className="flex flex-wrap mb-4">
        <div className="w-full px-2">
          <div id="timeseriesLegend" className="flex flex-wrap justify-start"></div>
        </div>
      </div>

      {/* Top metrics */}
      <div className="flex flex-wrap -mx-2 mb-4">
        <div className="w-1/2 px-2">
          <div className="flex items-center border rounded p-4">
            <div className="w-1/3 text-center font-bold text-sm uppercase">
              Unique Active Users
            </div>
            <div className="w-2/3 text-lg">
              <div id="uniqueActiveUsers" className="text-2xl"></div>
              <div id="uniqueActiveUsersText"></div>
            </div>
          </div>
        </div>
        <div className="w-1/2 px-2">
          <div className="flex items-center border rounded p-4">
            <div className="w-1/3 text-center font-bold text-sm uppercase">
              Unique Connections
            </div>
            <div className="w-2/3 text-lg">
              <div id="uniqueConnections" className="text-2xl"></div>
              <div id="uniqueConnectionsText"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Ranked charts */}
      <div className="flex flex-wrap -mx-2 mb-4">
        <div className="w-1/2 px-2">
          <div className="border rounded p-4">
            <div className="text-center text-lg font-bold mb-2">
              Ranked <span className="controlName"></span> by Active Users
            </div>
            <div id="rankedControlAnalysisPeriodChart" className="c3 chart-container"></div>
          </div>
        </div>
        <div className="w-1/2 px-2">
          <div className="border rounded p-4">
            <div className="text-center text-lg font-bold mb-2">
              Ranked <span className="controlName"></span> by Connections
            </div>
            <div id="rankedControlComparisonPeriodChart" className="c3 chart-container"></div>
          </div>
        </div>
      </div>
    </>
  );
}
