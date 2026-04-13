var fi = fi || {};
fi.dhi = fi.dhi || {};

(function ($, dhi) {
    let dailyScore = {};
    let industryAverage = {};
    let scoreProject = {};
    let scoreProjectAverage = {};

    // #region Selector strings
    const customerNameSelector = "#customerName";

    const dhi_containerSelector = ".dhi-container";
    const nav_linkSelector = ".nav-link";
    const startDateSelector = "#startDate";
    const endDateSelector = "#endDate";
    const timeIncrementSelector = "#timeIncrement";
    const industrySelector = "#industry";
    const deviceTypeSelector = "#deviceType";
    const projectIdSelector = "#projectId";
    const metricsTypeSelector = "#metricsType";
    const dataExportSelector = "#dataExport";

    // Introduction selectors
    const introductionFlawlessScoreSelector = "#introductionFlawlessScore";
    const introductionEngagedScoreSelector = "#introductionEngagedScore";
    const introductionStickyScoreSelector = "#introductionStickyScore";
    const introductionIntuitiveScoreSelector = "#introductionIntuitiveScore";
    const introductionEmpoweredScoreSelector = "#introductionEmpoweredScore";
    const pillarScoresTimeSeriesChartSelector = "#pillarScoresTimeSeriesChart";

    // Overview selectors
    const overviewRadarChartSelector = "#overviewRadarChart";
    const overviewScoreProgressSelector = "#overviewScoreProgress";
    const overviewIndustryProgressSelector = "#overviewIndustryProgress";
    const overviewScoreProgressTextSelector = "#overviewScoreProgressText";
    const overviewIndustryProgressTextSelector = "#overviewIndustryProgressText";
    const overviewScoreSelector = "#overviewScore";
    const overviewFlawlessScoreSelector = ".overviewFlawlessScore";
    const overviewEngagedScoreSelector = ".overviewEngagedScore";
    const overviewIntuitiveScoreSelector = ".overviewIntuitiveScore";
    const overviewStickyScoreSelector = ".overviewStickyScore";
    const overviewEmpoweredScoreSelector = ".overviewEmpoweredScore";
    const overviewMetricTextSelector = "#overviewMetricTextSelector";
    const overviewFlawlessMetricTextSelector = ".overviewFlawlessMetricText";
    const overviewEngangedMetricTextSelector = ".overviewEngangedMetricText";
    const overviewIntuitiveMetricTextSelector = ".overviewIntuitiveMetricText"
    const overviewStickyMetricTextSelector = ".overviewStickyMetricText";
    const overviewEmpoweredMetricTextSelector = ".overviewEmpoweredMetricText";
    const overviewScoreTimeSeriesChartSelector = "#overviewScoreTimeSeriesChart"
    const overviewFlawlessTimeSeriesChartSelector = "#overviewFlawlessTimeSeriesChart";
    const overviewEngagedTimeSeriesChartSelector = "#overviewEngagedTimeSeriesChart";
    const overviewIntuitiveTimeSeriesChartSelector = "#overviewIntuitiveTimeSeriesChart";
    const overviewStickyTimeSeriesChartSelector = "#overviewStickyTimeSeriesChart";
    const overviewEmpoweredTimeSeriesChartSelector = "#overviewEmpoweredTimeSeriesChart";
    const overviewFlawlessAverageSelector = "#overviewFlawlessAverage";
    const overviewEngagedAverageSelector = "#overviewEngagedAverage";
    const overviewIntuitiveAverageSelector = "#overviewIntuitiveAverage";
    const overviewStickyAverageSelector = "#overviewStickyAverage";
    const overviewEmpoweredAverageSelector = "#overviewEmpoweredAverage";

    // Flawless selectors
    const flawlessScoreProgressSelector = "#flawlessScoreProgress";
    const flawlessIndustryProgressSelector = "#flawlessIndustryProgress";
    const flawlessScoreProgressTextSelector = "#flawlessScoreProgressText";
    const flawlessIndustryProgressTextSelector = "#flawlessIndustryProgressText";
    const flawlessScoreSelector = "#flawlessScore";
    const flawlessMetricTextSelector = "#flawlessMetricText";
    const flawlessTimeSeriesChartSelector = "#flawlessTimeSeriesChart";
    const flawlessTtfbTimeSeriesChartSelector = "#flawlessTtfbTimeSeriesChart";
    const flawlessTtiTimeSeriesChartSelector = "#flawlessTtiTimeSeriesChart";
    const flawlessFltTimeSeriesChartSelector = "#flawlessFltTimeSeriesChart";
    const flawlessTtfbScoreSelector = "#flawlessTtfbScore";
    const flawlessTtfbAverageSelector = "#flawlessTtfbAverage";
    const flawlessTtfbMetricTextSelector = "#flawlessTtfbMetricText";
    const flawlessTtiScoreSelector = "#flawlessTtiScore";
    const flawlessTtiAverageSelector = "#flawlessTtiAverage";
    const flawlessTtiMetricTextSelector = "#flawlessTtiMetricText";
    const flawlessFltScoreSelector = "#flawlessFltScore";
    const flawlessFltAverageSelector = "#flawlessFltAverage";
    const flawlessFltMetricTextSelector = "#flawlessFltMetricText";

    // Engaged selectors
    const engagedScoreProgressSelector = "#engagedScoreProgress";
    const engagedIndustryProgressSelector = "#engagedIndustryProgress";
    const engagedScoreProgressTextSelector = "#engagedScoreProgressText";
    const engagedIndustryProgressTextSelector = "#engagedIndustryProgressText";
    const engagedScoreSelector = "#engagedScore";
    const engagedMetricTextSelector = "#engagedMetricText";
    const engagedTimeSeriesChartSelector = "#engagedTimeSeriesChart";
    const engagedContentReachingRateTimeSeriesChartSelector = "#engagedContentReachingRateTimeSeriesChart";
    const engagedNonBuyersDurationTimeTimeSeriesChartSelector = "#engagedNonBuyersDurationTimeTimeSeriesChart";
    const engagedBounceRateContentPagesTimeSeriesChartSelector = "#engagedBounceRateContentPagesTimeSeriesChart";
    const engagedBounceRateHpTimeSeriesChartSelector = "#engagedBounceRateHpTimeSeriesChart";
    const engagedInteractionPerViewsTimeSeriesChartSelector = "#engagedInteractionPerViewsTimeSeriesChart";
    const engagedScoreScrollQualityTimeSeriesChartSelector = "#engagedScoreScrollQualityTimeSeriesChart";
    const engagedContentReachingRateScoreSelector = "#engagedContentReachingRateScore";
    const engagedContentReachingRateAverageSelector = "#engagedContentReachingRateAverage";
    const engagedContentReachingRateMetricSelector = "#engagedContentReachingRateMetricText";
    const engagedNonBuyersDurationTimeScoreSelector = "#engagedNonBuyersDurationTimeScore";
    const engagedNonBuyersDurationTimeAverageSelector = "#engagedNonBuyersDurationTimeAverage";
    const engagedNonBuyersDurationTimeMetricTextSelector = "#engagedNonBuyersDurationTimeMetricText";
    const engagedBounceRateContentPagesScoreSelector = "#engagedBounceRateContentPagesScore";
    const engagedBounceRateContentPagesAverageSelector = "#engagedBounceRateContentPagesAverage";
    const engagedBounceRateContentPagesMetricTextSelector = "#engagedBounceRateContentPagesMetricText";
    const engagedBounceRateHpScoreSelector = "#engagedBounceRateHpScore";
    const engagedBounceRateHpAverageSelector = "#engagedBounceRateHpAverage";
    const engagedBounceRateHpMetricSelector = "#engagedBounceRateHpMetricText";
    const engagedInteractionPerViewsScoreSelector = "#engagedInteractionPerViewsScore";
    const engagedInteractionPerViewsAverageSelector = "#engagedInteractionPerViewsAverage";
    const engagedInteractionPerViewsMetricSelector = "#engagedInteractionPerViewsMetricText";
    const engagedScoreScrollQualityScoreSelector = "#engagedScoreScrollQualityScore";
    const engagedScoreScrollQualityAverageSelector = "#engagedScoreScrollQualityAverage";
    const engagedScoreScrollQualityMetricSelector = "#engagedScoreScrollQualityMetricText";

    // Intuitive selectors
    const intuitiveScoreProgressSelector = "#intuitiveScoreProgress";
    const intuitiveIndustryProgressSelector = "#intuitiveIndustryProgress";
    const intuitiveScoreProgressTextSelector = "#intuitiveScoreProgressText";
    const intuitiveIndustryProgressTextSelector = "#intuitiveIndustryProgressText";
    const intuitiveScoreSelector = "#intuitiveScore";
    const intuitiveMetricTextSelector = "#intuitiveMetricText";
    const intuitiveTimeSeriesChartSelector = "#intuitiveTimeSeriesChart";
    const intuitiveTransitionScoreTimeSeriesChartSelector = "#intuitiveTransitionScoreTimeSeriesChart";
    const intuitiveTimeSpentOnCheckoutOrCartTimeSeriesChartSelector = "#intuitiveTimeSpentOnCheckoutOrCartTimeSeriesChart";
    const intuitiveMisleadingClicksTimeSeriesChartSelector = "#intuitiveMisleadingClicksTimeSeriesChart";
    const intuitiveClickRateOnNonClickableContentOnTheHomepageTimeSeriesChartSelector = "#intuitiveClickRateOnNonClickableContentOnTheHomepageTimeSeriesChart";
    const intuitiveAverageHesitationTimeTimeSeriesChartSelector = "#intuitiveAverageHesitationTimeTimeSeriesChart";
    const intuitiveTransitionScoreScoreSelector = "#intuitiveTransitionScoreScore";
    const intuitiveTransitionScoreAverageSelector = "#intuitiveTransitionScoreAverage";
    const intuitiveTransitionScoreMetricTextSelector = "#intuitiveTransitionScoreMetricText";
    const intuitiveTimeSpentOnCheckoutOrCartScoreSelector = "#intuitiveTimeSpentOnCheckoutOrCartScore";
    const intuitiveTimeSpentOnCheckoutOrCartAverageSelector = "#intuitiveTimeSpentOnCheckoutOrCartAverage";
    const intuitiveTimeSpentOnCheckoutOrCartMetricTextSelector = "#intuitiveTimeSpentOnCheckoutOrCartMetricText";
    const intuitiveMisleadingClicksScoreSelector = "#intuitiveMisleadingClicksScore";
    const intuitiveMisleadingClicksAverageSelector = "#intuitiveMisleadingClicksAverage";
    const intuitiveMisleadingClicksMetricTextSelector = "#intuitiveMisleadingClicksMetricText";
    const intuitiveClickRateOnNonClickableContentOnTheHomepageScoreSelector = "#intuitiveClickRateOnNonClickableContentOnTheHomepageScore";
    const intuitiveClickRateOnNonClickableContentOnTheHomepageAverageSelector = "#intuitiveClickRateOnNonClickableContentOnTheHomepageAverage";
    const intuitiveClickRateOnNonClickableContentOnTheHomepageMetricTextSelector = "#intuitiveClickRateOnNonClickableContentOnTheHomepageMetricText";
    const intuitiveAverageHesitationTimeScoreSelector = "#intuitiveAverageHesitationTimeScore";
    const intuitiveAverageHesitationTimeAverageSelector = "#intuitiveAverageHesitationTimeAverage";
    const intuitiveAverageHesitationTimeMetricTextSelector = "#intuitiveAverageHesitationTimeMetricText";

    // Sticky selectors
    const stickyScoreProgressSelector = "#stickyScoreProgress";
    const stickyIndustryProgressSelector = "#stickyIndustryProgress";
    const stickyScoreProgressTextSelector = "#stickyScoreProgressText";
    const stickyIndustryProgressTextSelector = "#stickyIndustryProgressText";
    const stickyScoreSelector = "#stickyScore";
    const stickyMetricTextSelector = "#stickyMetricText";
    const stickyTimeSeriesChartSelector = "#stickyTimeSeriesChart";
    const stickyReturningRateDayTimeSeriesChartSelector = "#stickyReturningRateDayTimeSeriesChart";
    const stickyReturningRateWeekTimeSeriesChartSelector = "#stickyReturningRateWeekTimeSeriesChart";
    const stickyConnectionsFrequencyReturningUsersTimeSeriesChartSelector = "#stickyConnectionsFrequencyReturningUsersTimeSeriesChart";
    const stickyStoreLocatorReachingRateTimeSeriesChartSelector = "#stickyStoreLocatorReachingRateTimeSeriesChart";
    const stickyUniqueUsersGrowthRateTimeSeriesChartSelector = "#stickyUniqueUsersGrowthRateTimeSeriesChart";
    const stickyReturningRateDayScoreSelector = "#stickyReturningRateDayScore";
    const stickyReturningRateDayAverageSelector = "#stickyReturningRateDayAverage";
    const stickyReturningRateDayMetricTextSelector = "#stickyReturningRateDayMetricText";
    const stickyReturningRateWeekScoreSelector = "#stickyReturningRateWeekScore";
    const stickyReturningRateWeekAverageSelector = "#stickyReturningRateWeekAverage";
    const stickyReturningRateWeekMetricTextSelector = "#stickyReturningRateWeekMetricText";
    const stickyConnectionsFrequencyReturningUsersScoreSelector = "#stickyConnectionsFrequencyReturningUsersScore";
    const stickyConnectionsFrequencyReturningUsersAverageSelector = "#stickyConnectionsFrequencyReturningUsersAverage";
    const stickyConnectionsFrequencyReturningUsersMetricTextSelector = "#stickyConnectionsFrequencyReturningUsersMetricText";
    const stickyStoreLocatorReachingRateScoreSelector = "#stickyStoreLocatorReachingRateScore";
    const stickyStoreLocatorReachingRateAverageSelector = "#stickyStoreLocatorReachingRateAverage";
    const stickyStoreLocatorReachingRateMetricTextSelector = "#stickyStoreLocatorReachingRateMetricText";
    const stickyUniqueUsersGrowthRateScoreSelector = "#stickyUniqueUsersGrowthRateScore";
    const stickyUniqueUsersGrowthRateAverageSelector = "#stickyUniqueUsersGrowthRateAverage";
    const stickyUniqueUsersGrowthRateMetricTextSelector = "#stickyUniqueUsersGrowthRateMetricText";

    // Empowered selectors
    const empoweredScoreProgressSelector = "#empoweredScoreProgress";
    const empoweredIndustryProgressSelector = "#empoweredIndustryProgress";
    const empoweredScoreProgressTextSelector = "#empoweredScoreProgressText";
    const empoweredIndustryProgressTextSelector = "#empoweredIndustryProgressText";
    const empoweredScoreSelector = "#empoweredScore";
    const empoweredMetricTextSelector = "#empoweredMetricText";
    const empoweredTimeSeriesChartSelector = "#empoweredTimeSeriesChart";
    const empoweredProductPageViewsLandingPdpTimeSeriesChartSelector = "#empoweredProductPageViewsLandingPdpTimeSeriesChart";
    const empoweredProductPageViewsNotLandingPdpTimeSeriesChartSelector = "#empoweredProductPageViewsNotLandingPdpTimeSeriesChart";
    const empoweredBounceRatePdpTimeSeriesChartSelector = "#empoweredBounceRatePdpTimeSeriesChart";
    const empoweredBounceRateCatTimeSeriesChartSelector = "#empoweredBounceRateCatTimeSeriesChart";
    const empoweredReachProductFromCatTimeSeriesChartSelector = "#empoweredReachProductFromCatTimeSeriesChart";
    const empoweredReachProductFromSearchTimeSeriesChartSelector = "#empoweredReachProductFromSearchTimeSeriesChart";
    const empoweredReachCheckoutFromProdTimeSeriesChartSelector = "#empoweredReachCheckoutFromProdTimeSeriesChart";
    const empoweredExitRateCatNbTimeSeriesChartSelector = "#empoweredExitRateCatNbTimeSeriesChart";

    const empoweredProductPageViewsLandingPdpScoreSelector = "#empoweredProductPageViewsLandingPdpScore";
    const empoweredProductPageViewsLandingPdpAverageSelector = "#empoweredProductPageViewsLandingPdpAverage";
    const empoweredProductPageViewsLandingPdpMetricTextSelector = "#empoweredProductPageViewsLandingPdpMetricText";
    const empoweredProductPageViewsNotLandingPdpScoreSelector = "#empoweredProductPageViewsNotLandingPdpScore";
    const empoweredProductPageViewsNotLandingPdpAverageSelector = "#empoweredProductPageViewsNotLandingPdpAverage";
    const empoweredProductPageViewsNotLandingPdpMetricTextSelector = "#empoweredProductPageViewsNotLandingPdpMetricText";
    const empoweredBounceRatePdpScoreSelector = "#empoweredBounceRatePdpScore";
    const empoweredBounceRatePdpAverageSelector = "#empoweredBounceRatePdpAverage";
    const empoweredBounceRatePdpMetricTextSelector = "#empoweredBounceRatePdpMetricText";
    const empoweredBounceRateCatScoreSelector = "#empoweredBounceRateCatScore";
    const empoweredBounceRateCatAverageSelector = "#empoweredBounceRateCatAverage";
    const empoweredBounceRateCatMetricTextSelector = "#empoweredBounceRateCatMetricText";
    const empoweredReachProductFromCatScoreSelector = "#empoweredReachProductFromCatScore";
    const empoweredReachProductFromCatAverageSelector = "#empoweredReachProductFromCatAverage";
    const empoweredReachProductFromCatMetricTextSelector = "#empoweredReachProductFromCatMetricText";
    const empoweredReachProductFromSearchScoreSelector = "#empoweredReachProductFromSearchScore";
    const empoweredReachProductFromSearchAverageSelector = "#empoweredReachProductFromSearchAverage";
    const empoweredReachProductFromSearchMetricTextSelector = "#empoweredReachProductFromSearchMetricText";
    const empoweredReachCheckoutFromProdScoreSelector = "#empoweredReachCheckoutFromProdScore";
    const empoweredReachCheckoutFromProdAverageSelector = "#empoweredReachCheckoutFromProdAverage";
    const empoweredReachCheckoutFromProdMetricTextSelector = "#empoweredReachCheckoutFromProdMetricText";
    const empoweredExitRateCatNbScoreSelector = "#empoweredExitRateCatNbScore";
    const empoweredExitRateCatNbAverageSelector = "#empoweredExitRateCatNbAverage";
    const empoweredExitRateCatNbMetricTextSelector = "#empoweredExitRateCatNbMetricText";
    // #endregion

    // #region Public functions
    dhi.init = function (authorizedProjectIds) {
        dailyScore = getDailyScore();
        industryAverage = getIndustryAverage();
        scoreProject = getScoreProject();
        scoreProjectAverage = getScoreProjectAverage();

        $('.tab-button').on('click', function (event) {
            event.preventDefault();

            const target = $(this).data('target'); // e.g., "overview"
            const targetId = `#${target}`;         // e.g., "#overview"

            // Show/hide tab panes
            $('.tab-pane').addClass('hidden');
            $(targetId).removeClass('hidden');

            // Update button styles
            $('.tab-button')
                .removeClass('bg-gray-200 font-semibold')
                .addClass('hover:bg-gray-100');
            $(this)
                .addClass('bg-gray-200 font-semibold')
                .removeClass('hover:bg-gray-100');

            // Run section-specific logic
            switch (targetId) {
                case '#introduction':
                    introductionInit();

                    break;
                case '#overview':
                    metricInit('overview');

                    break;
                case '#flawless-detail':
                    metricInit('flawless');

                    break;
                case '#engaged-detail':
                    metricInit('engaged');

                    break;
                case '#intuitive-detail':
                    metricInit('intuitive');

                    break;
                case '#sticky-detail':
                    metricInit('sticky');

                    break;
                case '#empowered-detail':
                    metricInit('empowered');

                    break;
            }

            // Run filters logic
            filtersHandler(targetId);
            toggleFilters(targetId);
        });

        dhi.dataExportInit = function () {
            dataExportInit();
        }

        $('#customer').parent().find('.dropdown-item').on('click', function (e) {
            e.preventDefault();

            const selectedValue = $(this).data('value');

            $('#customer').text($(this).text());

            if (selectedValue != "0") {
                var newUrl = `${window.location.pathname}?id=${selectedValue}`;

                $('#loading').fadeIn(500);

                window.location.href = newUrl;
            }
        });

        // Show the selected pane
        $(dhi_containerSelector).on('click', nav_linkSelector, function () {
            $(".content-pane").hide();
            $($(this).attr("href")).show();
        });

        const minMetricsDate = getMinimumDate(dailyScore)
        const maxMetricsDate = getMaximumDate(dailyScore);

        fi.common.saveToSession("minMetricsDate", minMetricsDate)
        fi.common.saveToSession("maxMetricsDate", maxMetricsDate)

        $(startDateSelector).val(minMetricsDate);
        $(endDateSelector).val(maxMetricsDate);
        $(startDateSelector).attr("min", minMetricsDate);
        $(endDateSelector).attr("min", minMetricsDate);
        $(startDateSelector).attr("max", maxMetricsDate);
        $(endDateSelector).attr("max", maxMetricsDate);

        const uniqueProjectIds = getUniqueProjects(dailyScore)
        const filteredProjects = uniqueProjectIds.filter(project => authorizedProjectIds.includes(project.project_id));

        fi.common.saveToSession("uniqueProjectIds", filteredProjects)

        initIndustryFilter(dailyScore);
        initProjectIdFilter(filteredProjects);

        const menuItem = "#introduction";
        introductionInit();
        toggleFilters(menuItem);

        const customerId = parseInt($("#dhiCustomerId").val());
        const projects = JSON.parse($("#dhiProjects").val());
        renderCustomerDropdown(projects, customerId);
    }
    //#endregion

    // #region Private functions
    function initIndustryFilter(jsonData) {
        const industries = getUniqueIndustries(jsonData);
        const $select = $(industrySelector);
        $.each(industries, function (index, industry) {
            $select.append($("<option></option>").attr("value", industry).text(industry));
        });
    }

    function initProjectIdFilter(jsonData) {
        const uniqueProjects = jsonData
        const $select = $(projectIdSelector);

        uniqueProjects.forEach(project => {
            $select.append($("<option></option>").attr("value", project.project_id).text(project.project_name));
        });
    }

    function toggleFilters(menuItem) {
        const startDate = $(startDateSelector).parent();
        const endDate = $(endDateSelector).parent();
        const timeIncrement = $(timeIncrementSelector).parent();
        const industry = $(industrySelector).parent();
        const deviceType = $(deviceTypeSelector).parent();
        const projectId = $(projectIdSelector).parent();
        const metricsType = $(metricsTypeSelector).parent();

        const filterValues = getFilterValues();
        const metrics_Type = filterValues.metricsType;

        const projectIds = fi.common.getFromSession("uniqueProjectIds");
        const projectIdsCount = projectIds.length;

        metricsType.show();

        if (projectIdsCount > 0)
            projectId.show();

        switch (menuItem) {
            case "#introduction":
                startDate.hide();
                endDate.hide();
                timeIncrement.hide();
                industry.hide();
                deviceType.hide();
                projectId.hide();
                metricsType.hide();

                break;
            case "#overview":
            case "#flawless-detail":
            case "#intuitive-detail":
            case "#sticky-detail":
            case "#metric-detail":
            default:
                switch (metrics_Type) {
                    case "0":
                        startDate.show();
                        endDate.show();
                        timeIncrement.show();
                        industry.hide();
                        deviceType.show();
                        projectId.show();
                        metricsType.show();

                        break;
                    default:
                        startDate.hide();
                        endDate.hide();
                        timeIncrement.hide();
                        industry.hide();
                        deviceType.hide();
                        projectId.hide();
                        metricsType.hide();

                        break;
                }

                break;
        }

        const projectIdSelect = $(projectIdSelector);
        const metricsTypeSelect = $(metricsTypeSelector);

        if (projectIdSelect.find('option').length == 2) {
            projectId.hide();
        }

        if (metricsTypeSelect.find('option').length == 1) {
            metricsType.hide();
        }
    }

    function timeIncrementHandler(menuItem) {
        $('#loading').fadeIn(500);
        setTimeout(function () {
            document.getElementById('loading').style.display = 'none';
        }, 3000);

        switch (menuItem) {
            case "#overview":
                dhiScoreTimeSeriesChartDropDownHandler(overviewScoreTimeSeriesChartSelector, "dhi_score");
                dhiScoreTimeSeriesChartDropDownHandler(overviewFlawlessTimeSeriesChartSelector, "flawless_score", .65);
                dhiScoreTimeSeriesChartDropDownHandler(overviewEngagedTimeSeriesChartSelector, "engaged_score", .65);
                dhiScoreTimeSeriesChartDropDownHandler(overviewIntuitiveTimeSeriesChartSelector, "intuitive_score", .65);
                dhiScoreTimeSeriesChartDropDownHandler(overviewStickyTimeSeriesChartSelector, "sticky_score", .65);
                dhiScoreTimeSeriesChartDropDownHandler(overviewEmpoweredTimeSeriesChartSelector, "empowered_score", .65);

                break;
            case "#flawless-detail":
                dhiScoreTimeSeriesChartDropDownHandler(flawlessTimeSeriesChartSelector, "flawless_score");
                dhiScoreProjectTimeSeriesChartDropDownHandler(flawlessTtfbTimeSeriesChartSelector, "flawless_ttfb");
                dhiScoreProjectTimeSeriesChartDropDownHandler(flawlessTtiTimeSeriesChartSelector, "flawless_incremental_tti");
                dhiScoreProjectTimeSeriesChartDropDownHandler(flawlessFltTimeSeriesChartSelector, "flawless_incremental_fully_loaded_time");

                break;
            case "#engaged-detail":
                dhiScoreTimeSeriesChartDropDownHandler(engagedTimeSeriesChartSelector, "engaged_score");
                dhiScoreProjectTimeSeriesChartDropDownHandler(engagedContentReachingRateTimeSeriesChartSelector, "engaged_score_content_reaching_rate");
                dhiScoreProjectTimeSeriesChartDropDownHandler(engagedNonBuyersDurationTimeTimeSeriesChartSelector, "engaged_score_non_buyers_duration_time");
                dhiScoreProjectTimeSeriesChartDropDownHandler(engagedBounceRateContentPagesTimeSeriesChartSelector, "engaged_score_bounce_rate_content_pages");
                dhiScoreProjectTimeSeriesChartDropDownHandler(engagedBounceRateHpTimeSeriesChartSelector, "engaged_bounce_rate_hp");
                dhiScoreProjectTimeSeriesChartDropDownHandler(engagedInteractionPerViewsTimeSeriesChartSelector, "engaged_interaction_per_views");
                dhiScoreProjectTimeSeriesChartDropDownHandler(engagedScoreScrollQualityTimeSeriesChartSelector, "engaged_score_scroll_quality");

                break;
            case "#intuitive-detail":
                dhiScoreTimeSeriesChartDropDownHandler(intuitiveTimeSeriesChartSelector, "intuitive_score");
                dhiScoreProjectTimeSeriesChartDropDownHandler(intuitiveTransitionScoreTimeSeriesChartSelector, "intuitive_transition_score");
                dhiScoreProjectTimeSeriesChartDropDownHandler(intuitiveTimeSpentOnCheckoutOrCartTimeSeriesChartSelector, "time_spent_on_checkout_or_cart");
                dhiScoreProjectTimeSeriesChartDropDownHandler(intuitiveMisleadingClicksTimeSeriesChartSelector, "misleading_clicks");
                dhiScoreProjectTimeSeriesChartDropDownHandler(intuitiveClickRateOnNonClickableContentOnTheHomepageTimeSeriesChartSelector, "intuitive_rate_click_hp_non_clickable_content");
                dhiScoreProjectTimeSeriesChartDropDownHandler(intuitiveAverageHesitationTimeTimeSeriesChartSelector, "intuitive_avg_hesitation_time");

                break;
            case "#sticky-detail":
                dhiScoreTimeSeriesChartDropDownHandler(stickyTimeSeriesChartSelector, "sticky_score");
                dhiScoreProjectTimeSeriesChartDropDownHandler(stickyReturningRateDayTimeSeriesChartSelector, "sticky_returning_rate_day");
                dhiScoreProjectTimeSeriesChartDropDownHandler(stickyReturningRateWeekTimeSeriesChartSelector, "sticky_returning_rate_week");
                dhiScoreProjectTimeSeriesChartDropDownHandler(stickyConnectionsFrequencyReturningUsersTimeSeriesChartSelector, "sticky_connections_frequency_returning_users");
                dhiScoreProjectTimeSeriesChartDropDownHandler(stickyStoreLocatorReachingRateTimeSeriesChartSelector, "sticky_store_locator_reaching_rate");
                dhiScoreProjectTimeSeriesChartDropDownHandler(stickyUniqueUsersGrowthRateTimeSeriesChartSelector, "sticky_unique_users_growth_rate");

                break;
            case "#empowered-detail":
                dhiScoreTimeSeriesChartDropDownHandler(empoweredTimeSeriesChartSelector, "empowered_score");
                dhiScoreProjectTimeSeriesChartDropDownHandler(empoweredProductPageViewsLandingPdpTimeSeriesChartSelector, "product_page_views_landing_pdp");
                dhiScoreProjectTimeSeriesChartDropDownHandler(empoweredProductPageViewsNotLandingPdpTimeSeriesChartSelector, "product_page_views_not_landing_pdp");
                dhiScoreProjectTimeSeriesChartDropDownHandler(empoweredBounceRatePdpTimeSeriesChartSelector, "bounce_rate_pdp");
                dhiScoreProjectTimeSeriesChartDropDownHandler(empoweredBounceRateCatTimeSeriesChartSelector, "bounce_rate_cat");
                dhiScoreProjectTimeSeriesChartDropDownHandler(empoweredReachProductFromCatTimeSeriesChartSelector, "reach_product_from_cat");
                dhiScoreProjectTimeSeriesChartDropDownHandler(empoweredReachProductFromSearchTimeSeriesChartSelector, "reach_product_from_search");
                dhiScoreProjectTimeSeriesChartDropDownHandler(empoweredReachCheckoutFromProdTimeSeriesChartSelector, "reach_checkout_from_prod");
                dhiScoreProjectTimeSeriesChartDropDownHandler(empoweredExitRateCatNbTimeSeriesChartSelector, "exit_rate_cat_nb");

                break;
            default:
                break;
        }
    }

    function filtersHandler(menuItem) {
        $(".container").on("change",
            `${startDateSelector},${endDateSelector},${timeIncrementSelector},${deviceTypeSelector},${projectIdSelector},${metricsTypeSelector}`,
            function (event) {
                if (event.target.id == "timeIncrement") {
                    timeIncrementHandler(menuItem);

                    return;
                }

                switch (menuItem) {
                    case "#overview":
                        metricInit("overview");

                        break;
                    case "#flawless-detail":
                        metricInit("flawless");

                        break;
                    case "#engaged-detail":
                        metricInit("engaged");

                        break;
                    case "#intuitive-detail":
                        metricInit("intuitive");

                        break;
                    case "#sticky-detail":
                        metricInit("sticky");

                        break;
                    case "#empowered-detail":
                        metricInit("empowered");

                        break;
                    default:
                        break;
                }
            }
        );
    }

    function getFilterValues() {
        const startDate = new Date($(startDateSelector).val());
        const endDate = new Date($(endDateSelector).val());
        const timeIncrement = $(timeIncrementSelector).val();
        const industry = $(industrySelector).val();
        const deviceType = $(deviceTypeSelector).val();
        const projectId = $(projectIdSelector).val();
        const metricsType = $(metricsTypeSelector).val();

        return {
            startDate: startDate,
            endDate: endDate,
            timeIncrement: timeIncrement,
            industry: industry,
            deviceType: deviceType,
            projectId: projectId,
            metricsType: metricsType
        };
    }

    function filterScores(jsonData, startDate, endDate, industry, projectId, deviceType) {
        const startStr = startDate.toISOString().split('T')[0];
        const endStr = endDate.toISOString().split('T')[0];
        const industryLower = industry.toLowerCase();

        return jsonData.filter(item => {
            const dateStr = item.day;

            const itemIndustry = (String(item.industries) || '').toLowerCase();
            const itemDeviceType = item.device_type;
            const itemProjectId = item.project_id;

            return dateStr >= startStr && dateStr <= endStr &&
                (industry === "All" || itemIndustry === industryLower) &&
                (deviceType === 0 || itemDeviceType === deviceType) &&
                (projectId === 0 || itemProjectId === projectId);
        });
    }

    function filterByPropertyValue(jsonData, property, value) {
        return jsonData.filter(record => record[property] === value);
    }

    function getPillarAverage(jsonData, propertyName) {
        if (!Array.isArray(jsonData) || jsonData.length === 0) {
            return null;
        }

        let total = 0;
        let validRecords = 0;

        for (const record of jsonData) {
            const value = record?.[propertyName]; // Optional chaining for safe access
            if (value !== undefined && value !== null) {
                const numericValue = Number(value);
                if (!isNaN(numericValue)) {
                    total += numericValue;
                    validRecords++;
                }
            }
        }

        return validRecords > 0 ? (total / validRecords).toFixed(2) : null;
    }

    function getUniqueIndustries(data) {
        let industriesSet = new Set();
        data.forEach(score => {
            industriesSet.add(score.industries);
        });
        return Array.from(industriesSet);
    }

    function getUniqueProjects(data) {
        let uniqueProjects = [];
        let projectIdsSet = new Set();

        data.forEach(score => {
            if (!projectIdsSet.has(score.project_id)) {
                projectIdsSet.add(score.project_id);
                uniqueProjects.push({
                    project_id: score.project_id,
                    project_name: score.project_name
                });
            }
        });

        return uniqueProjects;
    }

    function getMinimumDate(projectScores) {
        if (!Array.isArray(projectScores) || projectScores.length === 0) {
            return null;
        }

        let minDay = projectScores[0].day;

        for (let i = 1; i < projectScores.length; i++) {
            if (projectScores[i].day < minDay) {
                minDay = projectScores[i].day;
            }
        }

        return minDay;
    }


    function getMaximumDate(projectScores) {
        if (!Array.isArray(projectScores) || projectScores.length === 0) {
            return null;
        }

        let maxDay = projectScores[0].day;

        for (let i = 1; i < projectScores.length; i++) {
            if (projectScores[i].day > maxDay) {
                maxDay = projectScores[i].day;
            }
        }

        return maxDay;
    }

    function generateRadarChart(selector, data) {
        const config = {
            width: 500,
            height: 500,
            margin: { top: 10, right: 10, bottom: 10, left: 10 },
            levels: 5,
            maxValue: 100,
            color: ['#0175ff', '#28ab0b'], // Array of colors for each dataset in hex format
            dotRadius: 4,
            opacityArea: 0.3, // Transparency for radar areas
            strokeWidth: 2,
            strokeColor: '#000000', // Hex color for the stroke of radar areas
            axisColor: '#cccccc', // Hex color for the axis and labels
            axisLabelSize: 12,
            labelTextColor: '#000000', // Font color for the data point labels
            labelSize: 12 // Font size for data point labels
        };
        RadarChart(selector, data, config);
    }

    function calculateGroupedMeans(data, groupBy = "monthly") {
        const groupedValues = {};

        function getWeekNumber(date) {
            const currentDate = new Date(date);
            const startOfYear = new Date(currentDate.getFullYear(), 0, 1);
            const days = Math.floor((currentDate - startOfYear) / (24 * 60 * 60 * 1000));
            return Math.ceil((days + startOfYear.getDay() + 1) / 7);
        }

        data.forEach(record => {
            let groupKey;
            if (groupBy === "weekly") {
                const weekNumber = getWeekNumber(record.day);
                groupKey = `${record.day.slice(0, 4)}-W${String(weekNumber).padStart(2, "0")}`;
            } else if (groupBy === "monthly") {
                groupKey = record.day.slice(0, 7);
            } else {
                throw new Error('Invalid groupBy value. Use "monthly" or "weekly".');
            }

            if (!groupedValues[groupKey]) {
                groupedValues[groupKey] = {};
            }

            for (const [key, value] of Object.entries(record)) {
                const numericValue = typeof value === 'string' && !isNaN(value) ? parseFloat(value) : value;

                if (typeof numericValue === "number") {
                    if (!groupedValues[groupKey][key]) {
                        groupedValues[groupKey][key] = [];
                    }
                    groupedValues[groupKey][key].push(Number(numericValue.toFixed(2)));
                }
            }
        });

        const groupedMeans = [];
        for (const [group, properties] of Object.entries(groupedValues)) {
            const groupMean = { group: group };

            for (const [key, values] of Object.entries(properties)) {
                if (values.length > 0) {
                    const sum = values.reduce((acc, val) => acc + val, 0);
                    groupMean[key] = Number((sum / values.length).toFixed(2));
                } else {
                    groupMean[key] = null;
                }
            }

            groupedMeans.push(groupMean);
        }

        // Sort the groupedMeans by the "group" value
        groupedMeans.sort((a, b) => {
            if (groupBy === "weekly") {
                // Extract year and week for sorting
                const [yearA, weekA] = a.group.split("-W").map(Number);
                const [yearB, weekB] = b.group.split("-W").map(Number);
                return yearA === yearB ? weekA - weekB : yearA - yearB;
            } else if (groupBy === "monthly") {
                return new Date(a.group) - new Date(b.group);
            }
            return 0;
        });

        return groupedMeans;
    }

    function getSinglePropertyByName(groupedData, property) {
        return groupedData.map(item => item[property]);
    }

    function generateScoreSimpleLineChart(dailyScore, industryAverage, timeIncrement, scorePropertyName, chartSelector, scoreType, sizeFactor) {
        const dailyMeans = calculateGroupedMeans(dailyScore, timeIncrement);
        const industryMeans = calculateGroupedMeans(industryAverage, timeIncrement);

        const x = getSinglePropertyByName(dailyMeans, "group");
        const filteredDailyMeans = getSinglePropertyByName(dailyMeans, scorePropertyName);
        const filterediIndustryMeans = getSinglePropertyByName(industryMeans, `${scorePropertyName}_avg`);

        var simpleLineChart = c3.generate({
            bindto: chartSelector,
            data: {
                x: 'x',
                columns: [
                    ['x', ...x],
                    [`${scoreType} Score`, ...filteredDailyMeans],
                    [`${scoreType} Industry Average`, ...filterediIndustryMeans]
                ]
            },
            axis: {
                x: {
                    type: 'category',
                    tick: {
                        rotate: -65,
                        multiline: false,
                        culling: {
                            max: 30
                        }
                    }
                }
            },
            color: {
                pattern: ['#0175ff', '#28ab0b']
            },
            grid: {
                y: {
                    show: true
                }
            },
            legend: {
                show: false,
                position: 'right',
                item: {
                    onclick: function (id) {
                        toggleTimeSeriesData(id);
                    }
                }
            },
            point: {
                show: false
            },
            size: {
                width: $(window).width() * sizeFactor
            },
            zoom: {
                enabled: false
            }
        });

        function simpleLineChart(id) {
            timeSeriesChart.toggle(id);
        }
    }

    function generateScoreTimeSeriesChart(dailyScore, industryAverage, scorePropertyName, chartSelector, scoreType, sizeFactor) {
        let dailyScores = {};
        let industryAverages = {};

        dailyScore.forEach(score => {
            const { day, [scorePropertyName]: scoreValue } = score;

            if (!dailyScores[day]) {
                dailyScores[day] = { totalScore: 0, count: 0 };
            }

            dailyScores[day].totalScore += parseFloat(scoreValue);
            dailyScores[day].count++;
        });

        industryAverage.forEach(score => {
            const { day, [`${scorePropertyName}_avg`]: scoreAvg } = score;

            if (!industryAverages[day]) {
                industryAverages[day] = { totalScore: 0, count: 0 };
            }

            industryAverages[day].totalScore += parseFloat(scoreAvg);
            industryAverages[day].count++;
        });

        const dailyScoreDates = [];
        const dailyScoreAverages = [];
        const industryAverageAverages = [];

        for (const day in dailyScores) {
            let averageScore = dailyScores[day].totalScore / dailyScores[day].count;
            dailyScoreDates.push(day);
            dailyScoreAverages.push(averageScore.toFixed(2));
        }

        for (const day in industryAverages) {
            let averageScore = industryAverages[day].totalScore / industryAverages[day].count;
            industryAverageAverages.push(averageScore.toFixed(2));
        }

        var timeSeriesChart = c3.generate({
            bindto: chartSelector,
            data: {
                x: 'x',
                columns: [
                    ['x', ...dailyScoreDates],
                    [`${scoreType} Score`, ...dailyScoreAverages],
                    [`${scoreType} Industry Average`, ...industryAverageAverages]
                ]
            },
            axis: {
                x: {
                    type: 'timeseries',
                    tick: {
                        rotate: -65,
                        multiline: false,
                        count: 30,
                        culling: {
                            max: 30
                        },
                        format: '%Y-%m-%d'
                    }
                },

            },
            color: {
                pattern: ['#0175ff', '#28ab0b']
            },
            grid: {

                y: {
                    show: true
                }
            },
            legend: {
                show: false,
                position: 'right',
                item: {
                    onclick: function (id) {
                        toggleTimeSeriesData(id);
                    }
                }
            },
            point: {
                show: false
            },
            size: {
                width: $(window).width() * sizeFactor
            },
            zoom: {
                enabled: false
            }
        });

        function toggleTimeSeriesData(id) {
            timeSeriesChart.toggle(id);
        }
    }

    function setupScoreTimeSeriesChart(scoreData, industryData, timeIncrement, scoreType, chartSelector, sizeFactor = .9) {
        switch (timeIncrement) {
            case "monthly":
                generateScoreSimpleLineChart(scoreData, industryData, timeIncrement, scoreType, chartSelector, "DHI", sizeFactor);
                break;
            case "weekly":
                generateScoreSimpleLineChart(scoreData, industryData, timeIncrement, scoreType, chartSelector, "DHI", sizeFactor);
                break;
            case "daily":
                generateScoreTimeSeriesChart(scoreData, industryData, scoreType, chartSelector, "DHI", sizeFactor);
                break;
        }
    }

    function setupScoreProjectTimeSeriesChart(scoreData, industryData, timeIncrement, scoreType, chartSelector, sizeFactor = .65) {
        switch (timeIncrement) {
            case "monthly":
                generateScoreSimpleLineChart(scoreData, industryData, timeIncrement, scoreType, chartSelector, "DHI", sizeFactor);
                break;
            case "weekly":
                generateScoreSimpleLineChart(scoreData, industryData, timeIncrement, scoreType, chartSelector, "DHI", sizeFactor);
                break;
            case "daily":
                generateScoreTimeSeriesChart(scoreData, industryData, scoreType, chartSelector, "DHI", sizeFactor);
                break;
        }
    }

    function getDailyScore() {
        const inputString = fi.common.getFromSession("dailyScore");
        const records = fi.common.processBinaryString(inputString);

        return records;
    }

    function getIndustryAverage() {
        const inputString = fi.common.getFromSession("industryAverage");
        const records = fi.common.processBinaryString(inputString);

        return records;
    }


    function getScoreProject() {
        const inputString = fi.common.getFromSession("scoreProject");
        const records = fi.common.processBinaryString(inputString);

        return records;
    }

    function getScoreProjectAverage() {
        const inputString = fi.common.getFromSession("scoreProjectAverage");
        const records = fi.common.processBinaryString(inputString);

        return records;
    }

    function dhiScoreTimeSeriesChartDropDownHandler(chartSelector, metric, sizeFactor = .90) {
        const filterValues = getFilterValues();
        const industry = filterValues.industry;
        const deviceType = parseInt(filterValues.deviceType);
        const projectId = parseInt(filterValues.projectId)
        const startDate = new Date(filterValues.startDate);
        const endDate = new Date(filterValues.endDate);
        const timeIncrement = filterValues.timeIncrement;

        const filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        const filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, industry, 0, 0);

        setupScoreTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, metric, chartSelector, sizeFactor);
    }

    function dhiScoreProjectTimeSeriesChartDropDownHandler(chartSelector, metric) {
        const filterValues = getFilterValues();
        const industry = filterValues.industry;
        const deviceType = parseInt(filterValues.deviceType);
        const projectId = parseInt(filterValues.projectId)
        const startDate = new Date(filterValues.startDate);
        const endDate = new Date(filterValues.endDate);
        const timeIncrement = filterValues.timeIncrement;

        const filteredScoreProject = filterScores(scoreProject, startDate, endDate, industry, projectId, deviceType);
        const filteredScoreProjectAverage = filterScores(scoreProjectAverage, startDate, endDate, industry, 0, 0);

        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, metric, chartSelector);
    }

    function renderCustomerDropdown(projects, currentCustomerId) {
        const menu = $('#customerMenu');
        menu.empty();

        projects.forEach((project) => {
            const isActive = String(project.customerId) === String(currentCustomerId);
            const item = $('<a>')
                .addClass('block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer')
                .toggleClass('font-semibold bg-gray-100', isActive)
                .attr('data-value', project.customerId)
                .attr('data-selected', isActive ? 'true' : 'false')
                .text(project.customerName);

            menu.append(item);
            if (isActive) {
                $('#selectedCustomerName').text(project.customerName);
                $('#customerName').text(project.customerName);
            }
        });

        // Toggle visibility
        $('#customer').off('click').on('click', function () {
            $('#customerMenu').toggleClass('hidden');
        });

        // Handle item click
        $('#customerMenu').off('click').on('click', 'a', function () {
            const selectedId = $(this).data('value');
            const selectedName = $(this).text();

            $('#dhiCustomerId').val(selectedId);
            $('#selectedCustomerName').text(selectedName);
            $('#customerName').text(selectedName);

            // Reload with selected ID
            const url = new URL(window.location.href);
            url.searchParams.set('id', selectedId);
            window.location.href = url.toString();
        });
    }


    function metricInit(metric) {
        const filterValues = getFilterValues();
        const industry = filterValues.industry;
        const deviceType = parseInt(filterValues.deviceType);
        const projectId = parseInt(filterValues.projectId)
        const metricsType = filterValues.metricsType;

        const startDate = new Date(filterValues.startDate);
        const endDate = new Date(filterValues.endDate);
        const timeIncrement = filterValues.timeIncrement;

        $('#loading').fadeIn(500);
        setTimeout(function () {
            document.getElementById('loading').style.display = 'none';
        }, 3000);

        if (metricsType == "0") {
            switch (metric) {
                case "overview":
                    generateOverviewGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType);

                    break;
                case "flawless":
                    generateFlawlessGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType);

                    break;
                case "engaged":
                    generateEngagedGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType);

                    break;
                case "intuitive":
                    generateIntuitiveGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType);

                    break;
                case "sticky":
                    generateStickyGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType);

                    break;
                case "empowered":
                    generateEmpoweredGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType);

                    break;
            }
        }
    }

    function dataExportInit() {
        const filterValues = getFilterValues();
        const industry = filterValues.industry;
        const deviceType = parseInt(filterValues.deviceType);
        const projectId = parseInt(filterValues.projectId)
        const metricsType = filterValues.metricsType;

        const startDate = new Date(filterValues.startDate);
        const endDate = new Date(filterValues.endDate);
        const timeIncrement = filterValues.timeIncrement;

        generateExportData(startDate, endDate, timeIncrement, industry, projectId, deviceType);
    }

    function formatDecimal(decimal) {
        return parseFloat(decimal).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    function generateScoreDhiScoreText(selector, difference, inverse = false) {
        const points = Math.abs(difference).toFixed(2);

        if (difference > 0)
            $(selector).text(`${formatDecimal(points)} higher than the industry average.`);
        if (difference == 0)
            $(selector).text("Equal to the industry average.");
        if (difference < 0)
            $(selector).text(`${formatDecimal(points)} lower than the industry average.`);

        generateScoreMetricTextColor(selector, difference);

        if (inverse)
            generateScoreMetricTextColorInverse(selector, difference);
    }

    function generateScoreMetricTextColor(selector, difference) {
        $(selector).parent().removeClass("above-average");
        $(selector).parent().removeClass("below-average");

        if (difference > 0)
            $(selector).parent().addClass("above-average");
        if (difference < 0)
            $(selector).parent().addClass("below-average");
    }

    function generateScoreMetricTextColorInverse(selector, difference) {
        $(selector).parent().removeClass("above-average");
        $(selector).parent().removeClass("below-average");

        if (difference < 0)
            $(selector).parent().addClass("above-average");
        if (difference > 0)
            $(selector).parent().addClass("below-average");
    }

    function generateTimeDhiScoreText(selector, difference) {
        const points = Math.abs(difference).toFixed(2);

        if (difference > 0)
            $(selector).text(`${formatDecimal(points)} ms slower than the industry average.`);
        if (difference == 0)
            $(selector).text("Equal to the industry average.");
        if (difference < 0)
            $(selector).text(`${formatDecimal(points)} ms faster than the industry average.`);

        generateTimeMetricTextColor(selector, difference);
    }

    function generateTimeMetricTextColor(selector, difference) {
        $(selector).parent().removeClass("above-average");
        $(selector).parent().removeClass("below-average");

        if (difference > 0)
            $(selector).parent().addClass("below-average");
        if (difference < 0)
            $(selector).parent().addClass("above-average");
    }

    function generateData(score, average, timeIncrement, scorePropertyName) {

        if (timeIncrement === "monthly" || timeIncrement === "weekly") {
            const scoreMeans = calculateGroupedMeans(score, timeIncrement);
            const averageMeans = calculateGroupedMeans(average, timeIncrement);

            let metrics = {
                dates: getSinglePropertyByName(scoreMeans, "group"),
                scores: getSinglePropertyByName(scoreMeans, scorePropertyName),
                averages: getSinglePropertyByName(averageMeans, `${scorePropertyName}_avg`)
            };

            metrics.averages = metrics.averages.slice(0, metrics.scores.length);

            return metrics;
        }
        else {
            let dailyScores = {};
            let industryAverages = {};

            score.forEach(score => {
                const { day, [scorePropertyName]: scoreValue } = score;

                if (!dailyScores[day]) {
                    dailyScores[day] = { totalScore: 0, count: 0 };
                }

                dailyScores[day].totalScore += parseFloat(scoreValue);
                dailyScores[day].count++;
            });

            average.forEach(score => {
                const { day, [`${scorePropertyName}_avg`]: scoreAvg } = score;

                if (!industryAverages[day]) {
                    industryAverages[day] = { totalScore: 0, count: 0 };
                }

                industryAverages[day].totalScore += parseFloat(scoreAvg);
                industryAverages[day].count++;
            });

            const dailyScoreDates = [];
            const dailyScoreAverages = [];
            const industryAverageAverages = [];

            for (const day in dailyScores) {
                let averageScore = dailyScores[day].totalScore / dailyScores[day].count;
                dailyScoreDates.push(day);
                dailyScoreAverages.push(averageScore.toFixed(2));
            }

            for (const day in industryAverages) {
                let averageScore = industryAverages[day].totalScore / industryAverages[day].count;
                industryAverageAverages.push(averageScore.toFixed(2));
            }

            let metrics = {
                dates: dailyScoreDates,
                scores: dailyScoreAverages,
                averages: industryAverageAverages
            };

            metrics.averages = metrics.averages.slice(0, metrics.scores.length);

            return metrics;
        }
    }

    async function generateExportData(startDate, endDate, timeIncrement, industry, projectId, deviceType) {
        const filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        const filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, industry, 0, 0);
        const filteredScoreProject = filterScores(scoreProject, startDate, endDate, industry, projectId, deviceType);
        const filteredScoreProjectAverage = filterScores(scoreProjectAverage, startDate, endDate, industry, 0, 0);

        // #region Overview data
        const dhiScore = generateData(filteredDailyScore, filteredIndustryAverage, timeIncrement, "dhi_score");
        const flawlessScore = generateData(filteredDailyScore, filteredIndustryAverage, timeIncrement, "flawless_score");
        const engagedScore = generateData(filteredDailyScore, filteredIndustryAverage, timeIncrement, "engaged_score");
        const intuitiveScore = generateData(filteredDailyScore, filteredIndustryAverage, timeIncrement, "intuitive_score");
        const stickyScore = generateData(filteredDailyScore, filteredIndustryAverage, timeIncrement, "sticky_score");
        const empoweredScore = generateData(filteredDailyScore, filteredIndustryAverage, timeIncrement, "empowered_score");

        let overviewData = `
            ${["", ...dhiScore.dates].join(",")}
            ${["DHI Score", ...dhiScore.scores].join(",")}
            ${["DHI Industry Average", ...dhiScore.averages].join(",")}
            ${["Flawless Score", ...flawlessScore.scores].join(",")}
            ${["Flawless Industry Average", ...flawlessScore.averages].join(",")}
            ${["Engaged Score", ...engagedScore.scores].join(",")}
            ${["Engaged Industry Average", ...engagedScore.averages].join(",")}
            ${["Intuitive Score", ...intuitiveScore.scores].join(",")}
            ${["Intuitive Industry Average", ...intuitiveScore.averages].join(",")}
            ${["Sticky Score", ...stickyScore.scores].join(",")}
            ${["Sticky Industry Average", ...stickyScore.averages].join(",")}
            ${["Empowered Score", ...empoweredScore.scores].join(",")}
            ${["Empowered Industry Average", ...empoweredScore.averages].join(",")}
        `
        // #endregion

        // #region Flawless data
        const flawlessTtfb = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "flawless_ttfb");
        const flawlessIncrementalTti = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "flawless_incremental_tti");
        const flawlessIncrementalFullyLoadedTime = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "flawless_incremental_fully_loaded_time");

        let flawlessData = `
            ${["", ...dhiScore.dates].join(",")}
            ${["Flawless Score", ...flawlessScore.scores].join(",")}
            ${["Flawless Industry Average", ...flawlessScore.averages].join(",")}
            ${["Time to First Byte", ...flawlessTtfb.scores].join(",")}
            ${["Time to First Byte Industry Average", ...flawlessTtfb.averages].join(",")}
            ${["Time to Interaction", ...flawlessIncrementalTti.scores].join(",")}
            ${["Time to Interaction Industry Average", ...flawlessIncrementalTti.averages].join(",")}
            ${["Fully Loaded Time", ...flawlessIncrementalFullyLoadedTime.scores].join(",")}
            ${["Fully Loaded Time Industry Average", ...flawlessIncrementalFullyLoadedTime.averages].join(",")}
        `
        // #endregion

        // #region Engaged data
        const numberOfContentPageVisited = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_score_content_reaching_rate");
        const sessionDurationNonBuyers = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_score_non_buyers_duration_time");
        const bounceRateOnContentPage = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_score_bounce_rate_content_pages");
        const bounceRateOnHomepage = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_bounce_rate_hp");
        const interactionPerUniqueView = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_interaction_per_views");
        const scrollQualityScore = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_score_scroll_quality");

        let engagedData = `
            ${["", ...dhiScore.dates].join(",")}
            ${["Engaged Score", ...engagedScore.scores].join(",")}
            ${["Engaged Industry Average", ...engagedScore.averages].join(",")}
            ${["Number of content page visited", ...numberOfContentPageVisited.scores].join(",")}
            ${["Number of content page visited Industry Average", ...numberOfContentPageVisited.averages].join(",")}
            ${["Session duration non buyers", ...sessionDurationNonBuyers.scores].join(",")}
            ${["Session duration non buyers Industry Average", ...sessionDurationNonBuyers.averages].join(",")}
            ${["Bounce rate on content page", ...bounceRateOnContentPage.scores].join(",")}
            ${["Bounce rate on content page Industry Average", ...bounceRateOnContentPage.averages].join(",")}
            ${["Bounce rate on homepage", ...bounceRateOnHomepage.scores].join(",")}
            ${["Bounce rate on homepage Industry Average", ...bounceRateOnHomepage.averages].join(",")}
            ${["Interaction per unique view", ...interactionPerUniqueView.scores].join(",")}
            ${["Interaction per unique view Industry Average", ...interactionPerUniqueView.averages].join(",")}
            ${["Scroll quality score", ...scrollQualityScore.scores].join(",")}
            ${["Scroll quality score Industry Average", ...scrollQualityScore.averages].join(",")}
        `
        // #endregion

        // #region Intuitive data
        const transitionScore = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "intuitive_transition_score");
        const timeSpentOnCheckoutOrCart = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "time_spent_on_checkout_or_cart");
        const misleadingClicks = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "misleading_clicks");
        const clickRateOnNonClickableContent = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "intuitive_rate_click_hp_non_clickable_content");
        const averageHesitationTime = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "intuitive_avg_hesitation_time");

        let intuitiveData = `
            ${["", ...dhiScore.dates].join(",")}
            ${["Intuitive Score", ...intuitiveScore.scores].join(",")}
            ${["Intuitive Industry Average", ...intuitiveScore.averages].join(",")}
            ${["Transition score", ...transitionScore.scores].join(",")}
            ${["Transition score Industry Average", ...transitionScore.averages].join(",")}
            ${["Time spent on checkout or cart", ...timeSpentOnCheckoutOrCart.scores].join(",")}
            ${["Time spent on checkout or cart Industry Average", ...timeSpentOnCheckoutOrCart.averages].join(",")}
            ${["Misleading clicks", ...misleadingClicks.scores].join(",")}
            ${["Misleading clicks Industry Average", ...misleadingClicks.averages].join(",")}
            ${["Click rate on non clickable content", ...clickRateOnNonClickableContent.scores].join(",")}
            ${["Click rate on non clickable content Industry Average", ...clickRateOnNonClickableContent.averages].join(",")}
            ${["Average hesitation time", ...averageHesitationTime.scores].join(",")}
            ${["Average hesitation time Industry Average", ...averageHesitationTime.averages].join(",")}
        `
        // #endregion

        // #region Sticky data
        const returningRateDay = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_returning_rate_day");
        const returningRateWeek = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_returning_rate_week");
        const connectionsFrequencyReturningUsers = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_connections_frequency_returning_users");
        const storeLocatorReachingRate = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_store_locator_reaching_rate");
        const uniqueUsersGrowthRate = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_unique_users_growth_rate");

        let stickyData = `
            ${["", ...dhiScore.dates].join(",")}
            ${["Empowered Score", ...empoweredScore.scores].join(",")}
            ${["Empowered Industry Average", ...empoweredScore.averages].join(",")}
            ${["Returning rate day", ...returningRateDay.scores].join(",")}
            ${["Returning rate day Industry Average", ...returningRateDay.averages].join(",")}
            ${["Returning rate week", ...returningRateWeek.scores].join(",")}
            ${["Returning rate week Industry Average", ...returningRateWeek.averages].join(",")}
            ${["Connections frequency returning users", ...connectionsFrequencyReturningUsers.scores].join(",")}
            ${["Connections frequency returning users Industry Average", ...connectionsFrequencyReturningUsers.averages].join(",")}
            ${["Store locator reaching rate", ...storeLocatorReachingRate.scores].join(",")}
            ${["Store locator reaching rate Industry Average", ...storeLocatorReachingRate.averages].join(",")}
            ${["Average hesitation time", ...uniqueUsersGrowthRate.scores].join(",")}
            ${["Average hesitation time Industry Average", ...uniqueUsersGrowthRate.averages].join(",")}
        `
        // #endregion

        // #region Empowered data
        const numberPdpLandingPdp = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "product_page_views_landing_pdp");
        const numberPdpNotLandingPdp = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "product_page_views_not_landing_pdp");
        const bounceRatePdp = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "bounce_rate_pdp");
        const bounceRateCategory = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "bounce_rate_cat");
        const reachProductFromCategory = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "reach_product_from_cat");
        const reachProductFromSearch = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "reach_product_from_search");
        const reachCheckoutFromProduct = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "reach_checkout_from_prod");
        const exitRateCategoryNonBounce = generateData(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "exit_rate_cat_nb");

        let empoweredData = `
            ${["", ...dhiScore.dates].join(",")}
            ${["Empowered Score", ...empoweredScore.scores].join(",")}
            ${["Empowered Industry Average", ...empoweredScore.averages].join(",")}
            ${["Number pdp landing pdp", ...numberPdpLandingPdp.scores].join(",")}
            ${["Number pdp landing pdp Industry Average", ...numberPdpLandingPdp.averages].join(",")}
            ${["Number pdp not landing pdp", ...numberPdpNotLandingPdp.scores].join(",")}
            ${["Number pdp not landing pdp Industry Average", ...numberPdpNotLandingPdp.averages].join(",")}
            ${["Bounce rate pdp", ...bounceRatePdp.scores].join(",")}
            ${["Bounce rate pdp Industry Average", ...bounceRatePdp.averages].join(",")}
            ${["Bounce rate category", ...bounceRateCategory.scores].join(",")}
            ${["Bounce rate category Industry Average", ...bounceRateCategory.averages].join(",")}
            ${["Reach product from category", ...reachProductFromCategory.scores].join(",")}
            ${["Reach product from category Industry Average", ...reachProductFromCategory.averages].join(",")}
            ${["Reach product from search", ...reachProductFromSearch.scores].join(",")}
            ${["Reach product from search Industry Average", ...reachProductFromSearch.averages].join(",")}
            ${["Reach checkout from product", ...reachCheckoutFromProduct.scores].join(",")}
            ${["Reach checkout from product Industry Average", ...reachCheckoutFromProduct.averages].join(",")}
            ${["Exit rate category non bounce", ...exitRateCategoryNonBounce.scores].join(",")}
            ${["Exit rate category non bounce Industry Average", ...exitRateCategoryNonBounce.averages].join(",")}
        `
        // #endregion

        const tabs = [
            { name: "overview", content: overviewData },
            { name: "flawless", content: flawlessData },
            { name: "engaged", content: engagedData },
            { name: "intuitive", content: intuitiveData },
            { name: "sticky", content: stickyData },
            { name: "empowered", content: empoweredData },
        ];

        const dateSuffix = new Date().toISOString().slice(0, 10).replace(/-/g, "");

        try {
            const xlsxBlob = await createXlsx(tabs);
            await zipFiles([{ name: "dhi_metrics_export.xlsx", blob: xlsxBlob }], `dhi_metrics_export_${dateSuffix}.zip`);
        } catch (error) {
            console.error("Error during the zipping process:", error);
        }
    }


    async function createXlsx(tabs) {
        const workbook = XLSX.utils.book_new();

        tabs.forEach(tab => {
            let data = csvToArray(tab.content);
            const cleanedData = removeEmptyRows(data);
            const worksheet = XLSX.utils.aoa_to_sheet(cleanedData);
            XLSX.utils.book_append_sheet(workbook, worksheet, tab.name);
        });

        const xlsxBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        return new Blob([xlsxBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    }

    function csvToArray(csv) {
        const rows = csv.split('\n').map(row => row.trim()).filter(row => row.length > 0);
        return rows.map(row => row.split(','));
    }

    function removeEmptyRows(data) {
        while (data.length && data[0].every(cell => !cell.trim())) {
            data.shift();
        }
        while (data.length && data[data.length - 1].every(cell => !cell.trim())) {
            data.pop();
        }
        return data;
    }

    async function zipFiles(files, zipFileName) {
        const zip = new JSZip();

        files.forEach(file => {
            zip.file(file.name, file.blob);
        });

        const zipBlob = await zip.generateAsync({ type: "blob" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(zipBlob);
        link.download = zipFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        console.log(`ZIP created and download triggered: ${zipFileName}`);
    }
    // #endregion

    // #region Introduction code
    function generateIntroductionGraphs(dailyScore, industryAverage, startDate, endDate, industry, projectId, deviceType) {
        let filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        let filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, "All", 0, deviceType);

        const overviewData = generateOverviewData(filteredDailyScore, filteredIndustryAverage);

        const daily_flawless_score = overviewData.flawlessScoreData[0][1];
        const daily_engaged_score = overviewData.engagedScoreData[0][1];
        const daily_intuitive_score = overviewData.intuitiveScoreData[0][1];
        const daily_sticky_score = overviewData.stickyScoreData[0][1];
        const daily_empowered_score = overviewData.empoweredScoreData[0][1];

        $(introductionFlawlessScoreSelector).text(daily_flawless_score);
        $(introductionEngagedScoreSelector).text(daily_engaged_score);
        $(introductionStickyScoreSelector).text(daily_sticky_score);
        $(introductionIntuitiveScoreSelector).text(daily_intuitive_score);
        $(introductionEmpoweredScoreSelector).text(daily_empowered_score);

        const dailyMeans = calculateGroupedMeans(dailyScore, 'weekly');

        const x = getSinglePropertyByName(dailyMeans, "group");
        const flawlessMeans = getSinglePropertyByName(dailyMeans, "flawless_score");
        const engagedMeans = getSinglePropertyByName(dailyMeans, "engaged_score");
        const stickyMeans = getSinglePropertyByName(dailyMeans, "sticky_score");
        const intuitiveMeans = getSinglePropertyByName(dailyMeans, "intuitive_score");
        const empoweredMeans = getSinglePropertyByName(dailyMeans, "empowered_score");

        var simpleLineChart = c3.generate({
            bindto: pillarScoresTimeSeriesChartSelector,
            data: {
                x: 'x',
                columns: [
                    ['x', ...x],
                    ["Flawless Score", ...flawlessMeans],
                    ["Engaged Score", ...engagedMeans],
                    ["Sticky Score", ...stickyMeans],
                    ["Intuitive Score", ...intuitiveMeans],
                    ["Empowered Score", ...empoweredMeans]
                ]
            },
            axis: {
                x: {
                    type: 'category',
                    tick: {
                        rotate: -65,
                        multiline: false,
                        culling: {
                            max: 30
                        }
                    }
                }
            },
            color: {
                pattern: ['#f8b217', '#f7419e', '#68c3d2', '#4887ee', '#e22a08']
            },
            grid: {
                y: {
                    show: true
                }
            },
            legend: {
                show: false,
                position: 'right',
                item: {
                    onclick: function (id) {
                        toggleTimeSeriesData(id);
                    }
                }
            },
            point: {
                show: false
            },
            size: {
                width: $(window).width() * .90
            },
            zoom: {
                enabled: false
            }
        });

        function simpleLineChart(id) {
            timeSeriesChart.toggle(id);
        }
    }

    function introductionInit() {
        const filterValues = getFilterValues();
        const industry = filterValues.industry;
        const deviceType = parseInt(filterValues.deviceType);
        const projectId = parseInt(filterValues.projectId)

        const startDate = new Date(filterValues.startDate);
        const endDate = new Date(filterValues.endDate);

        $('#loading').fadeIn(500);
        setTimeout(function () {
            document.getElementById('loading').style.display = 'none';
        }, 3000);

        generateIntroductionGraphs(dailyScore, industryAverage, startDate, endDate, industry, projectId, deviceType);
    }
    // #endregion

    // #region Overview code
    function generateOverviewData(dailyScore, industryAverage, industry) {
        const filteredIndustryAverage = filterByPropertyValue(industryAverage, "industries", industry);

        const daily_dhi_score = getPillarAverage(dailyScore, "dhi_score");
        const daily_flawless_score = getPillarAverage(dailyScore, "flawless_score");
        const daily_engaged_score = getPillarAverage(dailyScore, "engaged_score");
        const daily_intuitive_score = getPillarAverage(dailyScore, "intuitive_score");
        const daily_sticky_score = getPillarAverage(dailyScore, "sticky_score");
        const daily_empowered_score = getPillarAverage(dailyScore, "empowered_score");

        const average_dhi_score = getPillarAverage(filteredIndustryAverage, "dhi_score_avg");
        const average_flawless_score = getPillarAverage(filteredIndustryAverage, "flawless_score_avg");
        const average_engaged_score = getPillarAverage(filteredIndustryAverage, "engaged_score_avg");
        const average_intuitive_score = getPillarAverage(filteredIndustryAverage, "intuitive_score_avg");
        const average_sticky_score = getPillarAverage(filteredIndustryAverage, "sticky_score_avg");
        const average_empowered_score = getPillarAverage(filteredIndustryAverage, "empowered_score_avg");

        return {
            "dhiScoreData": [
                ["DHI Score", daily_dhi_score],
                ["DHI Industry Average", average_dhi_score]
            ],
            "flawlessScoreData": [
                ["Flawless Score", daily_flawless_score],
                ["Flawless Industry Average", average_flawless_score]
            ],
            "engagedScoreData": [
                ["Engaged Score", daily_engaged_score],
                ["Engaged Industry Average", average_engaged_score]
            ],
            "intuitiveScoreData": [
                ["Flawless Score", daily_intuitive_score],
                ["Flawless Industry Average", average_intuitive_score]
            ],
            "stickyScoreData": [
                ["Flawless Score", daily_sticky_score],
                ["Flawless Industry Average", average_sticky_score]
            ],
            "empoweredScoreData": [
                ["Flawless Score", daily_empowered_score],
                ["Flawless Industry Average", average_empowered_score]
            ]
        }
    }

    function generateOverviewGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType) {
        const filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        const filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, industry, 0, 0);

        const overviewData = generateOverviewData(filteredDailyScore, filteredIndustryAverage, industry);

        const daily_dhi_score = overviewData.dhiScoreData[0][1];
        const daily_flawless_score = overviewData.flawlessScoreData[0][1];
        const daily_engaged_score = overviewData.engagedScoreData[0][1];
        const daily_intuitive_score = overviewData.intuitiveScoreData[0][1];
        const daily_sticky_score = overviewData.stickyScoreData[0][1];
        const daily_empowered_score = overviewData.empoweredScoreData[0][1];
        const average_dhi_score = overviewData.dhiScoreData[1][1];
        const average_flawless_score = overviewData.flawlessScoreData[1][1];
        const average_engaged_score = overviewData.engagedScoreData[1][1];
        const average_intuitive_score = overviewData.intuitiveScoreData[1][1];
        const average_sticky_score = overviewData.stickyScoreData[1][1];
        const average_empowered_score = overviewData.empoweredScoreData[1][1];

        $(overviewScoreProgressSelector).val(daily_dhi_score);
        $(overviewIndustryProgressSelector).val(average_dhi_score);
        $(overviewScoreProgressTextSelector).text(daily_dhi_score);
        $(overviewIndustryProgressTextSelector).text(average_dhi_score);

        $(overviewScoreSelector).text(daily_dhi_score);
        $(overviewFlawlessScoreSelector).text(daily_flawless_score);
        $(overviewEngagedScoreSelector).text(daily_engaged_score);
        $(overviewIntuitiveScoreSelector).text(daily_intuitive_score);
        $(overviewStickyScoreSelector).text(daily_sticky_score);
        $(overviewEmpoweredScoreSelector).text(daily_empowered_score);

        generateScoreDhiScoreText(overviewMetricTextSelector, daily_dhi_score - average_dhi_score);
        generateScoreDhiScoreText(overviewFlawlessMetricTextSelector, daily_flawless_score - average_flawless_score);
        generateScoreDhiScoreText(overviewEngangedMetricTextSelector, daily_engaged_score - average_engaged_score);
        generateScoreDhiScoreText(overviewIntuitiveMetricTextSelector, daily_intuitive_score - average_intuitive_score);
        generateScoreDhiScoreText(overviewStickyMetricTextSelector, daily_sticky_score - average_sticky_score);
        generateScoreDhiScoreText(overviewEmpoweredMetricTextSelector, daily_empowered_score - average_empowered_score);

        $(overviewFlawlessAverageSelector).text(average_flawless_score);
        $(overviewEngagedAverageSelector).text(average_engaged_score);
        $(overviewIntuitiveAverageSelector).text(average_intuitive_score);
        $(overviewStickyAverageSelector).text(average_sticky_score);
        $(overviewEmpoweredAverageSelector).text(average_empowered_score);

        const score = [
            { axis: 'Flawless', value: daily_flawless_score },
            { axis: 'Engaged', value: daily_engaged_score },
            { axis: 'Intuitive', value: daily_intuitive_score },
            { axis: 'Sticky', value: daily_sticky_score },
            { axis: 'Empowered', value: daily_empowered_score }
        ];

        const average = [
            { axis: 'Flawless', value: average_flawless_score },
            { axis: 'Engaged', value: average_engaged_score },
            { axis: 'Intuitive', value: average_intuitive_score },
            { axis: 'Sticky', value: average_sticky_score },
            { axis: 'Empowered', value: average_empowered_score }
        ];

        generateRadarChart(overviewRadarChartSelector, [score, average]);
        setupScoreTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "dhi_score", overviewScoreTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "flawless_score", overviewFlawlessTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "engaged_score", overviewEngagedTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "intuitive_score", overviewIntuitiveTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "sticky_score", overviewStickyTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "empowered_score", overviewEmpoweredTimeSeriesChartSelector);
    }
    // #endregion

    // #region Flawless code
    function generateFlawlessGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType) {
        const filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        const filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, industry, 0, 0);
        const filteredScoreProject = filterScores(scoreProject, startDate, endDate, industry, projectId, deviceType);
        const filteredScoreProjectAverage = filterScores(scoreProjectAverage, startDate, endDate, industry, 0, 0);

        const overviewData = generateOverviewData(filteredDailyScore, filteredIndustryAverage, industry);

        const daily_flawless_score = overviewData.flawlessScoreData[0][1];
        const average_flawless_score = overviewData.flawlessScoreData[1][1];

        $(flawlessScoreProgressSelector).val(daily_flawless_score);
        $(flawlessIndustryProgressSelector).val(average_flawless_score);
        $(flawlessScoreProgressTextSelector).text(daily_flawless_score);
        $(flawlessIndustryProgressTextSelector).text(average_flawless_score);
        $(flawlessScoreSelector).text(daily_flawless_score);

        generateScoreDhiScoreText(flawlessMetricTextSelector, daily_flawless_score - average_flawless_score);

        const flawless_ttfb = getPillarAverage(filteredScoreProject, "flawless_ttfb");
        const flawless_incremental_tti = getPillarAverage(filteredScoreProject, "flawless_incremental_tti");
        const flawless_incremental_fully_loaded_time = getPillarAverage(filteredScoreProject, "flawless_incremental_fully_loaded_time");

        const average_flawless_ttfb = getPillarAverage(filteredScoreProjectAverage, "flawless_ttfb_avg");
        const average_flawless_incremental_tti = getPillarAverage(filteredScoreProjectAverage, "flawless_incremental_tti_avg");
        const average_flawless_incremental_fully_loaded_time = getPillarAverage(filteredScoreProjectAverage, "flawless_incremental_fully_loaded_time_avg");

        $(flawlessTtfbScoreSelector).text(formatDecimal(flawless_ttfb));
        $(flawlessTtfbAverageSelector).text(formatDecimal(average_flawless_ttfb));
        generateTimeDhiScoreText(flawlessTtfbMetricTextSelector, flawless_ttfb - average_flawless_ttfb);
        $(flawlessTtiScoreSelector).text(formatDecimal(flawless_incremental_tti));
        $(flawlessTtiAverageSelector).text(formatDecimal(average_flawless_incremental_tti));
        generateTimeDhiScoreText(flawlessTtiMetricTextSelector, flawless_incremental_tti - average_flawless_incremental_tti);
        $(flawlessFltScoreSelector).text(formatDecimal(flawless_incremental_fully_loaded_time));
        $(flawlessFltAverageSelector).text(formatDecimal(average_flawless_incremental_fully_loaded_time));
        generateTimeDhiScoreText(flawlessFltMetricTextSelector, flawless_incremental_fully_loaded_time - average_flawless_incremental_fully_loaded_time);

        setupScoreTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "flawless_score", flawlessTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "flawless_ttfb", flawlessTtfbTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "flawless_incremental_tti", flawlessTtiTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "flawless_incremental_fully_loaded_time", flawlessFltTimeSeriesChartSelector);
    }
    // #endregion

    // #region Engaged code
    function generateEngagedGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType) {
        const filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        const filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, industry, 0, 0);
        const filteredScoreProject = filterScores(scoreProject, startDate, endDate, industry, projectId, deviceType);
        const filteredScoreProjectAverage = filterScores(scoreProjectAverage, startDate, endDate, industry, 0, 0);

        const overviewData = generateOverviewData(filteredDailyScore, filteredIndustryAverage, industry);

        const daily_engaged_score = overviewData.engagedScoreData[0][1];
        const average_engaged_score = overviewData.engagedScoreData[1][1];

        $(engagedScoreProgressSelector).val(daily_engaged_score);
        $(engagedIndustryProgressSelector).val(average_engaged_score);
        $(engagedScoreProgressTextSelector).text(daily_engaged_score);
        $(engagedIndustryProgressTextSelector).text(average_engaged_score);
        $(engagedScoreSelector).text(daily_engaged_score);

        generateScoreDhiScoreText(engagedMetricTextSelector, daily_engaged_score - average_engaged_score);

        const engaged_score_content_reaching_rate = getPillarAverage(filteredScoreProject, "engaged_score_content_reaching_rate");
        const engaged_score_non_buyers_duration_time = getPillarAverage(filteredScoreProject, "engaged_score_non_buyers_duration_time");
        const engaged_score_bounce_rate_content_pages = getPillarAverage(filteredScoreProject, "engaged_score_bounce_rate_content_pages");
        const engaged_bounce_rate_hp = getPillarAverage(filteredScoreProject, "engaged_bounce_rate_hp");
        const engaged_interaction_per_views = getPillarAverage(filteredScoreProject, "engaged_interaction_per_views");
        const engaged_score_scroll_quality = getPillarAverage(filteredScoreProject, "engaged_score_scroll_quality");

        const average_engaged_score_content_reaching_rate = getPillarAverage(filteredScoreProjectAverage, "engaged_score_content_reaching_rate_avg");
        const average_engaged_score_non_buyers_duration_time = getPillarAverage(filteredScoreProjectAverage, "engaged_score_non_buyers_duration_time_avg");
        const average_engaged_score_bounce_rate_content_pages = getPillarAverage(filteredScoreProjectAverage, "engaged_score_bounce_rate_content_pages_avg");
        const average_engaged_bounce_rate_hp = getPillarAverage(filteredScoreProjectAverage, "engaged_bounce_rate_hp_avg");
        const average_engaged_interaction_per_views = getPillarAverage(filteredScoreProjectAverage, "engaged_interaction_per_views_avg");
        const average_engaged_score_scroll_quality = getPillarAverage(filteredScoreProjectAverage, "engaged_score_scroll_quality_avg");

        $(engagedContentReachingRateScoreSelector).text(formatDecimal(engaged_score_content_reaching_rate));
        $(engagedContentReachingRateAverageSelector).text(formatDecimal(average_engaged_score_content_reaching_rate));
        generateScoreDhiScoreText(engagedContentReachingRateMetricSelector, engaged_score_content_reaching_rate - average_engaged_score_content_reaching_rate);
        $(engagedNonBuyersDurationTimeScoreSelector).text(formatDecimal(engaged_score_non_buyers_duration_time));
        $(engagedNonBuyersDurationTimeAverageSelector).text(formatDecimal(average_engaged_score_non_buyers_duration_time));
        generateTimeDhiScoreText(engagedNonBuyersDurationTimeMetricTextSelector, engaged_score_non_buyers_duration_time - average_engaged_score_non_buyers_duration_time);
        $(engagedBounceRateContentPagesScoreSelector).text(formatDecimal(engaged_score_bounce_rate_content_pages));
        $(engagedBounceRateContentPagesAverageSelector).text(formatDecimal(average_engaged_score_bounce_rate_content_pages));
        generateScoreDhiScoreText(engagedBounceRateContentPagesMetricTextSelector, engaged_score_bounce_rate_content_pages - average_engaged_score_bounce_rate_content_pages, true);
        $(engagedBounceRateHpScoreSelector).text(formatDecimal(engaged_bounce_rate_hp));
        $(engagedBounceRateHpAverageSelector).text(formatDecimal(average_engaged_bounce_rate_hp));
        generateScoreDhiScoreText(engagedBounceRateHpMetricSelector, engaged_bounce_rate_hp - average_engaged_bounce_rate_hp, true);
        $(engagedInteractionPerViewsScoreSelector).text(formatDecimal(engaged_interaction_per_views));
        $(engagedInteractionPerViewsAverageSelector).text(formatDecimal(average_engaged_interaction_per_views));
        generateScoreDhiScoreText(engagedInteractionPerViewsMetricSelector, engaged_interaction_per_views - average_engaged_interaction_per_views);
        $(engagedScoreScrollQualityScoreSelector).text(formatDecimal(engaged_score_scroll_quality));
        $(engagedScoreScrollQualityAverageSelector).text(formatDecimal(average_engaged_score_scroll_quality));
        generateScoreDhiScoreText(engagedScoreScrollQualityMetricSelector, engaged_score_scroll_quality - average_engaged_score_scroll_quality);

        setupScoreTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "engaged_score", engagedTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_score_content_reaching_rate", engagedContentReachingRateTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_score_non_buyers_duration_time", engagedNonBuyersDurationTimeTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_score_bounce_rate_content_pages", engagedBounceRateContentPagesTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_bounce_rate_hp", engagedBounceRateHpTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_interaction_per_views", engagedInteractionPerViewsTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "engaged_score_scroll_quality", engagedScoreScrollQualityTimeSeriesChartSelector);
    }
    // #endregion

    // #region Intuitive code
    function generateIntuitiveGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType) {
        const filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        const filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, industry, 0, 0);
        const filteredScoreProject = filterScores(scoreProject, startDate, endDate, industry, projectId, deviceType);
        const filteredScoreProjectAverage = filterScores(scoreProjectAverage, startDate, endDate, industry, 0, 0);

        const overviewData = generateOverviewData(filteredDailyScore, filteredIndustryAverage, industry);

        const daily_intuitive_score = overviewData.intuitiveScoreData[0][1];
        const average_intuitive_score = overviewData.intuitiveScoreData[1][1];

        $(intuitiveScoreProgressSelector).val(daily_intuitive_score);
        $(intuitiveIndustryProgressSelector).val(average_intuitive_score);
        $(intuitiveScoreProgressTextSelector).text(daily_intuitive_score);
        $(intuitiveIndustryProgressTextSelector).text(average_intuitive_score);
        $(intuitiveScoreSelector).text(daily_intuitive_score);

        generateScoreDhiScoreText(intuitiveMetricTextSelector, daily_intuitive_score - average_intuitive_score);

        const intuitive_transition_score = formatDecimal(getPillarAverage(filteredScoreProject, "intuitive_transition_score"));
        const time_spent_on_checkout_or_cart = formatDecimal(getPillarAverage(filteredScoreProject, "time_spent_on_checkout_or_cart"));
        const misleading_clicks = formatDecimal(getPillarAverage(filteredScoreProject, "misleading_clicks"));
        const intuitive_rate_click_hp_non_clickable_content = formatDecimal(getPillarAverage(filteredScoreProject, "intuitive_rate_click_hp_non_clickable_content"));
        const intuitive_avg_hesitation_time = formatDecimal(getPillarAverage(filteredScoreProject, "intuitive_avg_hesitation_time"));

        const average_intuitive_transition_score = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "intuitive_transition_score_avg"));
        const average_time_spent_on_checkout_or_cart = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "time_spent_on_checkout_or_cart_avg"));
        const average_misleading_clicks = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "misleading_clicks_avg"));
        const average_intuitive_rate_click_hp_non_clickable_content = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "intuitive_rate_click_hp_non_clickable_content_avg"));
        const average_intuitive_avg_hesitation_time = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "intuitive_avg_hesitation_time_avg"));

        $(intuitiveTransitionScoreScoreSelector).text(formatDecimal(intuitive_transition_score));
        $(intuitiveTransitionScoreAverageSelector).text(formatDecimal(average_intuitive_transition_score));
        generateScoreDhiScoreText(intuitiveTransitionScoreMetricTextSelector, intuitive_transition_score - average_intuitive_transition_score);
        $(intuitiveTimeSpentOnCheckoutOrCartScoreSelector).text(formatDecimal(time_spent_on_checkout_or_cart));
        $(intuitiveTimeSpentOnCheckoutOrCartAverageSelector).text(formatDecimal(average_time_spent_on_checkout_or_cart));
        generateTimeDhiScoreText(intuitiveTimeSpentOnCheckoutOrCartMetricTextSelector, time_spent_on_checkout_or_cart - average_time_spent_on_checkout_or_cart);
        $(intuitiveMisleadingClicksScoreSelector).text(formatDecimal(misleading_clicks));
        $(intuitiveMisleadingClicksAverageSelector).text(formatDecimal(average_misleading_clicks));
        generateScoreDhiScoreText(intuitiveMisleadingClicksMetricTextSelector, misleading_clicks - average_misleading_clicks, true);
        $(intuitiveClickRateOnNonClickableContentOnTheHomepageScoreSelector).text(formatDecimal(intuitive_rate_click_hp_non_clickable_content));
        $(intuitiveClickRateOnNonClickableContentOnTheHomepageAverageSelector).text(formatDecimal(average_intuitive_rate_click_hp_non_clickable_content));
        generateScoreDhiScoreText(intuitiveClickRateOnNonClickableContentOnTheHomepageMetricTextSelector, intuitive_rate_click_hp_non_clickable_content - average_intuitive_rate_click_hp_non_clickable_content, true);
        $(intuitiveAverageHesitationTimeScoreSelector).text(formatDecimal(intuitive_avg_hesitation_time));
        $(intuitiveAverageHesitationTimeAverageSelector).text(formatDecimal(average_intuitive_avg_hesitation_time));
        generateTimeDhiScoreText(intuitiveAverageHesitationTimeMetricTextSelector, intuitive_avg_hesitation_time - average_intuitive_avg_hesitation_time);

        setupScoreTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "intuitive_score", intuitiveTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "intuitive_transition_score", intuitiveTransitionScoreTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "time_spent_on_checkout_or_cart", intuitiveTimeSpentOnCheckoutOrCartTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "misleading_clicks", intuitiveMisleadingClicksTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "intuitive_rate_click_hp_non_clickable_content", intuitiveClickRateOnNonClickableContentOnTheHomepageTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "intuitive_avg_hesitation_time", intuitiveAverageHesitationTimeTimeSeriesChartSelector);
    }
    // #endregion

    // #region Sticky code
    function generateStickyGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType) {
        const filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        const filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, industry, 0, 0);
        const filteredScoreProject = filterScores(scoreProject, startDate, endDate, industry, projectId, deviceType);
        const filteredScoreProjectAverage = filterScores(scoreProjectAverage, startDate, endDate, industry, 0, 0);

        const overviewData = generateOverviewData(filteredDailyScore, filteredIndustryAverage, industry);

        const daily_sticky_score = overviewData.stickyScoreData[0][1];
        const average_sticky_score = overviewData.stickyScoreData[1][1];

        $(stickyScoreProgressSelector).val(daily_sticky_score);
        $(stickyIndustryProgressSelector).val(average_sticky_score);
        $(stickyScoreProgressTextSelector).text(daily_sticky_score);
        $(stickyIndustryProgressTextSelector).text(average_sticky_score);
        $(stickyScoreSelector).text(daily_sticky_score);

        generateScoreDhiScoreText(stickyMetricTextSelector, daily_sticky_score - average_sticky_score);

        const sticky_returning_rate_day = formatDecimal(getPillarAverage(filteredScoreProject, "sticky_returning_rate_day"));
        const sticky_returning_rate_week = formatDecimal(getPillarAverage(filteredScoreProject, "sticky_returning_rate_week"));
        const sticky_connections_frequency_returning_users = formatDecimal(getPillarAverage(filteredScoreProject, "sticky_connections_frequency_returning_users"));
        const sticky_store_locator_reaching_rate = formatDecimal(getPillarAverage(filteredScoreProject, "sticky_store_locator_reaching_rate"));
        const sticky_unique_users_growth_rate = formatDecimal(getPillarAverage(filteredScoreProject, "sticky_unique_users_growth_rate"));

        const average_sticky_returning_rate_day = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "sticky_returning_rate_day_avg"));
        const average_sticky_returning_rate_week = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "sticky_returning_rate_week_avg"));
        const average_sticky_connections_frequency_returning_users = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "sticky_connections_frequency_returning_users_avg"));
        const average_sticky_store_locator_reaching_rate = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "sticky_store_locator_reaching_rate_avg"));
        const average_sticky_unique_users_growth_rate = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "sticky_unique_users_growth_rate_avg"));

        $(stickyReturningRateDayScoreSelector).text(formatDecimal(sticky_returning_rate_day));
        $(stickyReturningRateDayAverageSelector).text(formatDecimal(average_sticky_returning_rate_day));

        generateScoreDhiScoreText(stickyReturningRateDayMetricTextSelector, sticky_returning_rate_day - average_sticky_returning_rate_day);
        $(stickyReturningRateWeekScoreSelector).text(formatDecimal(sticky_returning_rate_week));
        $(stickyReturningRateWeekAverageSelector).text(formatDecimal(average_sticky_returning_rate_week));
        generateScoreDhiScoreText(stickyReturningRateWeekMetricTextSelector, sticky_returning_rate_week - average_sticky_returning_rate_week);
        $(stickyConnectionsFrequencyReturningUsersScoreSelector).text(formatDecimal(sticky_connections_frequency_returning_users));
        $(stickyConnectionsFrequencyReturningUsersAverageSelector).text(formatDecimal(average_sticky_connections_frequency_returning_users));
        generateScoreDhiScoreText(stickyConnectionsFrequencyReturningUsersMetricTextSelector, sticky_connections_frequency_returning_users - average_sticky_connections_frequency_returning_users);
        $(stickyStoreLocatorReachingRateScoreSelector).text(formatDecimal(sticky_store_locator_reaching_rate));
        $(stickyStoreLocatorReachingRateAverageSelector).text(formatDecimal(average_sticky_store_locator_reaching_rate));
        generateScoreDhiScoreText(stickyStoreLocatorReachingRateMetricTextSelector, sticky_store_locator_reaching_rate - average_sticky_store_locator_reaching_rate);
        $(stickyUniqueUsersGrowthRateScoreSelector).text(formatDecimal(sticky_unique_users_growth_rate));
        $(stickyUniqueUsersGrowthRateAverageSelector).text(formatDecimal(average_sticky_unique_users_growth_rate));
        generateScoreDhiScoreText(stickyUniqueUsersGrowthRateMetricTextSelector, sticky_unique_users_growth_rate - average_sticky_unique_users_growth_rate);

        setupScoreTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "sticky_score", stickyTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_returning_rate_day", stickyReturningRateDayTimeSeriesChartSelector, sizeFactor = .65);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_returning_rate_week", stickyReturningRateWeekTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_connections_frequency_returning_users", stickyConnectionsFrequencyReturningUsersTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_store_locator_reaching_rate", stickyStoreLocatorReachingRateTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "sticky_unique_users_growth_rate", stickyUniqueUsersGrowthRateTimeSeriesChartSelector);
    }
    // #endregion

    // #region Empowered code
    function generateEmpoweredGraphs(startDate, endDate, timeIncrement, industry, projectId, deviceType) {
        const filteredDailyScore = filterScores(dailyScore, startDate, endDate, industry, projectId, deviceType);
        const filteredIndustryAverage = filterScores(industryAverage, startDate, endDate, industry, 0, 0);
        const filteredScoreProject = filterScores(scoreProject, startDate, endDate, industry, projectId, deviceType);
        const filteredScoreProjectAverage = filterScores(scoreProjectAverage, startDate, endDate, industry, 0, 0);

        const overviewData = generateOverviewData(filteredDailyScore, filteredIndustryAverage, industry);

        const daily_empowered_score = overviewData.empoweredScoreData[0][1];
        const average_empowered_score = overviewData.empoweredScoreData[1][1];

        $(empoweredScoreProgressSelector).val(daily_empowered_score);
        $(empoweredIndustryProgressSelector).val(average_empowered_score);
        $(empoweredScoreProgressTextSelector).text(daily_empowered_score);
        $(empoweredIndustryProgressTextSelector).text(average_empowered_score);
        $(empoweredScoreSelector).text(daily_empowered_score);

        generateScoreDhiScoreText(empoweredMetricTextSelector, daily_empowered_score - average_empowered_score);

        const product_page_views_landing_pdp = formatDecimal(getPillarAverage(filteredScoreProject, "product_page_views_landing_pdp"));
        const product_page_views_not_landing_pdp = formatDecimal(getPillarAverage(filteredScoreProject, "product_page_views_not_landing_pdp"));
        const bounce_rate_pdp = formatDecimal(getPillarAverage(filteredScoreProject, "bounce_rate_pdp"));
        const bounce_rate_cat = formatDecimal(getPillarAverage(filteredScoreProject, "bounce_rate_cat"));
        const reach_product_from_cat = formatDecimal(getPillarAverage(filteredScoreProject, "reach_product_from_cat"));
        const reach_product_from_search = formatDecimal(getPillarAverage(filteredScoreProject, "reach_product_from_search"));
        const reach_checkout_from_prod = formatDecimal(getPillarAverage(filteredScoreProject, "reach_checkout_from_prod"));
        const exit_rate_cat_nb = formatDecimal(getPillarAverage(filteredScoreProject, "exit_rate_cat_nb"));

        const average_product_page_views_landing_pdp = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "product_page_views_landing_pdp_avg"));
        const average_product_page_views_not_landing_pdp = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "product_page_views_not_landing_pdp_avg"));
        const average_bounce_rate_pdp = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "bounce_rate_pdp_avg"));
        const average_bounce_rate_cat = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "bounce_rate_cat_avg"));
        const average_reach_product_from_cat = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "reach_product_from_cat_avg"));
        const average_reach_product_from_search = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "reach_product_from_search_avg"));
        const average_reach_checkout_from_prod = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "reach_checkout_from_prod_avg"));
        const average_exit_rate_cat_nb = formatDecimal(getPillarAverage(filteredScoreProjectAverage, "exit_rate_cat_nb_avg"));

        $(empoweredProductPageViewsLandingPdpScoreSelector).text(formatDecimal(product_page_views_landing_pdp));
        $(empoweredProductPageViewsLandingPdpAverageSelector).text(formatDecimal(average_product_page_views_landing_pdp));
        generateScoreDhiScoreText(empoweredProductPageViewsLandingPdpMetricTextSelector, product_page_views_landing_pdp - average_product_page_views_landing_pdp);
        $(empoweredProductPageViewsNotLandingPdpScoreSelector).text(formatDecimal(product_page_views_not_landing_pdp));
        $(empoweredProductPageViewsNotLandingPdpAverageSelector).text(formatDecimal(average_product_page_views_not_landing_pdp));
        generateScoreDhiScoreText(empoweredProductPageViewsNotLandingPdpMetricTextSelector, product_page_views_not_landing_pdp - average_product_page_views_not_landing_pdp);
        $(empoweredBounceRatePdpScoreSelector).text(formatDecimal(bounce_rate_pdp));
        $(empoweredBounceRatePdpAverageSelector).text(formatDecimal(average_bounce_rate_pdp));
        generateScoreDhiScoreText(empoweredBounceRatePdpMetricTextSelector, bounce_rate_pdp - average_bounce_rate_pdp, true);
        $(empoweredBounceRateCatScoreSelector).text(formatDecimal(bounce_rate_cat));
        $(empoweredBounceRateCatAverageSelector).text(formatDecimal(average_bounce_rate_cat));
        generateScoreDhiScoreText(empoweredBounceRateCatMetricTextSelector, bounce_rate_cat - average_bounce_rate_cat, true);
        $(empoweredReachProductFromCatScoreSelector).text(formatDecimal(reach_product_from_cat));
        $(empoweredReachProductFromCatAverageSelector).text(formatDecimal(average_reach_product_from_cat));
        generateScoreDhiScoreText(empoweredReachProductFromCatMetricTextSelector, reach_product_from_cat - average_reach_product_from_cat);
        $(empoweredReachProductFromSearchScoreSelector).text(formatDecimal(reach_product_from_search));
        $(empoweredReachProductFromSearchAverageSelector).text(formatDecimal(average_reach_product_from_search));
        generateScoreDhiScoreText(empoweredReachProductFromSearchMetricTextSelector, reach_product_from_search - average_reach_product_from_search);
        $(empoweredReachCheckoutFromProdScoreSelector).text(formatDecimal(reach_checkout_from_prod));
        $(empoweredReachCheckoutFromProdAverageSelector).text(formatDecimal(average_reach_checkout_from_prod));
        generateScoreDhiScoreText(empoweredReachCheckoutFromProdMetricTextSelector, reach_checkout_from_prod - average_reach_checkout_from_prod);
        $(empoweredExitRateCatNbScoreSelector).text(formatDecimal(exit_rate_cat_nb));
        $(empoweredExitRateCatNbAverageSelector).text(formatDecimal(average_exit_rate_cat_nb));
        generateScoreDhiScoreText(empoweredExitRateCatNbMetricTextSelector, exit_rate_cat_nb - average_exit_rate_cat_nb, true);

        setupScoreTimeSeriesChart(filteredDailyScore, filteredIndustryAverage, timeIncrement, "empowered_score", empoweredTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "product_page_views_landing_pdp", empoweredProductPageViewsLandingPdpTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "product_page_views_not_landing_pdp", empoweredProductPageViewsNotLandingPdpTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "bounce_rate_pdp", empoweredBounceRatePdpTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "bounce_rate_cat", empoweredBounceRateCatTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "reach_product_from_cat", empoweredReachProductFromCatTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "reach_product_from_search", empoweredReachProductFromSearchTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "reach_checkout_from_prod", empoweredReachCheckoutFromProdTimeSeriesChartSelector);
        setupScoreProjectTimeSeriesChart(filteredScoreProject, filteredScoreProjectAverage, timeIncrement, "exit_rate_cat_nb", empoweredExitRateCatNbTimeSeriesChartSelector);
    }
    // #endregion
})(jQuery, fi.dhi);