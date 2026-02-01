"""
Prophet Time Series Model Wrapper
==================================

Facebook Prophet for trend decomposition and seasonality modeling.

Features:
- Trend component (linear, logistic growth)
- Multiple seasonality (daily, weekly, yearly)
- Holiday effects
- Changepoint detection
- Automatic uncertainty intervals

Author: Michael Robins
Date: January 31, 2026
"""

import pandas as pd
import numpy as np
from prophet import Prophet
from typing import Optional, Dict, List
from dataclasses import dataclass
import warnings

warnings.filterwarnings('ignore')


@dataclass
class ProphetForecast:
    """Prophet forecast results."""
    timestamps: pd.DatetimeIndex
    predictions: np.ndarray
    lower_bound: np.ndarray
    upper_bound: np.ndarray
    trend: np.ndarray
    seasonality: Dict[str, np.ndarray]


class ProphetForecaster:
    """
    Wrapper for Facebook Prophet time series forecasting.

    Prophet decomposes time series into:
    - Trend: g(t) - growth over time
    - Seasonality: s(t) - periodic patterns
    - Holidays: h(t) - irregular events
    - Error: ε(t) - residual

    Formula: y(t) = g(t) + s(t) + h(t) + ε(t)

    Example:
        >>> model = ProphetForecaster(
        ...     seasonality_mode='multiplicative',
        ...     changepoint_prior_scale=0.05
        ... )
        >>> model.fit(df, date_col='ds', value_col='y')
        >>> forecast = model.predict(horizon=24)
    """

    def __init__(
        self,
        seasonality_mode: str = 'additive',
        changepoint_prior_scale: float = 0.05,
        seasonality_prior_scale: float = 10.0,
        holidays_prior_scale: float = 10.0,
        daily_seasonality: bool = True,
        weekly_seasonality: bool = True,
        yearly_seasonality: bool = True,
        interval_width: float = 0.95,
        growth: str = 'linear'
    ):
        """
        Initialize Prophet forecaster.

        Args:
            seasonality_mode: 'additive' or 'multiplicative'
            changepoint_prior_scale: Flexibility of trend (higher = more flexible)
            seasonality_prior_scale: Strength of seasonality
            holidays_prior_scale: Strength of holiday effects
            daily_seasonality: Enable daily patterns
            weekly_seasonality: Enable weekly patterns
            yearly_seasonality: Enable yearly patterns
            interval_width: Width of uncertainty intervals (0.80 = 80%)
            growth: 'linear' or 'logistic'
        """
        self.model = Prophet(
            seasonality_mode=seasonality_mode,
            changepoint_prior_scale=changepoint_prior_scale,
            seasonality_prior_scale=seasonality_prior_scale,
            holidays_prior_scale=holidays_prior_scale,
            daily_seasonality=daily_seasonality,
            weekly_seasonality=weekly_seasonality,
            yearly_seasonality=yearly_seasonality,
            interval_width=interval_width,
            growth=growth
        )

        self.fitted = False
        self.train_data = None

    def fit(
        self,
        data: pd.DataFrame,
        date_col: str = 'ds',
        value_col: str = 'y',
        holidays: Optional[pd.DataFrame] = None
    ) -> None:
        """
        Fit Prophet model to historical data.

        Args:
            data: Historical time series data
            date_col: Name of date column
            value_col: Name of value column
            holidays: Optional DataFrame with holiday dates and names
        """
        # Prepare data in Prophet format
        df = data[[date_col, value_col]].copy()
        df.columns = ['ds', 'y']

        # Ensure datetime
        df['ds'] = pd.to_datetime(df['ds'])

        # Add holidays if provided
        if holidays is not None:
            self.model.holidays = holidays

        # Fit model
        self.model.fit(df)
        self.fitted = True
        self.train_data = df

    def predict(
        self,
        horizon: int,
        freq: str = 'H',
        include_history: bool = False
    ) -> ProphetForecast:
        """
        Generate forecasts for future time periods.

        Args:
            horizon: Number of periods to forecast
            freq: Frequency ('H'=hourly, 'D'=daily, etc.)
            include_history: Whether to include historical predictions

        Returns:
            ProphetForecast with predictions and components
        """
        if not self.fitted:
            raise ValueError("Model not fitted. Call fit() first.")

        # Create future dataframe
        future = self.model.make_future_dataframe(
            periods=horizon,
            freq=freq,
            include_history=include_history
        )

        # Generate forecast
        forecast = self.model.predict(future)

        # Extract components
        if not include_history:
            forecast = forecast.tail(horizon)

        # Build result
        result = ProphetForecast(
            timestamps=pd.DatetimeIndex(forecast['ds']),
            predictions=forecast['yhat'].values,
            lower_bound=forecast['yhat_lower'].values,
            upper_bound=forecast['yhat_upper'].values,
            trend=forecast['trend'].values,
            seasonality={
                'weekly': forecast.get('weekly', np.zeros(len(forecast))),
                'yearly': forecast.get('yearly', np.zeros(len(forecast))),
                'daily': forecast.get('daily', np.zeros(len(forecast)))
            }
        )

        return result

    def add_seasonality(
        self,
        name: str,
        period: float,
        fourier_order: int
    ) -> None:
        """
        Add custom seasonality component.

        Args:
            name: Name of seasonality (e.g., 'monthly')
            period: Period in days (e.g., 30.5 for monthly)
            fourier_order: Number of Fourier terms (higher = more flexible)
        """
        self.model.add_seasonality(
            name=name,
            period=period,
            fourier_order=fourier_order
        )

    def get_components(self) -> pd.DataFrame:
        """
        Get trend and seasonality components.

        Returns:
            DataFrame with decomposed components
        """
        if not self.fitted:
            raise ValueError("Model not fitted.")

        # Predict on training data
        forecast = self.model.predict(self.train_data)

        return forecast[['ds', 'trend', 'weekly', 'yearly']]

    def plot_components(self):
        """Plot decomposed components (trend, seasonality)."""
        if not self.fitted:
            raise ValueError("Model not fitted.")

        self.model.plot_components(
            self.model.predict(self.train_data)
        )

    def detect_changepoints(self) -> pd.DataFrame:
        """
        Detect significant trend changepoints.

        Returns:
            DataFrame with changepoint dates and magnitudes
        """
        if not self.fitted:
            raise ValueError("Model not fitted.")

        changepoints = self.model.changepoints
        deltas = self.model.params['delta'].mean(axis=0)

        return pd.DataFrame({
            'changepoint': changepoints,
            'delta': deltas
        })


def create_holiday_calendar(
    country: str = 'US',
    years: List[int] = None
) -> pd.DataFrame:
    """
    Create holiday calendar for Prophet.

    Args:
        country: Country code ('US', 'UK', etc.)
        years: List of years to include

    Returns:
        DataFrame with holiday dates and names
    """
    if years is None:
        years = [2024, 2025, 2026]

    # Common US holidays (simplified)
    holidays = []

    for year in years:
        holidays.extend([
            {'ds': pd.Timestamp(f'{year}-01-01'), 'holiday': 'New Year'},
            {'ds': pd.Timestamp(f'{year}-07-04'), 'holiday': 'Independence Day'},
            {'ds': pd.Timestamp(f'{year}-12-25'), 'holiday': 'Christmas'},
            {'ds': pd.Timestamp(f'{year}-11-24'), 'holiday': 'Thanksgiving'},
        ])

    return pd.DataFrame(holidays)


if __name__ == "__main__":
    # Example usage
    import matplotlib.pyplot as plt

    # Generate synthetic data
    np.random.seed(42)
    dates = pd.date_range('2024-01-01', periods=365*24, freq='H')

    # Trend + seasonality + noise
    trend = np.linspace(100, 150, len(dates))
    daily = 20 * np.sin(2 * np.pi * np.arange(len(dates)) / 24)
    weekly = 10 * np.sin(2 * np.pi * np.arange(len(dates)) / (24*7))
    noise = np.random.normal(0, 5, len(dates))

    y = trend + daily + weekly + noise

    df = pd.DataFrame({'ds': dates, 'y': y})

    print("Training Prophet model...")
    model = ProphetForecaster(
        seasonality_mode='additive',
        daily_seasonality=True,
        weekly_seasonality=True
    )

    model.fit(df)

    print("Generating forecast...")
    forecast = model.predict(horizon=24*7, freq='H')  # 7 days ahead

    print(f"\nForecast Summary:")
    print(f"  Mean prediction: {forecast.predictions.mean():.2f}")
    print(f"  Std prediction: {forecast.predictions.std():.2f}")
    print(f"  Mean interval width: {(forecast.upper_bound - forecast.lower_bound).mean():.2f}")

    # Detect changepoints
    changepoints = model.detect_changepoints()
    print(f"\nDetected {len(changepoints)} changepoints")
    print(changepoints.head())
