CategoryPagesKPIsByUrl = """
WITH total_sessions_all AS (
    SELECT COUNT(DISTINCT session_id) AS total_sessions_all
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date}' AND DATE '{end_date}'
      AND is_excludable = 0
),
pageview_last_year AS (
    SELECT SUM(sign) AS pageview_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
),
pageview_last_year_per_path AS (
    SELECT path,
    SUM(sign) AS pageview_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
    GROUP BY path
),
total_sessions_last_year AS (
    SELECT COUNT(DISTINCT session_id) AS total_sessions_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
),
total_sessions_last_year_per_path AS (
    SELECT path,
           COUNT(DISTINCT session_id) AS total_sessions_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
    GROUP BY path
),
pct_total_sessions_last_year AS (
    SELECT COUNT(DISTINCT session_id) * 1.0 / (SELECT total_sessions_last_year FROM total_sessions_last_year) AS pct_total_sessions_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
),
bouncerate_last_year AS (
    SELECT SUM(CASE WHEN is_first = 1 AND is_last = 1 THEN sign ELSE 0 END) * 1.0 
           / SUM(CASE WHEN is_first = 1 THEN sign ELSE 0 END) AS bouncerate_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
),
bouncerate_last_year_per_path AS (
    SELECT path,
            SUM(CASE WHEN is_first = 1 AND is_last = 1 THEN sign ELSE 0 END) * 1.0 
           / SUM(CASE WHEN is_first = 1 THEN sign ELSE 0 END) AS bouncerate_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
    GROUP BY path
),
exitrate_last_year AS (
    SELECT SUM(CASE WHEN is_last = 1 THEN sign ELSE 0 END) * 1.0 / SUM(sign) AS exitrate_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
),
exitrate_last_year_per_path AS (
    SELECT path,
    SUM(CASE WHEN is_last = 1 THEN sign ELSE 0 END) * 1.0 / SUM(sign) AS exitrate_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
    GROUP BY path
),
convrate_last_year AS (
    SELECT COUNT(DISTINCT CASE WHEN session_number_of_transactions > 0 THEN session_id END) * 1.0 
           / COUNT(DISTINCT session_id) AS convrate_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
),
convrate_last_year_per_path AS (
    SELECT path,
    COUNT(DISTINCT CASE WHEN session_number_of_transactions > 0 THEN session_id END) * 1.0 
           / COUNT(DISTINCT session_id) AS convrate_last_year
    FROM default.tcs_views
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
    GROUP BY path
),
total_rev_all AS (
    SELECT SUM(
    CASE WHEN view_number=1 THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / 100 as total_rev_all
    FROM default.tcs_views AS tv
    LEFT JOIN default.currencies_rates_dict AS cr ON tv.session_date = cr.date
	AND CAST(
		IF(
			split(session_transactions_currency [ 1 ], ',') = ARRAY [ '[]' ],
			ARRAY [ 0 ],
			CAST(
				split(
					regexp_replace(
						regexp_replace(
							session_transactions_currency [ 1 ],
							'[\[\]]',
							''
						),
						'[^0-9,]',
						''
					),
					','
				) AS ARRAY < INTEGER >
			)
		) [ 1 ] AS INTEGER
	) = cr.currency_from
	AND cr.currency_to = 840
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date}' AND DATE '{end_date}'
      AND is_excludable = 0
),
rev_last_year AS (
    SELECT SUM(
    CASE WHEN view_number=1 THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / 100 as rev_last_year
    FROM default.tcs_views AS tv
    LEFT JOIN default.currencies_rates_dict AS cr ON tv.session_date = cr.date
	AND CAST(
		IF(
			split(session_transactions_currency [ 1 ], ',') = ARRAY [ '[]' ],
			ARRAY [ 0 ],
			CAST(
				split(
					regexp_replace(
						regexp_replace(
							session_transactions_currency [ 1 ],
							'[\[\]]',
							''
						),
						'[^0-9,]',
						''
					),
					','
				) AS ARRAY < INTEGER >
			)
		) [ 1 ] AS INTEGER
	) = cr.currency_from
	AND cr.currency_to = 840
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
),
rev_last_year_per_path AS (
    SELECT path,
    SUM(
    CASE WHEN view_number=1 THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / 100 as rev_last_year
    FROM default.tcs_views AS tv
    LEFT JOIN default.currencies_rates_dict AS cr ON tv.session_date = cr.date
	AND CAST(
		IF(
			split(session_transactions_currency [ 1 ], ',') = ARRAY [ '[]' ],
			ARRAY [ 0 ],
			CAST(
				split(
					regexp_replace(
						regexp_replace(
							session_transactions_currency [ 1 ],
							'[\[\]]',
							''
						),
						'[^0-9,]',
						''
					),
					','
				) AS ARRAY < INTEGER >
			)
		) [ 1 ] AS INTEGER
	) = cr.currency_from
	AND cr.currency_to = 840
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
    GROUP BY path
),
avg_cart_last_year AS (
    SELECT SUM(
    CASE WHEN session_date > Date('2020-11-04') THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / SUM(session_number_of_transactions * sign) / 100 AS avg_cart_last_year
    FROM default.tcs_views AS tv
    LEFT JOIN default.currencies_rates_dict AS cr ON tv.session_date = cr.date
	AND CAST(
		IF(
			split(session_transactions_currency [ 1 ], ',') = ARRAY [ '[]' ],
			ARRAY [ 0 ],
			CAST(
				split(
					regexp_replace(
						regexp_replace(
							session_transactions_currency [ 1 ],
							'[\[\]]',
							''
						),
						'[^0-9,]',
						''
					),
					','
				) AS ARRAY < INTEGER >
			)
		) [ 1 ] AS INTEGER
	) = cr.currency_from
	AND cr.currency_to = 840
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
),
avg_cart_last_year_per_path AS (
    SELECT path,
    SUM(
    CASE WHEN session_date > Date('2020-11-04') THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / SUM(session_number_of_transactions * sign) / 100 AS avg_cart_last_year
    FROM default.tcs_views AS tv
    LEFT JOIN default.currencies_rates_dict AS cr ON tv.session_date = cr.date
	AND CAST(
		IF(
			split(session_transactions_currency [ 1 ], ',') = ARRAY [ '[]' ],
			ARRAY [ 0 ],
			CAST(
				split(
					regexp_replace(
						regexp_replace(
							session_transactions_currency [ 1 ],
							'[\[\]]',
							''
						),
						'[^0-9,]',
						''
					),
					','
				) AS ARRAY < INTEGER >
			)
		) [ 1 ] AS INTEGER
	) = cr.currency_from
	AND cr.currency_to = 840
    WHERE project_id = {project_id}
      AND session_date BETWEEN DATE '{start_date_prev_yr}' AND DATE '{end_date_prev_yr}'
      AND is_excludable = 0
      AND ({page_condition})
    GROUP BY path
)
SELECT '{time_frame}' AS time_frame,
       '{start_date}' AS start_date,
       '{end_date}' AS end_date,
       '{start_date_prev_yr}' AS start_date_prev_yr,
       '{end_date_prev_yr}' AS end_date_prev_yr,
       path,
       SUM(sign) AS pageviews,
       (SELECT pageview_last_year FROM pageview_last_year_per_path WHERE pageview_last_year_per_path.path = tv.path) AS pageviews_last_year,
       (SUM(sign) * 1.0 / (SELECT pageview_last_year FROM pageview_last_year_per_path WHERE pageview_last_year_per_path.path = tv.path) - 1) AS pageview_vly,
       COUNT(DISTINCT session_id) AS nbsessions,
       (SELECT total_sessions_last_year FROM total_sessions_last_year_per_path WHERE total_sessions_last_year_per_path.path = tv.path) AS total_sessions_last_year,
       ((COUNT(DISTINCT session_id) * 1.0 / (SELECT total_sessions_last_year FROM total_sessions_last_year_per_path WHERE total_sessions_last_year_per_path.path = tv.path)) - 1) AS nbsessions_vly,
       COUNT(DISTINCT session_id) * 1.0 / (SELECT total_sessions_all FROM total_sessions_all) AS pct_total_sessions,
       COUNT(DISTINCT session_id) * 1.0 / (SELECT total_sessions_last_year FROM total_sessions_last_year) AS pct_total_sessions_last_year,
       (((COUNT(DISTINCT session_id) * 1.0 / (SELECT total_sessions_all FROM total_sessions_all))/(COUNT(DISTINCT session_id) * 1.0 / (SELECT total_sessions_last_year FROM total_sessions_last_year)))-1) *100 AS pct_total_sessions_bps,
       SUM(CASE WHEN is_first = 1 AND is_last = 1 THEN sign ELSE 0 END) * 1.0 / SUM(CASE WHEN is_first = 1 THEN sign ELSE 0 END) AS bouncerate,
       (SELECT bouncerate_last_year FROM bouncerate_last_year_per_path WHERE bouncerate_last_year_per_path.path = tv.path) as bouncerate_last_year,
       (((SUM(CASE WHEN is_first = 1 AND is_last = 1 THEN sign ELSE 0 END) * 1.0 / SUM(CASE WHEN is_first = 1 THEN sign ELSE 0 END)) / (SELECT bouncerate_last_year FROM bouncerate_last_year_per_path WHERE bouncerate_last_year_per_path.path = tv.path)) - 1) *100 AS bouncerate_bps,
       SUM(CASE WHEN is_last = 1 THEN sign ELSE 0 END) * 1.0 / SUM(sign) AS exitrate,
       (SELECT exitrate_last_year FROM exitrate_last_year_per_path WHERE exitrate_last_year_per_path.path = tv.path) as exitrate_last_year,
       (((SUM(CASE WHEN is_last = 1 THEN sign ELSE 0 END) * 1.0 / SUM(sign)) / (SELECT exitrate_last_year FROM exitrate_last_year_per_path WHERE exitrate_last_year_per_path.path = tv.path)) - 1) *100 AS exitrate_bps,
       COUNT(DISTINCT CASE WHEN session_number_of_transactions > 0 THEN session_id END) * 1.0 / COUNT(DISTINCT session_id) AS convRateEcom,
       (SELECT convrate_last_year FROM convrate_last_year_per_path WHERE convrate_last_year_per_path.path = tv.path) as convrate_last_year,
       (((COUNT(DISTINCT CASE WHEN session_number_of_transactions > 0 THEN session_id END) * 1.0 / COUNT(DISTINCT session_id)) / (SELECT convrate_last_year FROM convrate_last_year_per_path WHERE convrate_last_year_per_path.path = tv.path)) - 1) *100 AS convrate_bps,
       SUM(
    CASE WHEN view_number=1 THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / 100 AS Revenue,
(SELECT rev_last_year FROM rev_last_year_per_path WHERE rev_last_year_per_path.path = tv.path) AS Revenue_last_year,
       ((SUM(
    CASE WHEN view_number=1 THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / 100) / (SELECT rev_last_year FROM rev_last_year_per_path WHERE rev_last_year_per_path.path = tv.path) -1) AS rev_vly,
       ((SUM(
    CASE WHEN view_number=1 THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / 100) / (SELECT total_rev_all FROM total_rev_all)) AS pct_total_rev,
       ((SUM(
    CASE WHEN view_number=1 THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / 100) / (SELECT rev_last_year FROM rev_last_year) - 1) *100 AS pct_total_rev_bps,

       SUM(
    CASE WHEN session_date > Date('2020-11-04') THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / SUM(session_number_of_transactions * sign) / 100 AS averagecart,
(SELECT avg_cart_last_year FROM avg_cart_last_year_per_path WHERE avg_cart_last_year_per_path.path = tv.path) AS averagecart_last_year, 
       ((SUM(
    CASE WHEN session_date > Date('2020-11-04') THEN
    REDUCE(
        TRANSFORM(
            FILTER(
                zip(
                    IF(
                            split(session_transactions_revenue_cents[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_revenue_cents[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        ),
                    IF(
                            split(session_transactions_currency[1], ',') = ARRAY['[]'],
                            ARRAY[0],
                            CAST(
                                split(
                                    regexp_replace(
                                        regexp_replace(session_transactions_currency[1], '[\\[\\]]', ''),  
                                        '[^0-9,]', ''
                                    ),
                                    ','
                                ) AS ARRAY<INTEGER>
                            )
                        )
                ),
                pair -> pair[1] IS NOT NULL AND pair[2] IS NOT NULL
            ),
            pair -> pair[1] * COALESCE(cr.rate, 1.0)
        ),
        0,
        (s, x) -> s + x,
        s -> s
    ) * sign
    ELSE 0 END
) / SUM(session_number_of_transactions * sign) / 100) / (SELECT avg_cart_last_year FROM avg_cart_last_year_per_path WHERE avg_cart_last_year_per_path.path = tv.path) - 1) AS avg_cart_vly
FROM default.tcs_views AS tv
LEFT JOIN default.currencies_rates_dict AS cr ON tv.session_date = cr.date
	AND CAST(
		IF(
			split(session_transactions_currency [ 1 ], ',') = ARRAY [ '[]' ],
			ARRAY [ 0 ],
			CAST(
				split(
					regexp_replace(
						regexp_replace(
							session_transactions_currency [ 1 ],
							'[\[\]]',
							''
						),
						'[^0-9,]',
						''
					),
					','
				) AS ARRAY < INTEGER >
			)
		) [ 1 ] AS INTEGER
	) = cr.currency_from
	AND cr.currency_to = 840
WHERE project_id = {project_id}
  AND session_date BETWEEN DATE '{start_date}' AND DATE '{end_date}'
  AND ({page_condition})
  AND is_excludable = 0
Group by path
"""