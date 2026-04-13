import './Dhi.css';

export default function StickySection() {
  return (
    <>
      <div className="flex flex-wrap mt-5">
        <div className="w-full text-[1.83em] text-[#113A79]">
          DHI Sticky
        </div>
        <div className="w-full">
          Are visitors loyal and likely to turn into returning customers?
        </div>
      </div>
      <div className="mt-3 px-3">
        <div className="w-full bg-gray-100 rounded-lg pt-3 pb-3 pl-4">
          <div className="text-sm text-gray-600 uppercase">Your score</div>
          <div className="flex flex-wrap">
            <div className="w-1/6 text-4xl font-normal mt-2">
              <span id="stickyScore"></span><span className="text-sm text-gray-600"> / 100</span>
            </div>
            <div className="w-5/6 mt-2">
              <progress id="stickyScoreProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="stickyScoreProgressText" className="ml-3">0</strong> Your Score<br />
              <progress id="stickyIndustryProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="stickyIndustryProgressText" className="ml-3">0</strong> Industry Average
            </div>
          </div>
          <div className="text-blue-700 text-lg">
            <span id="stickyMetricText"></span>
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Sticky Score vs Industry Average</div>
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-1/6 bg-gray-100 rounded-lg text-center pt-2 pb-2 your-score mr-3 ml-3">
            <i className="bi bi-circle-fill mr-2"></i> Your Score
          </div>
          <div className="w-1/6 bg-gray-100 rounded-lg text-center pt-2 pb-2 industry-average mr-3 ml-3">
            <i className="bi bi-circle-fill mr-2"></i> Industry Average
          </div>
          <div className="w-5/12 mr-4"></div>
          <div className="w-1/6 ml-2"></div>
        </div>
        <div className="w-full">
          <div id="stickyTimeSeriesChart" className="c3 chart-container">
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Sticky Score Pillars</div>
        {/* Returning rate day */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Returning rate day <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">How many users have been navigating on the webpage yesterday and returning
              today.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Returning Rate</div>
              <div className="text-2xl font-normal">
                <span id="stickyReturningRateDayScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="stickyReturningRateDayAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="stickyReturningRateDayMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="stickyReturningRateDayTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Returning rate week */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Returning rate week <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">How many users have returned the same week on the website.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Returning Rate</div>
              <div className="text-2xl font-normal">
                <span id="stickyReturningRateWeekScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="stickyReturningRateWeekAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="stickyReturningRateWeekMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="stickyReturningRateWeekTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Connections frequency returning users */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Connections frequency returning users <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The frequency of sessions made by returning users on a website.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Connections Frequency</div>
              <div className="text-2xl font-normal">
                <span id="stickyConnectionsFrequencyReturningUsersScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="stickyConnectionsFrequencyReturningUsersAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="stickyConnectionsFrequencyReturningUsersMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="stickyConnectionsFrequencyReturningUsersTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Store locator reaching rate */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Store locator reaching rate <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">How many users have reached the store locator page</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Reaching Rate</div>
              <div className="text-2xl font-normal">
                <span id="stickyStoreLocatorReachingRateScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="stickyStoreLocatorReachingRateAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="stickyStoreLocatorReachingRateMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="stickyStoreLocatorReachingRateTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Unique users growth rate */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Unique users growth rate <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The growth of users acquired between week-4 week-2 and the 2 last weeks
            </div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Growth Rate</div>
              <div className="text-2xl font-normal">
                <span id="stickyUniqueUsersGrowthRateScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="stickyUniqueUsersGrowthRateAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="stickyUniqueUsersGrowthRateMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="stickyUniqueUsersGrowthRateTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
      </div>
      <div className="mb-4">&nbsp;</div>
    </>
  );
}
