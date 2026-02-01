"""
Complete Demand Forecasting Demo
=================================

Demonstrates end-to-end demand forecasting pipeline:
1. Generate synthetic city data
2. Train ensemble model (Prophet + ARIMA + LSTM)
3. Generate forecasts
4. Validate accuracy

Author: Michael Robins
Date: January 31, 2026
"""

import numpy as np
import pandas as pd
import sys
import os

# Add src to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'src'))

from core.ensemble import EnsembleForecaster
from generate_city_data import CityDemandGenerator


def run_complete_demo(
    n_zones: int = 10,
    n_weeks: int = 8,
    forecast_horizon: int = 24,
    models: list = ['prophet', 'arima']
):
    """
    Run complete forecasting demo.

    Args:
        n_zones: Number of zones
        n_weeks: Number of weeks of historical data
        forecast_horizon: Hours to forecast ahead
        models: List of models to include in ensemble
    """
    print("=" * 70)
    print("DEMAND FORECASTING COMPLETE DEMO")
    print("=" * 70)
    print()

    # Step 1: Generate synthetic data
    print("STEP 1: Generating Synthetic City Data")
    print("-" * 70)

    generator = CityDemandGenerator(
        n_zones=n_zones,
        n_weeks=n_weeks,
        base_demand=100.0
    )

    df, metadata = generator.generate()

    print(f"\nDataset summary:")
    print(f"  Shape: {df.shape}")
    print(f"  Date range: {df['timestamp'].min()} to {df['timestamp'].max()}")
    print(f"  Zones: {df['zone_id'].nunique()}")
    print()

    # Step 2: Focus on single zone for demo
    print("STEP 2: Preparing Time Series for Zone 0")
    print("-" * 70)

    zone_data = df[df['zone_id'] == 'zone_000'].copy()
    zone_data = zone_data.sort_values('timestamp')

    y = zone_data['demand'].values
    dates = zone_data['timestamp'].values

    print(f"  Time series length: {len(y)}")
    print(f"  Mean demand: {y.mean():.2f}")
    print(f"  Std demand: {y.std():.2f}")
    print()

    # Step 3: Train-test split
    print("STEP 3: Train-Test Split")
    print("-" * 70)

    # Use last week as test set
    test_size = 7 * 24  # 1 week
    train_size = len(y) - test_size

    y_train = y[:train_size]
    y_test = y[train_size:]

    print(f"  Train size: {train_size} hours ({train_size // 24} days)")
    print(f"  Test size: {test_size} hours ({test_size // 24} days)")
    print()

    # Step 4: Train ensemble model
    print("STEP 4: Training Ensemble Model")
    print("-" * 70)

    ensemble = EnsembleForecaster(
        models=models,
        method='weighted_average',
        prophet_kwargs={'daily_seasonality': True, 'weekly_seasonality': True},
        arima_kwargs={'auto_arima': True, 'max_p': 3, 'max_q': 3}
    )

    # Create dataframe for Prophet
    train_df = pd.DataFrame({
        'ds': dates[:train_size],
        'y': y_train
    })

    ensemble.fit(data=train_df, validation_split=0.2)
    print()

    # Step 5: Generate forecasts
    print("STEP 5: Generating Forecasts")
    print("-" * 70)

    forecast = ensemble.predict(horizon=forecast_horizon, freq='H')

    print(f"  Forecast horizon: {forecast_horizon} hours")
    print(f"  Ensemble method: {forecast.method}")
    print(f"  Model weights: {forecast.model_weights}")
    print()

    # Step 6: Evaluate accuracy
    print("STEP 6: Evaluating Forecast Accuracy")
    print("-" * 70)

    # Compare against test set
    y_test_subset = y_test[:forecast_horizon]
    predictions = forecast.predictions

    # Calculate metrics
    mae = np.mean(np.abs(y_test_subset - predictions))
    mape = np.mean(np.abs((y_test_subset - predictions) / (y_test_subset + 1e-8))) * 100
    rmse = np.sqrt(np.mean((y_test_subset - predictions) ** 2))

    # Coverage (% of actuals within prediction intervals)
    within_interval = (
        (y_test_subset >= forecast.lower_bound) &
        (y_test_subset <= forecast.upper_bound)
    )
    coverage = np.mean(within_interval) * 100

    print(f"  MAE:  {mae:.2f}")
    print(f"  MAPE: {mape:.2f}%")
    print(f"  RMSE: {rmse:.2f}")
    print(f"  Coverage (90% PI): {coverage:.1f}%")
    print()

    # Step 7: Show sample predictions
    print("STEP 7: Sample Predictions")
    print("-" * 70)

    print(f"\n  {'Hour':<6} {'Actual':<10} {'Predicted':<12} {'Lower':<10} {'Upper':<10} {'Error':<8}")
    print(f"  {'-' * 58}")

    for i in range(min(10, forecast_horizon)):
        actual = y_test_subset[i]
        pred = predictions[i]
        lower = forecast.lower_bound[i]
        upper = forecast.upper_bound[i]
        error = actual - pred

        print(f"  {i+1:<6} {actual:<10.2f} {pred:<12.2f} {lower:<10.2f} {upper:<10.2f} {error:<8.2f}")

    print()

    # Step 8: Business insights
    print("STEP 8: Business Insights")
    print("-" * 70)

    # Peak demand hours
    peak_hours = np.argsort(predictions)[-3:]
    print(f"\n  Top 3 peak demand hours (next {forecast_horizon}h):")
    for rank, hour in enumerate(peak_hours[::-1], 1):
        print(f"    {rank}. Hour {hour+1}: {predictions[hour]:.2f} demand")

    # Average demand
    avg_predicted = np.mean(predictions)
    avg_actual_train = np.mean(y_train)

    print(f"\n  Average predicted demand: {avg_predicted:.2f}")
    print(f"  Average historical demand: {avg_actual_train:.2f}")
    print(f"  Trend: {((avg_predicted - avg_actual_train) / avg_actual_train * 100):+.1f}%")

    # Confidence
    avg_interval_width = np.mean(forecast.upper_bound - forecast.lower_bound)
    print(f"\n  Average prediction interval width: {avg_interval_width:.2f}")
    print(f"  Relative uncertainty: {(avg_interval_width / avg_predicted * 100):.1f}%")

    print()

    # Summary
    print("=" * 70)
    print("DEMO COMPLETE")
    print("=" * 70)

    print(f"\nResults Summary:")
    print(f"  Models used: {', '.join(models)}")
    print(f"  Forecast horizon: {forecast_horizon} hours")
    print(f"  Accuracy (MAPE): {mape:.2f}%")
    print(f"  Interval coverage: {coverage:.1f}%")
    print(f"  Ensemble weights: {forecast.model_weights}")

    if mape < 10:
        print(f"\n  ✓ EXCELLENT: MAPE < 10%")
    elif mape < 15:
        print(f"\n  ✓ GOOD: MAPE < 15%")
    elif mape < 20:
        print(f"\n  ⚠ FAIR: MAPE < 20%")
    else:
        print(f"\n  ✗ NEEDS IMPROVEMENT: MAPE > 20%")

    print()

    return ensemble, forecast, {
        'mae': mae,
        'mape': mape,
        'rmse': rmse,
        'coverage': coverage
    }


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description='Run demand forecasting demo')
    parser.add_argument('--zones', type=int, default=10, help='Number of zones')
    parser.add_argument('--weeks', type=int, default=8, help='Weeks of historical data')
    parser.add_argument('--horizon', type=int, default=24, help='Forecast horizon (hours)')
    parser.add_argument('--models', type=str, default='prophet,arima',
                       help='Comma-separated list of models (prophet,arima,lstm)')

    args = parser.parse_args()

    models = args.models.split(',')

    ensemble, forecast, metrics = run_complete_demo(
        n_zones=args.zones,
        n_weeks=args.weeks,
        forecast_horizon=args.horizon,
        models=models
    )
