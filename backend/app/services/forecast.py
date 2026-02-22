from sqlalchemy.orm import Session
from ..models import models
from sklearn.linear_model import LinearRegression
import numpy as np
from datetime import datetime, timedelta

def generate_forecast(db: Session, user_id: str, months_history: int = 6, include_pipeline: bool = True):
    # 1. Fetch User for tax bracket
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        return None

    # 2. Fetch Historical Revenue (Completed Projects)
    # Simplified: We assume projects have an end_date and contract_value. 
    # In a real app, we'd sum payments from a Payments table.
    end_date_limit = datetime.now().date()
    start_date_limit = end_date_limit - timedelta(days=30 * months_history)
    
    historical_projects = db.query(models.Project).filter(
        models.Project.user_id == user_id,
        models.Project.status == 'completed',
        models.Project.end_date >= start_date_limit
    ).all()

    # Prepare data for regression
    # X = Month Index (0, 1, 2...), Y = Revenue
    revenue_by_month = {}
    for proj in historical_projects:
        # Convert to base currency
        val = proj.contract_value * proj.exchange_rate
        if proj.end_date:
            m_key = proj.end_date.strftime('%Y-%m')
            revenue_by_month[m_key] = revenue_by_month.get(m_key, 0) + val
            
    # If no history, return 0 or basic projection
    if not revenue_by_month:
        # Fallback: check pipeline only
        pass

    # Sort months and create X, y
    sorted_months = sorted(revenue_by_month.keys())
    X = np.arange(len(sorted_months)).reshape(-1, 1)
    y = np.array([revenue_by_month[m] for m in sorted_months])

    model = LinearRegression()
    if len(X) > 1:
        model.fit(X, y)
        next_month_index = np.array([[len(X) + 1]]) # Predict Q+1 (approx next 3 months?) 
        # Prompt said "Q+1", usually means next Quarter. 
        # Let's predict next 3 months sum.
        future_X = np.array([[len(X)+1], [len(X)+2], [len(X)+3]])
        predicted_revenue = sum(model.predict(future_X))
    else:
        # Not enough data for regression, take average or sum
        predicted_revenue = np.mean(y) * 3 if len(y) > 0 else 0

    # 3. Add Pipeline (Weighted) if requested
    pipeline_value = 0
    if include_pipeline:
        pipeline_projects = db.query(models.Project).filter(
            models.Project.user_id == user_id,
            models.Project.status.in_(['active', 'pipeline'])
        ).all()
        
        for proj in pipeline_projects:
            # Weight by probability
            val = proj.contract_value * proj.exchange_rate * proj.probability_score
            pipeline_value += val
            
        # Simplified: Assume pipeline revenue falls into Q+1
        predicted_revenue += pipeline_value

    # 4. Calculate Tax
    # Aggregate tax rules or use single bracket
    effective_tax_rate = user.tax_bracket_percent
    # logic to sum tax_rules if they exist could go here
    
    predicted_tax = predicted_revenue * (effective_tax_rate / 100.0)

    return {
        "forecasted_revenue_q1": round(predicted_revenue, 2),
        "predicted_tax_bill": round(predicted_tax, 2),
        "confidence_score": 0.85 # Placeholder, real score requires more stats
    }
