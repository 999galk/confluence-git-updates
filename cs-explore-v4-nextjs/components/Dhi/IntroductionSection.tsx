import './Dhi.css';

export default function IntroductionSection() {
  return (
    <>
      <div className="flex flex-wrap">
        <div className="w-full mt-4">
          <div className="dhi-container title">
            <span className="text-[1.83em] text-[#113A79] font-normal">DHI Report - 5 Pillars</span>
          </div>
        </div>
      </div>
      <div className="mb-4">&nbsp;</div>
      <div className="flex flex-wrap dhi-chart -mx-5 px-20">
        <div className="w-1/5 px-5">
          <div className="introduction-pillar text-center">
            <div className="title mb-4" style={{ color: '#f8b217' }}>Flawless</div>
            <img decoding="async" referrerPolicy="no-referrer" src="https://nv-ss-dataextract.s3.amazonaws.com/DHI/flawless.jpg" width="119" alt="Flawless icon" className="mx-auto" />
            <div className="description mt-4">
              Are customers enjoying a smooth experience free of performance issues?
            </div>
            <div id="introductionFlawlessScore" className="score mt-4" style={{ color: '#f8b217' }}></div>
          </div>
        </div>
        <div className="w-1/5 px-5">
          <div className="introduction-pillar text-center">
            <div className="title mb-4" style={{ color: '#f7419e' }}>Engaged</div>
            <img decoding="async" referrerPolicy="no-referrer" src="https://nv-ss-dataextract.s3.amazonaws.com/DHI/engaged.jpg" width="98" alt="Engaged icon" className="mx-auto" />
            <div className="description mt-4">
              Are customers engaged when consuming your content?
            </div>
            <div id="introductionEngagedScore" className="score mt-4" style={{ color: '#f7419e' }}></div>
          </div>
        </div>
        <div className="w-1/5 px-5">
          <div className="introduction-pillar text-center">
            <div className="title mb-4" style={{ color: '#68c3d2' }}>Sticky</div>
            <img decoding="async" referrerPolicy="no-referrer" src="https://nv-ss-dataextract.s3.amazonaws.com/DHI/sticky.jpg" width="117" alt="Sticky icon" className="mx-auto" />
            <div className="description mt-4">
              Are visitors loyal and likely to turn into returning customers?
            </div>
            <div id="introductionStickyScore" className="score mt-4" style={{ color: '#68c3d2' }}></div>
          </div>
        </div>
        <div className="w-1/5 px-5">
          <div className="introduction-pillar text-center">
            <div className="title mb-4" style={{ color: '#4887ee' }}>Intuitive</div>
            <img decoding="async" referrerPolicy="no-referrer" src="https://nv-ss-dataextract.s3.amazonaws.com/DHI/intuitive.jpg" width="99" alt="Intuitive icon" className="mx-auto" />
            <div className="description mt-4">
              Is customer navigation seamless, intuitive, and engaging?
            </div>
            <div id="introductionIntuitiveScore" className="score mt-4" style={{ color: '#4887ee' }}></div>
          </div>
        </div>
        <div className="w-1/5 px-5">
          <div className="introduction-pillar text-center">
            <div className="title mb-4" style={{ color: '#e22a08' }}>Empowered</div>
            <img decoding="async" referrerPolicy="no-referrer" src="https://nv-ss-dataextract.s3.amazonaws.com/DHI/empowered.jpg" width="100" alt="Empowered icon" className="mx-auto" />
            <div className="description mt-4">
              How easily can customers find the product they are looking for?
            </div>
            <div id="introductionEmpoweredScore" className="score mt-4" style={{ color: '#e22a08' }}></div>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap mt-5 dhi-chart">
        <div className="w-full">
          <div id="pillarScoresTimeSeriesChart" className="c3">
          </div>
        </div>
      </div>
      <div className="mb-4">&nbsp;</div>
    </>
  );
}
