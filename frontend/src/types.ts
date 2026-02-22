export interface Project {
    id: string;
    name: string;
    contract_value: number;
    currency: string;
    exchange_rate: number;
    platform_fee_percent: number;
    probability_score: number;
    status: 'pipeline' | 'active' | 'completed' | 'cancelled';
    start_date?: string;
    end_date?: string;
}

export interface ForecastResponse {
    forecasted_revenue_q1: number;
    predicted_tax_bill: number;
    confidence_score: number;
}

export interface RealHourlyRateResponse {
    nominal_hourly_rate: number;
    real_hourly_rate: number;
    total_hours_logged: number;
    unpaid_hours: number;
    effective_tax_rate: number;
    currency: string;
}
