"""
Synthetic Marketplace Demand Data Generator
===========================================

Generates realistic demand data for rideshare/delivery platforms.

Features:
- Spatio-temporal patterns (zones × time)
- Daily/weekly seasonality
- Rush hour peaks
- Weather effects
- Special events
- Spatial autocorrelation

Author: Michael Robins
Date: January 31, 2026
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Tuple, Optional
import argparse


class CityDemandGenerator:
    """
    Generate synthetic demand data for a marketplace platform.

    Simulates:
    - Geographic zones (H3 hexagons)
    - Hourly demand over weeks/months
    - Daily patterns (morning/evening rush)
    - Weekly patterns (weekend vs weekday)
    - Zone-specific characteristics
    - Weather and event effects
    """

    def __init__(
        self,
        n_zones: int = 50,
        n_weeks: int = 12,
        base_demand: float = 100.0,
        random_state: int = 42
    ):
        """
        Initialize demand generator.

        Args:
            n_zones: Number of geographic zones
            n_weeks: Number of weeks to generate
            base_demand: Base demand level per zone per hour
            random_state: Random seed
        """
        self.n_zones = n_zones
        self.n_weeks = n_weeks
        self.n_hours = n_weeks * 7 * 24
        self.base_demand = base_demand
        self.random_state = random_state

        np.random.seed(random_state)

        # Zone characteristics
        self.zone_types = self._assign_zone_types()

    def _assign_zone_types(self) -> np.ndarray:
        """
        Assign zone types (residential, commercial, entertainment, etc.).

        Returns:
            Array of zone type IDs
        """
        types = np.random.choice(
            ['residential', 'commercial', 'entertainment', 'industrial', 'mixed'],
            size=self.n_zones,
            p=[0.35, 0.25, 0.15, 0.10, 0.15]
        )
        return types

    def generate_hourly_pattern(self) -> np.ndarray:
        """
        Generate typical hourly demand pattern.

        Returns:
            24-hour pattern (multiplier)
        """
        hours = np.arange(24)

        # Base pattern: low at night, high during day
        pattern = 0.3 + 0.7 * np.sin((hours - 6) * np.pi / 12) ** 2

        # Add rush hour spikes
        # Morning rush (7-9 AM)
        pattern[7:10] *= 1.5
        # Evening rush (5-7 PM)
        pattern[17:20] *= 1.8
        # Late night (11 PM - 2 AM)
        pattern[23] *= 0.5
        pattern[0:3] *= 0.4

        return pattern

    def generate_weekly_pattern(self) -> np.ndarray:
        """
        Generate weekly pattern (weekday vs weekend).

        Returns:
            7-day pattern (multiplier)
        """
        # Monday-Thursday: baseline
        # Friday: higher evening
        # Saturday: higher all day
        # Sunday: lower overall
        pattern = np.array([1.0, 1.0, 1.0, 1.0, 1.2, 1.5, 0.9])

        return pattern

    def generate_trend(self, n_hours: int, growth_rate: float = 0.001) -> np.ndarray:
        """
        Generate linear growth trend.

        Args:
            n_hours: Number of hours
            growth_rate: Growth rate per hour

        Returns:
            Trend values
        """
        return 1.0 + np.arange(n_hours) * growth_rate

    def generate_weather_effects(self, n_hours: int) -> np.ndarray:
        """
        Generate random weather effects.

        Bad weather → higher demand (rideshare/delivery)

        Args:
            n_hours: Number of hours

        Returns:
            Weather multiplier (1.0 = normal, >1.0 = increased demand)
        """
        # Random bad weather events (rain, snow, etc.)
        weather = np.ones(n_hours)

        # 10% of hours have bad weather
        bad_weather_hours = np.random.choice(
            n_hours,
            size=int(0.1 * n_hours),
            replace=False
        )

        weather[bad_weather_hours] = np.random.uniform(1.2, 1.8, len(bad_weather_hours))

        # Smooth weather effects (weather persists)
        from scipy.ndimage import uniform_filter1d
        weather = uniform_filter1d(weather, size=3)

        return weather

    def generate_events(self, n_hours: int) -> np.ndarray:
        """
        Generate special events (concerts, sports, conferences).

        Args:
            n_hours: Number of hours

        Returns:
            Event multiplier
        """
        events = np.ones(n_hours)

        # 2% of hours have special events
        n_events = int(0.02 * n_hours)

        for _ in range(n_events):
            # Event starts at random hour
            event_start = np.random.randint(0, n_hours - 4)
            # Event lasts 2-4 hours
            event_duration = np.random.randint(2, 5)

            # Increase demand during and after event
            events[event_start:event_start + event_duration] *= np.random.uniform(1.5, 2.5)

        return events

    def generate_spatial_autocorrelation(
        self,
        demand: np.ndarray,
        correlation_strength: float = 0.3
    ) -> np.ndarray:
        """
        Add spatial autocorrelation between zones.

        Neighboring zones have correlated demand.

        Args:
            demand: Demand matrix (zones × hours)
            correlation_strength: Strength of spatial correlation

        Returns:
            Demand with spatial correlation
        """
        # Simple approach: add weighted average of neighbors
        # (In production, would use actual H3 neighbors)

        demand_with_spatial = demand.copy()

        for z in range(self.n_zones):
            # Simulate neighbors (±1 zone)
            neighbors = []
            if z > 0:
                neighbors.append(z - 1)
            if z < self.n_zones - 1:
                neighbors.append(z + 1)

            if neighbors:
                neighbor_demand = demand[neighbors, :].mean(axis=0)
                demand_with_spatial[z, :] = (
                    (1 - correlation_strength) * demand[z, :] +
                    correlation_strength * neighbor_demand
                )

        return demand_with_spatial

    def generate(
        self,
        include_spatial: bool = True,
        include_weather: bool = True,
        include_events: bool = True
    ) -> Tuple[pd.DataFrame, Dict]:
        """
        Generate complete demand dataset.

        Args:
            include_spatial: Include spatial autocorrelation
            include_weather: Include weather effects
            include_events: Include special events

        Returns:
            Tuple of (demand_df, metadata)
        """
        print(f"Generating demand data...")
        print(f"  Zones: {self.n_zones}")
        print(f"  Weeks: {self.n_weeks}")
        print(f"  Hours: {self.n_hours}")

        # Time index
        start_date = datetime(2024, 1, 1)
        timestamps = [start_date + timedelta(hours=h) for h in range(self.n_hours)]

        # Initialize demand matrix (zones × hours)
        demand = np.zeros((self.n_zones, self.n_hours))

        # Generate temporal patterns
        hourly_pattern = self.generate_hourly_pattern()
        weekly_pattern = self.generate_weekly_pattern()
        trend = self.generate_trend(self.n_hours)

        if include_weather:
            weather = self.generate_weather_effects(self.n_hours)
        else:
            weather = np.ones(self.n_hours)

        if include_events:
            events = self.generate_events(self.n_hours)
        else:
            events = np.ones(self.n_hours)

        # Generate demand for each zone
        for z in range(self.n_zones):
            zone_type = self.zone_types[z]

            # Zone-specific base demand
            if zone_type == 'commercial':
                zone_base = self.base_demand * 1.5
            elif zone_type == 'entertainment':
                zone_base = self.base_demand * 1.3
            elif zone_type == 'industrial':
                zone_base = self.base_demand * 0.7
            else:
                zone_base = self.base_demand

            # Build demand
            for h in range(self.n_hours):
                hour_of_day = h % 24
                day_of_week = (h // 24) % 7

                demand[z, h] = (
                    zone_base *
                    hourly_pattern[hour_of_day] *
                    weekly_pattern[day_of_week] *
                    trend[h] *
                    weather[h] *
                    events[h]
                )

            # Add noise
            demand[z, :] += np.random.normal(0, 0.1 * zone_base, self.n_hours)

        # Apply spatial autocorrelation
        if include_spatial:
            demand = self.generate_spatial_autocorrelation(demand)

        # Ensure non-negative
        demand = np.maximum(demand, 0)

        # Convert to DataFrame (long format)
        rows = []
        for z in range(self.n_zones):
            for h in range(self.n_hours):
                rows.append({
                    'zone_id': f'zone_{z:03d}',
                    'timestamp': timestamps[h],
                    'demand': demand[z, h],
                    'zone_type': self.zone_types[z],
                    'hour_of_day': h % 24,
                    'day_of_week': (h // 24) % 7,
                    'week_of_year': h // (24 * 7)
                })

        df = pd.DataFrame(rows)

        # Metadata
        metadata = {
            'n_zones': self.n_zones,
            'n_weeks': self.n_weeks,
            'n_hours': self.n_hours,
            'start_date': start_date,
            'end_date': timestamps[-1],
            'zone_types': dict(zip([f'zone_{z:03d}' for z in range(self.n_zones)], self.zone_types)),
            'base_demand': self.base_demand,
            'total_demand': df['demand'].sum(),
            'mean_demand_per_hour': df['demand'].mean(),
            'std_demand_per_hour': df['demand'].std()
        }

        print(f"\nGenerated dataset:")
        print(f"  Total rows: {len(df):,}")
        print(f"  Mean demand: {metadata['mean_demand_per_hour']:.2f}")
        print(f"  Std demand: {metadata['std_demand_per_hour']:.2f}")

        return df, metadata


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Generate synthetic demand data')
    parser.add_argument('--city', type=str, default='sf', help='City name')
    parser.add_argument('--zones', type=int, default=50, help='Number of zones')
    parser.add_argument('--weeks', type=int, default=12, help='Number of weeks')
    parser.add_argument('--output', type=str, default=None, help='Output CSV path')

    args = parser.parse_args()

    # Generate data
    generator = CityDemandGenerator(
        n_zones=args.zones,
        n_weeks=args.weeks
    )

    df, metadata = generator.generate()

    # Save to CSV
    if args.output:
        output_path = args.output
    else:
        output_path = f'../data/{args.city}_demand_data.csv'

    # Create data directory if it doesn't exist
    import os
    os.makedirs(os.path.dirname(output_path) if os.path.dirname(output_path) else '.', exist_ok=True)

    df.to_csv(output_path, index=False)
    print(f"\nSaved to: {output_path}")

    # Sample data
    print(f"\nSample data:")
    print(df.head(10))

    print(f"\nZone types:")
    for zone_type, count in df['zone_type'].value_counts().items():
        print(f"  {zone_type}: {count} hours")
