import './Dhi.css';

export default function IntuitiveSection() {
  return (
    <>
      <div className="flex flex-wrap mt-5">
        <div className="w-full text-[1.83em] text-[#113A79]">
          DHI Intuitive
        </div>
        <div className="w-full">
          Is customer navigation seamless, intuitive, and engaging?
        </div>
      </div>
      <div className="mt-3 px-3">
        <div className="w-full bg-gray-100 rounded-lg pt-3 pb-3 pl-4">
          <div className="text-sm text-gray-600 uppercase">Your score</div>
          <div className="flex flex-wrap">
            <div className="w-1/6 text-4xl font-normal mt-2">
              <span id="intuitiveScore"></span><span className="text-sm text-gray-600"> / 100</span>
            </div>
            <div className="w-5/6 mt-2">
              <progress id="intuitiveScoreProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="intuitiveScoreProgressText" className="ml-3">0</strong> Your Score<br />
              <progress id="intuitiveIndustryProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="intuitiveIndustryProgressText" className="ml-3">0</strong> Industry Average
            </div>
          </div>
          <div className="text-blue-700 text-lg">
            <span id="intuitiveMetricText"></span>
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Intuitive Score vs Industry Average</div>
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
          <div id="intuitiveTimeSeriesChart" className="c3 chart-container">
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Intuitive Score Pillars</div>
        {/* Transition score */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Transition score <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">We penalize different user navigation styles.
              Fewer penalties lead to a
              better grade (e.g., checkout then home = -3).</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Transition Score</div>
              <div className="text-2xl font-normal">
                <span id="intuitiveTransitionScoreScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="intuitiveTransitionScoreAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="intuitiveTransitionScoreMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="intuitiveTransitionScoreTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Time spent on checkout or cart */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Time spent on checkout or cart <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Excessive time on checkout or cart indicates poor navigation.
              This metric
              measures the duration buyers spend on these pages.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Time
                Spent</div>
              <div className="text-2xl font-normal">
                <span id="intuitiveTimeSpentOnCheckoutOrCartScore"></span> ms
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="intuitiveTimeSpentOnCheckoutOrCartAverage"></span> ms
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="intuitiveTimeSpentOnCheckoutOrCartMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="intuitiveTimeSpentOnCheckoutOrCartTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Misleading clicks */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Misleading clicks <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">
              If the n+2 page is the same as the n page, it indicates users didn’t find what they needed on page n+1.
              This measures how often this occurs, reflecting poor navigation.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Misleading clicks</div>
              <div className="text-2xl font-normal">
                <span id="intuitiveMisleadingClicksScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="intuitiveMisleadingClicksAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="intuitiveMisleadingClicksMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="intuitiveMisleadingClicksTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Click rate on non clickable content on the homepage */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Click rate on non clickable content on the homepage <i
                className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Click count for non-clickable content, as this indicates poor content and
              can frustrate users.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Click rate</div>
              <div className="text-2xl font-normal">
                <span id="intuitiveClickRateOnNonClickableContentOnTheHomepageScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="intuitiveClickRateOnNonClickableContentOnTheHomepageAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="intuitiveClickRateOnNonClickableContentOnTheHomepageMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="intuitiveClickRateOnNonClickableContentOnTheHomepageTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Average hesitation time */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Average hesitation time <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The average time from the first hover to the first click on the
              landing page.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Average hesitation time</div>
              <div className="text-2xl font-normal">
                <span id="intuitiveAverageHesitationTimeScore"></span> ms
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="intuitiveAverageHesitationTimeAverage"></span> ms
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="intuitiveAverageHesitationTimeMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="intuitiveAverageHesitationTimeTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
      </div>
      <div className="mb-4">&nbsp;</div>
    </>
  );
}
