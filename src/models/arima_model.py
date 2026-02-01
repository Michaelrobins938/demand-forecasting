"""
ARIMA Time Series Model Wrapper
================================

Autoregressive Integrated Moving Average for short-term forecasting.

Features:
- Auto-ARIMA for parameter selection
- Seasonal ARIMA (SARIMA)
- Residual diagnostics
- Confidence intervals

Author: Michael Robins
Date: January 31, 2026
"""

import pandas as pd
import numpy as np
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.statespace.sarimax import SARIMAX
from statsmodels.tsa.stattools import adfuller, acf, pacf
from statsmodels.graphics.tsaplots import plot_acf, plot_pacf
from typing import Tuple, Optional
from dataclasses import dataclass
import warnings

warnings.filterwarnings('ignore')


@dataclass
class ARIMAForecast:
    """ARIMA forecast results."""
    predictions: np.ndarray
    lower_bound: np.ndarray
    upper_bound: np.ndarray
    residuals: np.ndarray


class ARIMAForecaster:
    """
    Wrapper for ARIMA time series forecasting.

    ARIMA(p,d,q) where:
    - p: Autoregressive order (lags)
    - d: Differencing order (stationarity)
    - q: Moving average order (MA terms)

    SARIMA(p,d,q)(P,D,Q,s) adds seasonal components:
    - P: Seasonal AR order
    - D: Seasonal differencing
    - Q: Seasonal MA order
    - s: Seasonality period (e.g., 24 for hourly data)

    Example:
        >>> model = ARIMAForecaster(order=(2,1,2))
        >>> model.fit(y_train)
        >>> forecast = model.predict(horizon=24)
    """

    def __init__(
        self,
        order: Tuple[int, int, int] = (1, 1, 1),
        seasonal_order: Optional[Tuple[int, int, int, int]] = None,
        auto_arima: bool = False,
        max_p: int = 5,
        max_d: int = 2,
        max_q: int = 5,
        confidence_level: float = 0.95
    ):
        """
        Initialize ARIMA forecaster.

        Args:
            order: (p, d, q) for ARIMA
            seasonal_order: (P, D, Q, s) for seasonal component
            auto_arima: Whether to automatically select best parameters
            max_p: Max AR order for auto-ARIMA
            max_d: Max differencing for auto-ARIMA
            max_q: Max MA order for auto-ARIMA
            confidence_level: Confidence level for intervals
        """
        self.order = order
        self.seasonal_order = seasonal_order
        self.auto_arima = auto_arima
        self.max_p = max_p
        self.max_d = max_d
        self.max_q = max_q
        self.confidence_level = confidence_level

        self.model = None
        self.fitted_model = None
        self.train_data = None

    def fit(self, y: np.ndarray) -> None:
        """
        Fit ARIMA model to historical data.

        Args:
            y: Time series values (1D array)
        """
        self.train_data = np.array(y)

        if self.auto_arima:
            # Simplified auto-ARIMA (grid search)
            best_aic = np.inf
            best_order = None

            for p in range(self.max_p + 1):
                for d in range(self.max_d + 1):
                    for q in range(self.max_q + 1):
                        try:
                            model = ARIMA(y, order=(p, d, q))
                            fitted = model.fit()

                            if fitted.aic < best_aic:
                                best_aic = fitted.aic
                                best_order = (p, d, q)
                        except:
                            continue

            self.order = best_order
            print(f"Auto-ARIMA selected: {self.order} (AIC: {best_aic:.2f})")

        # Fit final model
        if self.seasonal_order is not None:
            self.model = SARIMAX(
                y,
                order=self.order,
                seasonal_order=self.seasonal_order
            )
        else:
            self.model = ARIMA(y, order=self.order)

        self.fitted_model = self.model.fit()

    def predict(self, horizon: int) -> ARIMAForecast:
        """
        Generate forecasts for future periods.

        Args:
            horizon: Number of periods to forecast

        Returns:
            ARIMAForecast with predictions and intervals
        """
        if self.fitted_model is None:
            raise ValueError("Model not fitted. Call fit() first.")

        # Forecast
        forecast = self.fitted_model.get_forecast(steps=horizon)

        # Extract predictions and confidence intervals
        predictions = forecast.predicted_mean.values
        conf_int = forecast.conf_int(alpha=1 - self.confidence_level)

        lower_bound = conf_int.iloc[:, 0].values
        upper_bound = conf_int.iloc[:, 1].values

        # Residuals
        residuals = self.fitted_model.resid

        return ARIMAForecast(
            predictions=predictions,
            lower_bound=lower_bound,
            upper_bound=upper_bound,
            residuals=residuals
        )

    def check_stationarity(self, y: np.ndarray) -> Tuple[bool, float]:
        """
        Check if time series is stationary using ADF test.

        Args:
            y: Time series values

        Returns:
            Tuple of (is_stationary, p_value)
        """
        result = adfuller(y)
        adf_statistic = result[0]
        p_value = result[1]

        # Reject null hypothesis if p < 0.05 (stationary)
        is_stationary = p_value < 0.05

        return is_stationary, p_value

    def difference(self, y: np.ndarray, order: int = 1) -> np.ndarray:
        """
        Apply differencing to make series stationary.

        Args:
            y: Time series values
            order: Order of differencing (1, 2, etc.)

        Returns:
            Differenced series
        """
        differenced = np.diff(y, n=order)
        return differenced

    def get_aic(self) -> float:
        """Get Akaike Information Criterion (lower is better)."""
        if self.fitted_model is None:
            raise ValueError("Model not fitted.")
        return self.fitted_model.aic

    def get_bic(self) -> float:
        """Get Bayesian Information Criterion (lower is better)."""
        if self.fitted_model is None:
            raise ValueError("Model not fitted.")
        return self.fitted_model.bic

    def diagnostic_plots(self):
        """Generate diagnostic plots for residuals."""
        if self.fitted_model is None:
            raise ValueError("Model not fitted.")

        self.fitted_model.plot_diagnostics(figsize=(12, 8))

    def summary(self) -> str:
        """Get model summary statistics."""
        if self.fitted_model is None:
            raise ValueError("Model not fitted.")

        return str(self.fitted_model.summary())


def select_arima_order(
    y: np.ndarray,
    max_p: int = 5,
    max_d: int = 2,
    max_q: int = 5,
    criterion: str = 'aic'
) -> Tuple[int, int, int]:
    """
    Select optimal ARIMA order via grid search.

    Args:
        y: Time series values
        max_p: Maximum AR order
        max_d: Maximum differencing
        max_q: Maximum MA order
        criterion: 'aic' or 'bic'

    Returns:
        Optimal (p, d, q) order
    """
    best_score = np.inf
    best_order = None

    for p in range(max_p + 1):
        for d in range(max_d + 1):
            for q in range(max_q + 1):
                try:
                    model = ARIMA(y, order=(p, d, q))
                    fitted = model.fit()

                    score = fitted.aic if criterion == 'aic' else fitted.bic

                    if score < best_score:
                        best_score = score
                        best_order = (p, d, q)
                except:
                    continue

    return best_order


if __name__ == "__main__":
    # Example usage
    np.random.seed(42)

    # Generate synthetic data (AR(2) process)
    n = 500
    y = np.zeros(n)
    y[0] = np.random.normal()
    y[1] = np.random.normal()

    for t in range(2, n):
        y[t] = 0.6 * y[t-1] - 0.3 * y[t-2] + np.random.normal(0, 1)

    # Split train/test
    train_size = int(0.8 * n)
    y_train = y[:train_size]
    y_test = y[train_size:]

    print("Training ARIMA model...")
    model = ARIMAForecaster(
        order=(2, 0, 0),
        auto_arima=False
    )

    model.fit(y_train)

    print("\nModel Summary:")
    print(f"  AIC: {model.get_aic():.2f}")
    print(f"  BIC: {model.get_bic():.2f}")

    print("\nGenerating forecast...")
    forecast = model.predict(horizon=len(y_test))

    # Calculate accuracy
    mape = np.mean(np.abs((y_test - forecast.predictions) / y_test)) * 100
    print(f"\nTest MAPE: {mape:.2f}%")

    print(f"\nPredictions (first 10):")
    print(forecast.predictions[:10])

    print(f"\nConfidence intervals:")
    print(f"  Mean width: {np.mean(forecast.upper_bound - forecast.lower_bound):.2f}")

    # Check stationarity
    is_stationary, p_value = model.check_stationarity(y_train)
    print(f"\nStationarity test:")
    print(f"  Is stationary: {is_stationary}")
    print(f"  P-value: {p_value:.4f}")
