import './Dhi.css';

export default function EngagedSection() {
  return (
    <>
      <div className="flex flex-wrap mt-5">
        <div className="w-full text-[1.83em] text-[#113A79]">
          DHI Engaged
        </div>
        <div className="w-full">
          Are customers engaged when consuming your content?
        </div>
      </div>
      <div className="mt-3 px-3">
        <div className="w-full bg-gray-100 rounded-lg pt-3 pb-3 pl-4">
          <div className="text-sm text-gray-600 uppercase">Your score</div>
          <div className="flex flex-wrap">
            <div className="w-1/6 text-4xl font-normal mt-2">
              <span id="engagedScore"></span><span className="text-sm text-gray-600"> / 100</span>
            </div>
            <div className="w-5/6 mt-2">
              <progress id="engagedScoreProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="engagedScoreProgressText" className="ml-3">0</strong> Your Score<br />
              <progress id="engagedIndustryProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="engagedIndustryProgressText" className="ml-3">0</strong> Industry Average
            </div>
          </div>
          <div className="text-blue-700 text-lg">
            <span id="engagedMetricText"></span>
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Engaged Score vs Industry Average</div>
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
          <div id="engagedTimeSeriesChart" className="c3 chart-container">
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Engaged Score Pillars</div>
        {/* Number of content page visited */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Number of content page visited <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The rate of users reaching a content page during their session.
            </div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Content Page Rate</div>
              <div className="text-2xl font-normal">
                <span id="engagedContentReachingRateScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="engagedContentReachingRateAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="engagedContentReachingRateMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="engagedContentReachingRateTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Session duration non buyers */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Session duration non buyers <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The average time spent during a session for a
              user who won't buy.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Non-Buyer Session Duration</div>
              <div className="text-2xl font-normal">
                <span id="engagedNonBuyersDurationTimeScore"></span> ms
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="engagedNonBuyersDurationTimeAverage"></span> ms
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="engagedNonBuyersDurationTimeMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="engagedNonBuyersDurationTimeTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Bounce rate on content page */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Bounce rate on content page <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Computing the bounce rate
              on content pages.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Content Page Bounce Rate</div>
              <div className="text-2xl font-normal">
                <span id="engagedBounceRateContentPagesScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="engagedBounceRateContentPagesAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="engagedBounceRateContentPagesMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="engagedBounceRateContentPagesTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Bounce rate on homepage */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Bounce rate on homepage <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The bounce rate on the homepage.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Home Page Bounce Rate</div>
              <div className="text-2xl font-normal">
                <span id="engagedBounceRateHpScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="engagedBounceRateHpAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="engagedBounceRateHpMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="engagedBounceRateHpTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Interaction per unique view */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Interaction per unique view <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">The average number of clicks a user has done
              on the different pages he
              visited during his session.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Interaction per
                unique view</div>
              <div className="text-2xl font-normal">
                <span id="engagedInteractionPerViewsScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="engagedInteractionPerViewsAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="engagedInteractionPerViewsMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="engagedInteractionPerViewsTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Scroll quality score */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Scroll quality score <i
                className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Adapting the scroll rate to the total size of the page to assign a score.
              The more content you see, the better is the grade.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Quality Score</div>
              <div className="text-2xl font-normal">
                <span id="engagedScoreScrollQualityScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="engagedScoreScrollQualityAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="engagedScoreScrollQualityMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="engagedScoreScrollQualityTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
      </div>
      <div className="mb-4">&nbsp;</div>
    </>
  );
}
