import './Dhi.css';

export default function FlawlessSection() {
  return (
    <>
      <div className="flex flex-wrap mt-5">
        <div className="w-full text-[1.83em] text-[#113A79]">
          DHI Flawless
        </div>
        <div className="w-full">
          Are customers enjoying a smooth experience free of performance issues?
        </div>
      </div>
      <div className="mt-3 px-3">
        <div className="w-full bg-gray-100 rounded-lg pt-3 pb-3 pl-4">
          <div className="text-sm text-gray-600 uppercase">Your score</div>
          <div className="flex flex-wrap">
            <div className="w-1/6 text-4xl font-normal mt-2">
              <span id="flawlessScore"></span><span className="text-sm text-gray-600"> / 100</span>
            </div>
            <div className="w-5/6 mt-2">
              <progress id="flawlessScoreProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="flawlessScoreProgressText" className="ml-3">0</strong> Your Score<br />
              <progress id="flawlessIndustryProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="flawlessIndustryProgressText" className="ml-3">0</strong> Industry Average
            </div>
          </div>
          <div className="text-blue-700 text-lg">
            <span id="flawlessMetricText"></span>
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Flawless Score vs Industry Average</div>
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
          <div id="flawlessTimeSeriesChart" className="c3 chart-container">
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Flawless Score Pillars</div>
        {/* Time to First Byte*/}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Time to First Byte (TTFB) <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The time to first byte or TTFB which measures the duration from the user or
              client making an HTTP request to the first byte of the page being received by the client's browser.
            </div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Time to First Byte</div>
              <div className="text-2xl font-normal">
                <span id="flawlessTtfbScore"></span> ms
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="flawlessTtfbAverage"></span> ms
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="flawlessTtfbMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="flawlessTtfbTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Time to Interaction*/}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Time to Interaction (TTI) <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The time to interaction or TTI which
              is the point when a user can interact
              with a web page element once the page has rendered.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Time to Interaction</div>
              <div className="text-2xl font-normal">
                <span id="flawlessTtiScore"></span> ms
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="flawlessTtiAverage"></span> ms
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="flawlessTtiMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="flawlessTtiTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Fully Loaded Time*/}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Fully Loaded Time (FLT) <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The time to get a fully loaded page.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Fully Loaded Time</div>
              <div className="text-2xl font-normal">
                <span id="flawlessFltScore"></span> ms
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="flawlessFltAverage"></span> ms
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="flawlessFltMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="flawlessFltTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
      </div>
      <div className="mb-4">&nbsp;</div>
    </>
  );
}
