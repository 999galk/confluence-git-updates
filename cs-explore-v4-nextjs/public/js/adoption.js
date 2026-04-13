var fi = fi || {};
fi.adoption = fi.adoption || {};

(function ($, adoption) {
    let adoptionRecordsString = "";
    let adoptionRecords = {};
    let filters = {};
    let missingEmail = true;

    const DataRangeType = Object.freeze({
        ANALYSIS: "analysis",
        COMPARISON: "comparison"
    });

    const GroupingType = Object.freeze({
        UNIQUE_USERS: "unique_users",
        CONNECTIONS: "connections"
    });

    // #region Selector strings
    const filtersModalSelector = "#filtersModal";
    const applyFiltersSelector = "#applyFilters";
    const applyFiltersModalSelector = "#applyFiltersModal";
    const groupByControlFilterSelector = "#groupByControlFilter";
    const timeIncrementFilterSelector = "#timeIncrementFilter";
    const labelSelectFilterSelector = "#labelSelectFilter";
    const uniqueActiveUsersSelector = "#uniqueActiveUsers";
    const uniqueConnectionsSelector = "#uniqueConnections";
    const uniqueActiveUsersTextSelector = "#uniqueActiveUsersText";
    const uniqueConnectionsTextSelector = "#uniqueConnectionsText";
    const controlNameSelector = ".controlName";

    const userEmailDivSelector = "#userEmailDiv";
    const userEmailFilterSelector = "#userEmailFilter";
    const userEmailCheckboxSelector = "#userEmailCheckbox";
    const moduleNameFilterSelector = "#moduleNameFilter";
    const moduleNameCheckboxSelector = "#moduleNameCheckbox";
    const projectNameFilterSelector = "#projectNameFilter";
    const projectNameCheckboxSelector = "#projectNameCheckbox";
    const accountTierFilterSelector = "#accountTierFilter";
    const accountTierCheckboxSelector = "#userEmailCheckbox";
    const accountRegionFilterSelector = "#accountRegionFilter";
    const accountRegionCheckboxSelector = "#accountRegionCheckbox";
    const accountsThatPurchasedFilterSelector = "#accountsThatPurchasedFilter";
    const accountsThatPurchasedCheckboxSelector = "#accountsThatPurchasedCheckbox";
    const consoleJobPositionFilterSelector = "#consoleJobPositionFilter";
    const consoleJobPositionCheckboxSelector = "#consoleJobPositionCheckbox";
    const consoleTeamFilterSelector = "#consoleTeamFilter";
    const consoleTeamCheckboxSelector = "#consoleTeamCheckbox";
    const includeTestDemoProjectsFilterSelector = "#includeTestDemoProjectsFilter";
    const includeTestDemoProjectsCheckboxSelector = "#includeTestDemoProjectsCheckbox";
    const userTypeCheckboxSelector = "#userTypeCheckbox";
    const userTypeFilterSelector = "#userTypeFilter";
    const userCurrentStatusFilterSelector = "#userCurrentStatusFilter";
    const userCurrentStatusCheckboxSelector = "#userCurrentStatusCheckbox";
    const isCertifiedUserFilterSelector = "#isCertifiedUserFilter";
    const isCertifiedUserCheckboxSelector = "#isCertifiedUserCheckbox";
    const userCertificationLevelFilterSelector = "#userCertificationLevelFilter";
    const userCertificationLevelCheckboxSelector = "#userCertificationLevelCheckbox";
    const analysisDateRangeSelector = "#analysisDateRange";
    const analysisStartDateSelector = "#analysisStartDate";
    const analysisEndDateSelector = "#analysisEndDate";
    const comparisonDateRangeSelector = "#comparisonDateRange";
    const comparisonStartDateSelector = "#comparisonStartDate";
    const comparisonEndDateSelector = "#comparisonEndDate";
    const timeseriesLegendSelector = "#timeseriesLegend";

    const adoptionIdSelector = "#adoptionId";
    const salesforceAccountIdSelector = "#salesforceAccountId";
    const hasPrivacyConsentSelector = "#hasPrivacyConsent";
    const privacyConsentModalSelector = '#privacyConsentModal';
    const consentCheckboxSelector = '#consentCheckbox';
    const acceptButtonSelector = '#acceptButton';
    // #endregion

    // #region Public functions
    adoption.init = function () {
        $(document).ready(function () {
            const adoptionId = $("#adoptionId").val();
            adoptionRecordsString = fi.common.getFromSession(`userUsage-${adoptionId}`).response;
            adoptionRecords = fi.common.processBinaryString(adoptionRecordsString);

            $('#loading').fadeIn(500);
            setTimeout(function () {
                document.getElementById('loading').style.display = 'none';
            }, 3000);

            missingEmail = adoptionRecords.some(item => !item.email);

            if (missingEmail) {
                $(userEmailDivSelector).remove();
            }

            $('select[id$="Filter"]').each(function () {
                const $select = $(this);
                $select.select2({
                    placeholder: 'Select options',
                    theme: 'classic',
                    closeOnSelect: false,
                    width: 'resolve' // Important: lets us override width manually
                });

                // Force consistent width
                $select.next('.select2-container').css('width', '100%');
            });

            initDateControls();
            initFilters(adoptionRecords, missingEmail);
            handleFilters();
            updateFilters();

            const hasConsent = $(hasPrivacyConsentSelector).val() === 'true';
            if (!hasConsent) {
                // Show the modal (remove hidden class, add flex)
                $(privacyConsentModalSelector).removeClass('hidden').addClass('flex');
            }

            $(consentCheckboxSelector).on('change', function () {
                $(acceptButtonSelector).prop('disabled', !this.checked);
            });

            $(acceptButtonSelector).on('click', function () {
                $('#loading').fadeIn(500);

                const endpoint = `${window.location.protocol}//${window.location.host}/api/adoption/admin-consent`;
                const adoptionId = $(adoptionIdSelector).val().trim();
                const salesforceAccountId = $(salesforceAccountIdSelector).val().trim();

                const data = { id: `${adoptionId},${salesforceAccountId}` };

                fi.common
                    .sendPostRequest(endpoint, data, 'cookie', document.cookie)
                    .then((response) => {
                        fi.common.saveToSession('consentResponse', { response });
                        $(hasPrivacyConsentSelector).val('true');
                    })
                    .finally(() => {
                        // Hide the modal (add hidden, remove flex)
                        $(privacyConsentModalSelector).addClass('hidden').removeClass('flex');
                        $('#loading').fadeOut(500);
                    });
            });

        });
    }
    // Public: kick off export (DHI-style single entry)
    adoption.dataExportInit = function () {
        try {
            const timeIncrement = $(timeIncrementFilterSelector).val() || 'weekly';
            const controlName = $(groupByControlFilterSelector).val() || 'project_name';
            const startDate = null;
            const endDate = null;
            const industry = null;
            const projectId = null;
            const deviceType = null;
            generateExportData(startDate, endDate, timeIncrement, industry, projectId, deviceType);
        } catch (e) {
            console.error('[Adoption Export] init failed:', e);
            alert('Export failed to start. See console.');
        }
    };

    // #endregion

    // #region Private functions
    /* filters parameter example
    const filters = {
        dateRange: ["2024-01-01", "2024-01-31"],
        account_industry: ["Bank / Finance", "Retail"],
        project_id: ["3776", "1234"],
        user_type: ["customer", "admin"]
    };
    */
    function filterRecords(data, filters, dateRangeType) {
        let updatedFilters = { ...filters };
        let dateRangeKey = dateRangeType === DataRangeType.ANALYSIS
            ? ["analysisStartDate", "analysisEndDate"]
            : ["comparisonStartDate", "comparisonEndDate"];

        if (dateRangeKey.every(key => updatedFilters[key])) {
            updatedFilters.dateRange = [
                new Date(updatedFilters[dateRangeKey[0]][0]),
                new Date(updatedFilters[dateRangeKey[1]][0])
            ];

            delete updatedFilters.analysisStartDate;
            delete updatedFilters.analysisEndDate;
            delete updatedFilters.comparisonStartDate;
            delete updatedFilters.comparisonEndDate;
        }

        return data.filter(item => {
            return Object.entries(updatedFilters).every(([key, values]) => {
                if (key === "dateRange" && Array.isArray(values)) {
                    const [startDate, endDate] = values;
                    const itemDate = new Date(item.session_date);
                    return itemDate >= startDate && itemDate <= endDate;
                }

                if (key === "is_demo" || key === "is_test") {
                    const expectedValue = values.some(v => v.toLowerCase() === "true");
                    const itemValue = item[key];
                    const itemBool = itemValue === "1" || itemValue?.toLowerCase?.() === "true";
                    return itemBool === expectedValue;
                }

                if (!(key in item)) return true; // If key is not in the item, skip it
                if (!Array.isArray(values)) values = [values];

                return values.some(value =>
                    String(item[key] || "").toLowerCase() === String(value || "").toLowerCase()
                );
            });
        });
    }

    function groupUniqueUsersByCategoryAndIncrement(filteredData, groupByColumn, timeIncrement) {
        let groupedData = filteredData.reduce((acc, item) => {
            let timeKey = getTimeKey(item.session_date, timeIncrement);
            let group = item[groupByColumn];
            let email = item.email;

            if (!acc[timeKey]) acc[timeKey] = {};
            if (!acc[timeKey][group]) acc[timeKey][group] = new Set();

            acc[timeKey][group].add(email); // Store unique emails

            return acc;
        }, {});

        // Convert Sets to counts before returning
        for (let timeKey in groupedData) {
            for (let group in groupedData[timeKey]) {
                groupedData[timeKey][group] = groupedData[timeKey][group].size;
            }
        }

        return groupedData;
    }

    function groupConnectionsByCategoryAndIncrement(filteredData, groupByColumn, timeIncrement) {
        let groupedData = filteredData.reduce((acc, item) => {
            let timeKey = getTimeKey(item.session_date, timeIncrement);
            let group = item[groupByColumn];
            let sessionId = item.session_id;  // Using session_id to track distinct connections

            if (!acc[timeKey]) acc[timeKey] = {};
            if (!acc[timeKey][group]) acc[timeKey][group] = new Set();

            acc[timeKey][group].add(sessionId); // Store unique session IDs

            return acc;
        }, {});

        // Convert Sets to counts before returning
        for (let timeKey in groupedData) {
            for (let group in groupedData[timeKey]) {
                groupedData[timeKey][group] = groupedData[timeKey][group].size;
            }
        }

        return groupedData;
    }

    function getTimeKey(dateString, timeInterval) {
        let date = new Date(dateString);
        let year = date.getFullYear();

        if (timeInterval === "daily") {
            return dateString.split("T")[0]; // YYYY-MM-DD format
        } else if (timeInterval === "weekly") {
            let week = getISOWeekNumber(date);
            return `${year}-W${String(week).padStart(2, '0')}`;  // Ensures format YYYY-W01, YYYY-W02...
        } else if (timeInterval === "monthly") {
            let month = String(date.getMonth() + 1).padStart(2, '0'); // Convert month to 2-digit
            return `${year}-${month}`; // YYYY-MM format
        }
    }

    // Helper function to get ISO Week Number
    function getISOWeekNumber(date) {
        let tempDate = new Date(date);
        tempDate.setHours(0, 0, 0, 0);
        tempDate.setDate(tempDate.getDate() + 3 - (tempDate.getDay() || 7));
        let firstThursday = new Date(tempDate.getFullYear(), 0, 4);
        let weekNumber = Math.ceil(((tempDate - firstThursday) / 86400000 + 1) / 7);
        return weekNumber;
    }

    function groupUniqueUsersByCategory(filteredData, groupByColumn) {
        let groupedData = filteredData.reduce((acc, item) => {
            let group = item[groupByColumn];
            let email = item.email;

            if (!acc[group]) acc[group] = new Set();
            acc[group].add(email); // Store unique emails

            return acc;
        }, {});

        // Convert Sets to counts before returning
        for (let group in groupedData) {
            groupedData[group] = groupedData[group].size;
        }

        return groupedData;
    }

    function groupConnectionsByCategory(filteredData, groupByColumn) {
        let groupedData = filteredData.reduce((acc, item) => {
            let group = item[groupByColumn];
            let sessionId = item.session_id;  // Using session_id to track distinct connections

            if (!acc[group]) acc[group] = new Set();
            acc[group].add(sessionId); // Store unique session IDs

            return acc;
        }, {});

        // Convert Sets to counts before returning
        for (let group in groupedData) {
            groupedData[group] = groupedData[group].size;
        }

        return groupedData;
    }

    function getTotalCounts(records, filters, dataRangeType, type) {
        let filteredRecords = filterRecords(records, filters, dataRangeType);
        let totalUniqueUsers = new Set();
        let totalUniqueConnections = new Set();

        filteredRecords.forEach(item => {
            let email = item.email;
            let sessionId = item.session_id;

            if (type === GroupingType.UNIQUE_USERS) {
                totalUniqueUsers.add(email);
            } else if (type === GroupingType.CONNECTIONS) {
                totalUniqueConnections.add(sessionId);
            }
        });

        if (type === GroupingType.UNIQUE_USERS) {
            return totalUniqueUsers.size;
        } else if (type === GroupingType.CONNECTIONS) {
            return totalUniqueConnections.size;
        } else {
            throw new Error(`Invalid grouping type: ${type}`);
        }
    }

    function prepareHorizontalBarChartData(groupedData) {
        let sortedData = Object.entries(groupedData)
            .sort((a, b) => b[1] - a[1]); // Sort in descending order

        let categories = sortedData.map(item => item[0]); // Extract category names
        let counts = ["Count", ...sortedData.map(item => item[1])]; // Extract counts with label

        return { categories, counts };
    }

    function prepareTimeSeriesChartData(groupedData, timeIncrement) {
        const rawTimeKeys = Object.keys(groupedData).sort(); // original keys from data
        if (rawTimeKeys.length === 0) return { columns: [] };

        const formatTimeKey = (timeKey) => {
            if (timeIncrement === 'daily') {
                return timeKey.split(' ')[0]; // strip " 00:00:00"
            }
            // weekly and monthly keys are already correct
            return timeKey;
        };

        const timeKeys = rawTimeKeys.map(formatTimeKey); // formatted keys for x-axis

        const categories = new Set();
        rawTimeKeys.forEach(time => {
            Object.keys(groupedData[time]).forEach(cat => categories.add(cat));
        });

        const sortedCategories = Array.from(categories);

        // Build rows first, then sort them
        const rows = sortedCategories.map(category => {
            const row = [category];
            let total = 0;
            for (const time of rawTimeKeys) { // still use raw keys to read values
                const value = groupedData[time][category] || 0;
                total += value;
                row.push(value);
            }
            row.total = total; // temporarily store sum for sorting
            return row;
        });

        // Sort rows by total descending
        rows.sort((a, b) => b.total - a.total);

        // Remove .total after sorting
        rows.forEach(row => delete row.total);

        const columns = [["x", ...timeKeys], ...rows];

        return { columns };
    }

    function getUniqueValues(data, property) {
        return [...new Set(data.map(item => item[property]))].sort();
    }

    function populateSelect(data, property, selectId) {
        const uniqueValues = getUniqueValues(data, property);
        const $select = $(selectId);

        $select.empty();

        if (uniqueValues.length === 1) {
            // If only one unique value, select it directly
            $select.append($("<option>", { value: uniqueValues[0], text: uniqueValues[0], selected: true }));
        } else {
            // Add default "Select an option"
            //$select.append($("<option>", { value: "All", text: "All", selected: true }));

            uniqueValues.forEach(value => {
                $select.append($("<option>", { value: value, text: value }));
            });
        }
    }

    function initDateControls() {
        const now = new Date();
        const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        const ninetyOneDaysAgo = new Date(now.getTime() - 91 * 24 * 60 * 60 * 1000);
        const comparisonStart = new Date(ninetyOneDaysAgo.getTime() - 90 * 24 * 60 * 60 * 1000);

        // Analysis Date Range Picker
        flatpickr(analysisDateRangeSelector, {
            defaultDate: [ninetyDaysAgo, now],
            mode: 'range',
            dateFormat: 'Y-m-d',
            onChange: function (selectedDates) {
                if (selectedDates.length === 2) {
                    $(analysisStartDateSelector).val(flatpickr.formatDate(selectedDates[0], 'Y-m-d'));
                    $(analysisEndDateSelector).val(flatpickr.formatDate(selectedDates[1], 'Y-m-d'));
                }
            }
        });

        $(analysisStartDateSelector).val(flatpickr.formatDate(ninetyDaysAgo, 'Y-m-d'));
        $(analysisEndDateSelector).val(flatpickr.formatDate(now, 'Y-m-d'));

        // Comparison Date Range Picker
        flatpickr(comparisonDateRangeSelector, {
            defaultDate: [comparisonStart, ninetyOneDaysAgo],
            mode: 'range',
            dateFormat: 'Y-m-d',
            onChange: function (selectedDates) {
                if (selectedDates.length === 2) {
                    $(comparisonStartDateSelector).val(flatpickr.formatDate(selectedDates[0], 'Y-m-d'));
                    $(comparisonEndDateSelector).val(flatpickr.formatDate(selectedDates[1], 'Y-m-d'));
                }
            }
        });

        $(comparisonStartDateSelector).val(flatpickr.formatDate(comparisonStart, 'Y-m-d'));
        $(comparisonEndDateSelector).val(flatpickr.formatDate(ninetyOneDaysAgo, 'Y-m-d'));
    }

    function initFilters(records, missingEmail) {
        if (!missingEmail) {
            populateSelect(adoptionRecords, "email", userEmailFilterSelector);
        }
        populateSelect(records, "module_name", moduleNameFilterSelector);
        populateSelect(records, "project_name", projectNameFilterSelector);
        populateSelect(records, "gainsight_company_tier", accountTierFilterSelector);
        populateSelect(records, "account_region", accountRegionFilterSelector)
        populateSelect(records, "product_line", accountsThatPurchasedFilterSelector);
        populateSelect(records, "user_type", userTypeFilterSelector);
        populateSelect(records, "job_position", consoleJobPositionFilterSelector);
        populateSelect(records, "team", consoleTeamFilterSelector);
        populateSelect(records, "is_certified_user", isCertifiedUserFilterSelector);
        populateSelect(records, "user_certification_level", userCertificationLevelFilterSelector);
    }

    // Function that handles the filter logic
    function applyFilters() {
        let filters = {};

        // Loop through the select elements to capture their values
        $('select[id$="Filter"]').each(function () {
            let key = $(this).data('label');
            let values = $(this).val() || [];

            if (key) {
                filters[key] = values;
            }
        });

        // Capture checked checkboxes
        const checkedFilters = new Set(
            $("input[type='checkbox'][id$='Checkbox']:checked").map(function () {
                return $(this).data("label");
            }).get()
        );

        // Remove empty and disabled filters from selection
        const filteredFilters = Object.fromEntries(
            Object.entries(filters).filter(([key, value]) => value.length > 0 && checkedFilters.has(key))
        );

        // Add date range filters
        filteredFilters["analysisStartDate"] = [$(analysisStartDateSelector).val()];
        filteredFilters["analysisEndDate"] = [$(analysisEndDateSelector).val()];
        filteredFilters["comparisonStartDate"] = [$(comparisonStartDateSelector).val()];
        filteredFilters["comparisonEndDate"] = [$(comparisonEndDateSelector).val()];

        filters = filteredFilters;

        return filters;
    }

    // Event handler
    function handleFilters() {
        $(applyFiltersSelector).on('click', function () {
            $('#loading').fadeIn(500);
            setTimeout(function () {
                document.getElementById('loading').style.display = 'none';
            }, 3000);

            filters = applyFilters();
            generateGraphs();
        });
        $(applyFiltersModalSelector).on('click', function () {
            window.closeFiltersModal();
            $('#loading').fadeIn(500);
            setTimeout(function () {
                document.getElementById('loading').style.display = 'none';
            }, 3000);

            filters = applyFilters();
            generateGraphs();
        });
    }

    // Function call to apply filters externally
    function updateFilters() {
        filters = applyFilters(); // Apply filters manually
        generateGraphs();
    }

    function generateTimeSeriesChart(bindTo, records, filters, options, dataRangeType, type, sizeFactor) {
        let filteredRecords = filterRecords(records, filters, dataRangeType);
        let data = {};

        switch (type) {
            case GroupingType.UNIQUE_USERS:
                data = groupUniqueUsersByCategoryAndIncrement(filteredRecords, options.controlName, options.timeIncrement);
                break;
            case GroupingType.CONNECTIONS:
                data = groupConnectionsByCategoryAndIncrement(filteredRecords, options.controlName, options.timeIncrement);
                break;
            default:
                throw new Error(`Invalid grouping type: ${type}`);
        }

        let chartData = prepareTimeSeriesChartData(data, options.timeIncrement);
        chartData.columns = chartData.columns.slice(0, 11);

        if (!chartData.columns.length) {
            console.error("No data available for the given filters.");
            return;
        }

        if (options.controlName === "overall") {
            chartData.columns = chartData.columns.map(col =>
                col[0] === "undefined" ? ["Total", ...col.slice(1)] : col
            );
        }

        let timeSeriesChart = c3.generate({
            bindto: bindTo,
            data: {
                x: 'x',
                columns: chartData.columns,
                type: 'line'
            },
            axis: {
                x: {
                    type: options.timeIncrement === "daily" ? "timeseries" : "category",
                    tick: {
                        rotate: -65,
                        multiline: false
                    }
                },
                y: {
                    label: { text: "Values", position: "outer-middle" }
                }
            },
            color: {
                pattern: ['#e60049', '#0bb4ff', '#50e991', '#e6d800', '#9b19f5', '#ffa300', '#dc0ab4', '#b3d4ff', '#00bfa0']
            },
            grid: {
                y: { show: true }
            },
            legend: {
                show: false,
                position: 'right'
            },
            point: {
                show: false
            },
            size: {
                width: $(window).width() * sizeFactor
            },
            tooltip: {
                show: options.displayLabel
            },
            zoom: {
                enabled: false
            }
        });

        function toggleChartData(id) {
            timeSeriesChart.toggle(id);
        }

        const legendHtml = generateLegendFromChart(timeSeriesChart);
        $(timeseriesLegendSelector).html(legendHtml);
    }

    function generateBarChart(bindTo, records, filters, options, dataRangeType, type) {
        let filteredRecords = filterRecords(records, filters, dataRangeType);
        let data = {};

        // Group data based on type: unique users or connections
        switch (type) {
            case GroupingType.UNIQUE_USERS:
                data = groupUniqueUsersByCategory(filteredRecords, options.controlName); // Group by module and count unique users
                break;
            case GroupingType.CONNECTIONS:
                data = groupConnectionsByCategory(filteredRecords, options.controlName); // Group by module and count connections
                break;
            default:
                throw new Error(`Invalid grouping type: ${type}`);
        }

        // Prepare the bar chart data
        let barChartData = prepareHorizontalBarChartData(data);

        if (!barChartData.categories.length) {
            console.error("No data available for the given filters.");
            return;
        }

        const dynamicHeight = barChartData.categories.length * 30;

        if (options.controlName === "overall") {
            barChartData.categories = barChartData.categories.map(cat =>
                cat === "undefined" ? "Total" : cat
            );
        }

        barChartData.counts = barChartData.counts.slice(1);

        c3.generate({
            bindto: bindTo,
            data: {
                columns: [barChartData.counts],
                type: "bar",
                colors: { Count: "#1f77b4" },
                labels: {
                    format: (v) => v // Display the count
                }
            },
            axis: {
                rotated: true,
                x: {
                    type: "category",
                    categories: barChartData.categories
                },
                y: {
                    show: false,
                }
            },
            labels: options.displayLabel,
            legend: {
                show: false
            },
            size: {
                height: dynamicHeight
            },
            tooltip: {
                show: false
            }
        });
    }

    function generateLegendFromChart(chart) {
        const colors = chart.data.colors();
        const legendData = Object.keys(colors).map(label => ({
            label: label,
            color: colors[label]
        }));

        let legendHTML = `
            <div class="w-full border border-[#3e1c91] border-[1.5px] rounded-[4px] bg-white flex flex-wrap justify-center items-center text-xs gap-4" style="padding: 15px 0;">
        `;

        legendData.slice(0, 10).forEach(item => {
            legendHTML += `
                <div class="flex items-center mx-2">
                    <span class="inline-block mr-1.5 rounded-sm" style="width: 12px; height: 12px; background-color: ${item.color};"></span>
                    <span>${item.label}</span>
                </div>
                `;
        });

        legendHTML += '</div>';
        return legendHTML;
    }


    function getComparisonText(analysis, comparison) {
        if (comparison === 0) return 'No data for comparison';

        const change = ((analysis - comparison) / comparison) * 100;
        const roundedChange = Math.round(change);
        const arrow = change < 0 ? '▼' : '▲';
        const sign = change > 0 ? '+' : ''; // negative already includes minus

        return `${sign}${roundedChange}% ${arrow} versus the comparison period (${comparison.toLocaleString()})`;
    }

    function generateGraphs() {
        const timeIncrement = $(timeIncrementFilterSelector).val();
        const controlName = $(groupByControlFilterSelector).val();
        const displayLabel = JSON.parse($(labelSelectFilterSelector).val());

        const options = {
            timeIncrement: timeIncrement,
            controlName: controlName,
            displayLabel: displayLabel
        };

        const analysisUniqueActiveUsers = getTotalCounts(adoptionRecords, filters, DataRangeType.ANALYSIS, GroupingType.UNIQUE_USERS);
        const analysisUniqueConnections = getTotalCounts(adoptionRecords, filters, DataRangeType.ANALYSIS, GroupingType.CONNECTIONS);
        const comparisonUniqueActiveUsers = getTotalCounts(adoptionRecords, filters, DataRangeType.COMPARISON, GroupingType.UNIQUE_USERS);
        const comparisonUniqueConnections = getTotalCounts(adoptionRecords, filters, DataRangeType.COMPARISON, GroupingType.CONNECTIONS);

        let controlNameText = $(`${groupByControlFilterSelector} option:selected`).text();
        $(controlNameSelector).text(controlNameText);
        $(uniqueActiveUsersSelector).text(analysisUniqueActiveUsers.toLocaleString());
        $(uniqueConnectionsSelector).text(analysisUniqueConnections.toLocaleString());
        $(uniqueActiveUsersTextSelector).text(getComparisonText(analysisUniqueActiveUsers, comparisonUniqueActiveUsers));
        $(uniqueConnectionsTextSelector).text(getComparisonText(analysisUniqueConnections, comparisonUniqueConnections));

        generateBarChart("#rankedControlAnalysisPeriodChart", adoptionRecords, filters, options, DataRangeType.ANALYSIS, GroupingType.UNIQUE_USERS);
        generateBarChart("#rankedControlComparisonPeriodChart", adoptionRecords, filters, options, DataRangeType.ANALYSIS, GroupingType.CONNECTIONS);
        generateTimeSeriesChart("#rankedControlActiveUsersChart", adoptionRecords, filters, options, DataRangeType.ANALYSIS, GroupingType.UNIQUE_USERS, .4);
        generateTimeSeriesChart("#rankedControlConnectionsChart", adoptionRecords, filters, options, DataRangeType.ANALYSIS, GroupingType.CONNECTIONS, .4);

        // Apply custom styles only to the specified charts
        setTimeout(() => {
            ['#rankedControlAnalysisPeriodChart', '#rankedControlComparisonPeriodChart'].forEach((selector) => {
                const container = d3.select(selector);
                container.select('.c3-axis-x line').style('fill', 'none').style('stroke', '#000').style('stroke-width', '1px');
                container.select('.c3-axis-x path').style('fill', 'none').style('stroke', '#000').style('stroke-width', '1px');
                container.selectAll('.c3-axis-x text, .c3-axis-y text, .c3-text').style('font-size', '10px');
            });

            ['#rankedControlActiveUsersChart', '#rankedControlConnectionsChart'].forEach((selector) => {
                const container = d3.select(selector);
                container.selectAll('path.c3-line').style('stroke-width', '2px');
            });
        }, 0);
    }
    async function generateExportData(startDate, endDate, timeIncrement, industry, projectId, deviceType) {
        try {
            const currentFilters = applyFilters();
            const filteredAnalysis = filterRecords(adoptionRecords, currentFilters, DataRangeType.ANALYSIS);
            const controlName = $(groupByControlFilterSelector).val() || 'project_name';

            const tsUsersGrouped = groupUniqueUsersByCategoryAndIncrement(filteredAnalysis, controlName, timeIncrement);
            const tsConnGrouped = groupConnectionsByCategoryAndIncrement(filteredAnalysis, controlName, timeIncrement);
            const tsUsersColsObj = prepareTimeSeriesChartData(tsUsersGrouped, timeIncrement);
            const tsConnColsObj = prepareTimeSeriesChartData(tsConnGrouped, timeIncrement);
            const tsUsersCols = Array.isArray(tsUsersColsObj.columns) ? tsUsersColsObj.columns.slice(0, 11) : [];
            const tsConnCols = Array.isArray(tsConnColsObj.columns) ? tsConnColsObj.columns.slice(0, 11) : [];
            const tsUsersAoa = columnsToRows(tsUsersCols);
            const tsConnAoa = columnsToRows(tsConnCols);

            const usersByCat = groupUniqueUsersByCategory(filteredAnalysis, controlName);
            const connByCat = groupConnectionsByCategory(filteredAnalysis, controlName);
            const barsUsers = toLongBarAOA(usersByCat, 'Active Users');
            const barsConn = toLongBarAOA(connByCat, 'Connections');

            const tabs = [
                { name: 'Active Users (TS)', content: aoaToCsv(tsUsersAoa) },
                { name: 'Connections (TS)', content: aoaToCsv(tsConnAoa) },
                { name: 'Ranked by Users', content: aoaToCsv(barsUsers) },
                { name: 'Ranked by Conn', content: aoaToCsv(barsConn) }
            ];

            const xlsxBlob = await createXlsx(tabs);
            const adoptionId = $(adoptionIdSelector).val() || 'adoption';
            await zipFiles([{ name: `adoption_${adoptionId}.xlsx`, blob: xlsxBlob }], `adoption_export_${adoptionId}_${todayStamp()}.zip`);
        } catch (e) {
            console.error('[Adoption Export] generateExportData failed:', e);
            alert('Export failed. See console.');
        }
    }

    function columnsToRows(columns) {
        if (!Array.isArray(columns) || !columns.length) return [];
        const rows = [];
        const height = columns[0].length;
        for (let r = 0; r < height; r++) {
            const row = [];
            for (let c = 0; c < columns.length; c++) row.push(columns[c][r]);
            rows.push(row);
        }
        return rows;
    }

    function toLongBarAOA(obj, valueLabel) {
        const aoa = [['Control', valueLabel]];
        if (obj && typeof obj === 'object') {
            Object.keys(obj).forEach(k => aoa.push([String(k), Number(obj[k])]));
        }
        return aoa;
    }

    function aoaToCsv(aoa) {
        return (aoa || []).map(row =>
            row.map(cell => {
                const s = cell == null ? '' : String(cell);
                return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
            }).join(',')
        ).join('\n');
    }

    async function createXlsx(tabs) {
        const workbook = XLSX.utils.book_new();
        tabs.forEach(tab => {
            const data = csvToArray(tab.content);
            const cleaned = removeEmptyRows(data);
            const ws = XLSX.utils.aoa_to_sheet(cleaned);
            XLSX.utils.book_append_sheet(workbook, ws, String(tab.name).slice(0, 31));
        });
        const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }

    function csvToArray(csv) {
        const rows = String(csv || '')
            .split('\n')
            .map(row => row.trim())
            .filter(row => row.length > 0);
        return rows.map(row => row.split(','));
    }

    function removeEmptyRows(data) {
        while (data.length && data[0].every(cell => !String(cell).trim())) data.shift();
        while (data.length && data[data.length - 1].every(cell => !String(cell).trim())) data.pop();
        return data;
    }

    async function zipFiles(files, zipFileName) {
        if (typeof JSZip === 'undefined') {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(files[0].blob);
            link.download = files[0].name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            console.warn('[Adoption Export] JSZip not found. Downloaded XLSX without ZIP.');
            return;
        }
        const zip = new JSZip();
        files.forEach(file => zip.file(file.name, file.blob));
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(zipBlob);
        a.download = zipFileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    function todayStamp() {
        return new Date().toISOString().slice(0, 10).replace(/-/g, '');
    }

    // #endregion
})(jQuery, fi.adoption);
