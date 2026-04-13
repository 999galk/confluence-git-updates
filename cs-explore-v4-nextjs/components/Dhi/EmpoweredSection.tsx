import './Dhi.css';

export default function EmpoweredSection() {
  return (
    <>
      <div className="flex flex-wrap mt-5">
        <div className="w-full text-[1.83em] text-[#113A79]">
          DHI Empowered
        </div>
        <div className="w-full">
          How easily can customers find the product they are looking for?
        </div>
      </div>
      <div className="mt-3 px-3">
        <div className="w-full bg-gray-100 rounded-lg pt-3 pb-3 pl-4">
          <div className="text-sm text-gray-600 uppercase">Your score</div>
          <div className="flex flex-wrap">
            <div className="w-1/6 text-4xl font-normal mt-2">
              <span id="empoweredScore"></span><span className="text-sm text-gray-600"> / 100</span>
            </div>
            <div className="w-5/6 mt-2">
              <progress id="empoweredScoreProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="empoweredScoreProgressText" className="ml-3">0</strong> Your Score<br />
              <progress id="empoweredIndustryProgress" className="w-1/3 h-2 block" value="0" max="100"></progress>
              <strong id="empoweredIndustryProgressText" className="ml-3">0</strong> Industry Average
            </div>
          </div>
          <div className="text-blue-700 text-lg">
            <span id="empoweredMetricText"></span>
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Empowered Score vs Industry Average</div>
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
          <div id="empoweredTimeSeriesChart" className="c3 chart-container">
          </div>
        </div>
      </div>
      <div className="mt-5 dhi-chart">
        <div className="text-2xl text-black">Empowered Score Pillars</div>
        {/* Number pdp landing pdp */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Number pdp landing pdp <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Proportion of users getting to a product page after landing on a product
              page.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Proportion</div>
              <div className="text-2xl font-normal">
                <span id="empoweredProductPageViewsLandingPdpScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="empoweredProductPageViewsLandingPdpAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="empoweredProductPageViewsLandingPdpMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="empoweredProductPageViewsLandingPdpTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Number pdp not landing pdp */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Number pdp not landing pdp <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Proportion of users getting to a product page after landing on a page which
              isn't a product one.
            </div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Proportion</div>
              <div className="text-2xl font-normal">
                <span id="empoweredProductPageViewsNotLandingPdpScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="empoweredProductPageViewsNotLandingPdpAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="empoweredProductPageViewsNotLandingPdpMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="empoweredProductPageViewsNotLandingPdpTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Bounce rate pdp */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Bounce rate pdp <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Proportion of users who bounced after landing on a product page.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Bounce Rate</div>
              <div className="text-2xl font-normal">
                <span id="empoweredBounceRatePdpScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="empoweredBounceRatePdpAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="empoweredBounceRatePdpMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="empoweredBounceRatePdpTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Bounce rate category */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Bounce rate category <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Proportion of users who bounced after landing on a category page.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Bounce Rate</div>
              <div className="text-2xl font-normal">
                <span id="empoweredBounceRateCatScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="empoweredBounceRateCatAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="empoweredBounceRateCatMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="empoweredBounceRateCatTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Reach product from category */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Reach product from category <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Proportion of users who reached a product page from a category page.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Proportion</div>
              <div className="text-2xl font-normal">
                <span id="empoweredReachProductFromCatScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="empoweredReachProductFromCatAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="empoweredReachProductFromCatMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="empoweredReachProductFromCatTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Reach product from search */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Reach product from search <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Proportion of users who reached a product page from a search page.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Proportion</div>
              <div className="text-2xl font-normal">
                <span id="empoweredReachProductFromSearchScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="empoweredReachProductFromSearchAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="empoweredReachProductFromSearchMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="empoweredReachProductFromSearchTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Reach checkout from product */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Reach checkout from product <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Proportion of users who reached the checkout page from a product page.</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Proportion</div>
              <div className="text-2xl font-normal">
                <span id="empoweredReachCheckoutFromProdScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="empoweredReachCheckoutFromProdAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="empoweredReachCheckoutFromProdMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="empoweredReachCheckoutFromProdTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
        {/* Exit rate category non bounce */}
        <div className="flex flex-wrap mt-3 mb-3">
          <div className="w-3/4">
            <div className="text-lg text-[#113A79]">Exit rate category non bounce <i className="bi bi-arrow-up-right"></i></div>
            <div className="text-sm font-normal">Proportion of users leaving the website after viewing a category page (only
              when the category page is not the landing page).</div>
          </div>
          <div className="w-1/12"></div>
          <div className="w-1/6"></div>
        </div>
        <div className="flex flex-wrap indexes-overview mt-4">
          <div className="w-1/4">
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Proportion</div>
              <div className="text-2xl font-normal">
                <span id="empoweredExitRateCatNbScore"></span>
              </div>
            </div>
            <br />
            <div className="border-l-2 border-gray-200 pl-3">
              <div className="text-sm text-gray-600 uppercase">Industry average</div>
              <div className="text-xl font-normal">
                <span id="empoweredExitRateCatNbAverage"></span>
              </div>
            </div>
            <br />
            <div className="text-lg text-blue-700 border-l-2 border-gray-200 pl-3">
              <span id="empoweredExitRateCatNbMetricText"></span>
            </div>
          </div>
          <div className="w-3/4">
            <div id="empoweredExitRateCatNbTimeSeriesChart" className="c3 chart-container">
            </div>
          </div>
        </div>
      </div>
      <div className="mb-4">&nbsp;</div>
    </>
  );
}
