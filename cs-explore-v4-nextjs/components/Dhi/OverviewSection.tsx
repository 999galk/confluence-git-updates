import './Dhi.css';

export default function OverviewSection() {
  return (
    <>
      <div className="dhi-container p-5 text-black">
        <div className="mb-5">
          <div className="text-[1.83em] text-[#113A79] font-normal">
            Digital Hapiness Index Report
          </div>
          <div className="mt-2 text-base">
            This is the overview of your DHI overall score and index report.
            All of your scores are weighed against your
            industry average, which can give you a good idea of how you are performing.
          </div>
        </div>
        <div className="px-3">
          <div className="bg-gray-100 rounded-lg p-4">
            <div className="text-sm text-gray-600 uppercase">Your score</div>
            <div className="flex items-center mt-2">
              <div className="text-4xl font-normal">
                <span id="overviewScore"></span><span className="text-sm text-gray-600"> / 100</span>
              </div>
              <div className="ml-4 flex-grow">
                <progress id="overviewScoreProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
                <strong id="overviewScoreProgressText" className="ml-3">0</strong> Your Score<br />
                <progress id="overviewIndustryProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
                <strong id="overviewIndustryProgressText" className="ml-3">0</strong> Industry Average
              </div>
            </div>
            <div className="text-blue-700 text-lg mt-2">
              <span id="overviewMetricTextSelector"></span>
            </div>
          </div>
        </div>

        <div className="mt-12 dhi-chart radar-chart">
          <div className="text-2xl text-black">DHI Indexes Overview</div>
          <div className="flex mt-3 mb-3">
            <div className="w-1/6 bg-gray-100 rounded-lg text-center pt-2 pb-2 your-score mr-3 ml-3">
              <i className="bi bi-circle-fill mr-2"></i> Your Score
            </div>
            <div className="w-1/6 bg-gray-100 rounded-lg text-center pt-2 pb-2 industry-average mr-3 ml-3">
              <i className="bi bi-circle-fill mr-2"></i> Industry Average
            </div>
          </div>
          <div className="flex flex-wrap">
            <div className="w-full md:w-1/2">
              <div id="overviewRadarChart">
              </div>
            </div>
            <div className="w-full md:w-1/2 indexes-overview md:border-l-2 md:border-gray-200">
              <div className="flex flex-wrap mt-4 mb-4">
                <div className="w-full md:w-1/2 pl-3">
                  <div className="text-sm text-gray-600 uppercase">Flawless score</div>
                  <div className="text-3xl font-normal">
                    <span className="overviewFlawlessScore"></span><span className="text-sm text-gray-600"> / 100</span>
                  </div>
                  <div className="text-lg text-blue-700">
                    <span className="overviewFlawlessMetricText"></span>
                  </div>
                </div>
                <div className="w-full md:w-1/2 md:border-l-2 md:border-gray-200 pl-3">
                  <div className="text-sm text-gray-600 uppercase">Engaged score</div>
                  <div className="text-3xl font-normal">
                    <span className="overviewEngagedScore"></span><span className="text-sm text-gray-600"> / 100</span>
                  </div>
                  <div className="text-lg text-blue-700">
                    <span className="overviewEngangedMetricText"></span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap mt-4 mb-4">
                <div className="w-full md:w-1/2 pl-3">
                  <div className="text-sm text-gray-600 uppercase">Intuitive score</div>
                  <div className="text-3xl font-normal">
                    <span className="overviewIntuitiveScore"></span><span className="text-sm text-gray-600"> / 100</span>
                  </div>
                  <div className="text-lg text-blue-700">
                    <span className="overviewIntuitiveMetricText"></span>
                  </div>
                </div>
                <div className="w-full md:w-1/2 md:border-l-2 md:border-gray-200 pl-3">
                  <div className="text-sm text-gray-600 uppercase">Sticky score</div>
                  <div className="text-3xl font-normal">
                    <span className="overviewStickyScore"></span><span className="text-sm text-gray-600"> / 100</span>
                  </div>
                  <div className="text-lg text-blue-700">
                    <span className="overviewStickyMetricText"></span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap mt-4 mb-4">
                <div className="w-full md:w-1/2 pl-3">
                  <div className="text-sm text-gray-600 uppercase">Empowered score</div>
                  <div className="text-3xl font-normal">
                    <span className="overviewEmpoweredScore"></span><span className="percentage"> / 100</span>
                  </div>
                  <div className="text-lg text-blue-700">
                    <span className="overviewEmpoweredMetricText"></span>
                  </div>
                </div>
                <div className="w-full md:w-1/2"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 dhi-chart">
          <div className="text-2xl text-black">DHI Score vs Industry Average</div>
          <div className="flex mt-3 mb-3">
            <div className="w-1/6 bg-gray-100 rounded-lg text-center pt-2 pb-2 your-score mr-3 ml-3">
              <i className="bi bi-circle-fill mr-2"></i> Your Score
            </div>
            <div className="w-1/6 bg-gray-100 rounded-lg text-center pt-2 pb-2 industry-average mr-3 ml-3">
              <i className="bi bi-circle-fill mr-2"></i> Industry Average
            </div>
            <div className="flex-grow w-full md:w-auto mr-4"></div>
            <div className="w-full md:w-auto ml-2"></div>
          </div>
          <div className="w-full">
            <div id="overviewScoreTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>

        <div className="mt-12 dhi-chart">
          <div className="text-2xl text-black">DHI Indexes</div>
          {/* Flawless */}
          <div className="flex mt-3 mb-3">
            <div className="w-1/2">
              <div className="text-lg text-[#113A79]">Flawless Score <i className="bi bi-arrow-up-right"></i></div>
              <div className="text-sm font-normal">Are customers enjoying a smooth experience free of performance issues?</div>
            </div>
            <div className="w-1/2"></div>
            <div></div>
          </div>
          <div className="flex flex-wrap mt-4 indexes-overview">
            <div className="w-full md:w-1/4">
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Flawless score</div>
                <div className="text-2xl font-normal">
                  <span className="overviewFlawlessScore"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Industry average</div>
                <div className="text-xl font-normal">
                  <span id="overviewFlawlessAverage"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
                <span className="overviewFlawlessMetricText"></span>
              </div>
            </div>
            <div className="w-full md:w-3/4">
              <div id="overviewFlawlessTimeSeriesChart" className="c3 chart-container">
              </div>
            </div>
          </div>

          {/* Engaged */}
          <div className="flex mt-3 mb-3">
            <div className="w-1/2">
              <div className="text-lg text-[#113A79]">Engaged Score <i className="bi bi-arrow-up-right"></i></div>
              <div className="text-sm font-normal">Are customers engaged when consuming your content?</div>
            </div>
            <div className="w-1/2"></div>
            <div></div>
          </div>
          <div className="flex flex-wrap mt-4 indexes-overview">
            <div className="w-full md:w-1/4">
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Engaged score</div>
                <div className="text-2xl font-normal">
                  <span className="overviewEngagedScore"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Industry average</div>
                <div className="text-xl font-normal">
                  <span id="overviewEngagedAverage"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
                <span className="overviewEngangedMetricText"></span>
              </div>
            </div>
            <div className="w-full md:w-3/4">
              <div id="overviewEngagedTimeSeriesChart" className="c3 chart-container">
              </div>
            </div>
          </div>

          {/* Intuitive */}
          <div className="flex mt-3 mb-3">
            <div className="w-1/2">
              <div className="text-lg text-[#113A79]">Intuitive Score <i className="bi bi-arrow-up-right"></i></div>
              <div className="text-sm font-normal">Is customer navigation seamless, intuitive, and engaging?</div>
            </div>
            <div className="w-1/2"></div>
            <div></div>
          </div>
          <div className="flex flex-wrap mt-4 indexes-overview">
            <div className="w-full md:w-1/4">
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Intuitive score</div>
                <div className="text-2xl font-normal">
                  <span className="overviewIntuitiveScore"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Industry average</div>
                <div className="text-xl font-normal">
                  <span id="overviewIntuitiveAverage"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
                <span className="overviewIntuitiveMetricText"></span>
              </div>
            </div>
            <div className="w-full md:w-3/4">
              <div id="overviewIntuitiveTimeSeriesChart" className="c3 chart-container">
              </div>
            </div>
          </div>

          {/* Sticky */}
          <div className="flex mt-3 mb-3">
            <div className="w-1/2">
              <div className="text-lg text-[#113A79]">Sticky Score <i className="bi bi-arrow-up-right"></i></div>
              <div className="text-sm font-normal">Are visitors loyal and likely to turn into returning customers?</div>
            </div>
            <div className="w-1/2"></div>
            <div></div>
          </div>
          <div className="flex flex-wrap mt-4 indexes-overview">
            <div className="w-full md:w-1/4">
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Sticky score</div>
                <div className="text-2xl font-normal">
                  <span className="overviewStickyScore"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Industry average</div>
                <div className="text-xl font-normal">
                  <span id="overviewStickyAverage"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
                <span className="overviewStickyMetricText"></span>
              </div>
            </div>
            <div className="w-full md:w-3/4">
              <div id="overviewStickyTimeSeriesChart" className="c3 chart-container">
              </div>
            </div>
          </div>

          {/* Empowered */}
          <div className="flex mt-3 mb-3">
            <div className="w-1/2">
              <div className="text-lg text-[#113A79]">Empowered Score <i className="bi bi-arrow-up-right"></i></div>
              <div className="text-sm font-normal">How easily can customers find the products they are looking for?</div>
            </div>
            <div className="w-1/2"></div>
            <div></div>
          </div>
          <div className="flex flex-wrap mt-4 indexes-overview">
            <div className="w-full md:w-1/4">
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Empowered score</div>
                <div className="text-2xl font-normal">
                  <span className="overviewEmpoweredScore"></span><span className="percentage"> / 100</span>
                </div>
              </div>
              <br />
              <div className="border-l-2 border-gray-200 pl-3">
                <div className="text-sm text-gray-600 uppercase">Industry average</div>
                <div className="text-xl font-normal">
                  <span id="overviewEmpoweredAverage"></span><span className="text-sm text-gray-600"> / 100</span>
                </div>
              </div>
              <br />
              <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
                <span className="overviewEmpoweredMetricText"></span>
              </div>
            </div>
            <div className="w-full md:w-3/4">
              <div id="overviewEmpoweredTimeSeriesChart" className="c3 chart-container">
              </div>
            </div>
          </div>
        </div>
        <div className="mb-4"></div>
      </div>
    </>
  );
}
