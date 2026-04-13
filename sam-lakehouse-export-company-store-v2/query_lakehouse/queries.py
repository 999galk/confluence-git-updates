currenciesRatesData = """
    SELECT DISTINCT * FROM currencies_rates_dict WHERE date >= '{start_date}' and date <= '{end_date}' and currency_to = 840
"""

viewsData = """
SELECT 
    cast(sign as Integer) as sign, 
    cast(session_id as String) as session_id, 
    cast(session_number_of_transactions as Integer) as session_number_of_transactions,
    session_date,
    view_number,
    session_transactions.revenue_cents as session_transactions_revenue_cents,
    session_transactions.currency as session_transactions_currency,
    path, 
    project_id, 
    cast(is_excludable as Integer) as is_excludable, 
    cast(is_first as Integer) as is_first, 
    cast(is_last as Integer) as is_last, 
    prefix,
    custom_vars_view.position as custom_vars_view_position,
    custom_vars_view.value as custom_vars_view_value
FROM views 
WHERE project_id = {project_id} 
    AND session_date >= '{start_date}' 
    AND session_date <= '{end_date}'
"""