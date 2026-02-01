"""
LSTM Time Series Model
======================

Long Short-Term Memory neural network for complex pattern recognition.

Features:
- Sequence-to-sequence architecture
- Multi-step ahead forecasting
- Handles non-linear patterns
- Early stopping and regularization

Author: Michael Robins
Date: January 31, 2026
"""

import numpy as np
import pandas as pd
from typing import Tuple, Optional
from dataclasses import dataclass

try:
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers
    from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False
    print("Warning: TensorFlow not available. LSTM model will not work.")


@dataclass
class LSTMForecast:
    """LSTM forecast results."""
    predictions: np.ndarray
    lower_bound: Optional[np.ndarray] = None
    upper_bound: Optional[np.ndarray] = None


class LSTMForecaster:
    """
    LSTM time series forecaster.

    Architecture:
    - Input: Sequence of lookback timesteps
    - LSTM layers with dropout
    - Dense output layer
    - Forecasts multiple steps ahead

    Example:
        >>> model = LSTMForecaster(
        ...     lookback=24,
        ...     horizon=6,
        ...     hidden_units=[64, 32]
        ... )
        >>> model.fit(y_train)
        >>> forecast = model.predict(y_test[:24])
    """

    def __init__(
        self,
        lookback: int = 24,
        horizon: int = 1,
        hidden_units: list = [64, 32],
        dropout: float = 0.2,
        learning_rate: float = 0.001,
        batch_size: int = 32,
        epochs: int = 100,
        validation_split: float = 0.2,
        random_state: int = 42
    ):
        """
        Initialize LSTM forecaster.

        Args:
            lookback: Number of past timesteps to use as input
            horizon: Number of future timesteps to predict
            hidden_units: List of hidden layer sizes
            dropout: Dropout rate for regularization
            learning_rate: Adam optimizer learning rate
            batch_size: Training batch size
            epochs: Maximum training epochs
            validation_split: Fraction of data for validation
            random_state: Random seed
        """
        if not TENSORFLOW_AVAILABLE:
            raise ImportError("TensorFlow required for LSTM. Install: pip install tensorflow")

        self.lookback = lookback
        self.horizon = horizon
        self.hidden_units = hidden_units
        self.dropout = dropout
        self.learning_rate = learning_rate
        self.batch_size = batch_size
        self.epochs = epochs
        self.validation_split = validation_split
        self.random_state = random_state

        # Set random seeds
        np.random.seed(random_state)
        tf.random.set_seed(random_state)

        self.model = None
        self.scaler_mean = None
        self.scaler_std = None
        self.history = None

    def _normalize(self, y: np.ndarray) -> np.ndarray:
        """Normalize data to zero mean and unit variance."""
        self.scaler_mean = np.mean(y)
        self.scaler_std = np.std(y)

        return (y - self.scaler_mean) / (self.scaler_std + 1e-8)

    def _denormalize(self, y_scaled: np.ndarray) -> np.ndarray:
        """Reverse normalization."""
        return y_scaled * self.scaler_std + self.scaler_mean

    def _create_sequences(
        self,
        y: np.ndarray
    ) -> Tuple[np.ndarray, np.ndarray]:
        """
        Create input-output sequences for training.

        Args:
            y: Time series values

        Returns:
            Tuple of (X, y) where:
            - X: Input sequences of shape (samples, lookback, 1)
            - y: Output sequences of shape (samples, horizon)
        """
        X, y_out = [], []

        for i in range(len(y) - self.lookback - self.horizon + 1):
            X.append(y[i:i + self.lookback])
            y_out.append(y[i + self.lookback:i + self.lookback + self.horizon])

        X = np.array(X).reshape(-1, self.lookback, 1)
        y_out = np.array(y_out)

        return X, y_out

    def _build_model(self) -> keras.Model:
        """Build LSTM model architecture."""
        model = keras.Sequential()

        # Input layer
        model.add(layers.Input(shape=(self.lookback, 1)))

        # LSTM layers
        for i, units in enumerate(self.hidden_units):
            return_sequences = (i < len(self.hidden_units) - 1)

            model.add(layers.LSTM(
                units=units,
                return_sequences=return_sequences,
                dropout=self.dropout
            ))

        # Output layer
        model.add(layers.Dense(self.horizon))

        # Compile
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=self.learning_rate),
            loss='mse',
            metrics=['mae']
        )

        return model

    def fit(self, y: np.ndarray, verbose: int = 0) -> None:
        """
        Fit LSTM model to historical data.

        Args:
            y: Time series values (1D array)
            verbose: Verbosity level (0=silent, 1=progress bar, 2=one line per epoch)
        """
        # Normalize
        y_scaled = self._normalize(y)

        # Create sequences
        X, y_out = self._create_sequences(y_scaled)

        # Build model
        self.model = self._build_model()

        # Callbacks
        callbacks = [
            EarlyStopping(
                monitor='val_loss',
                patience=10,
                restore_best_weights=True
            ),
            ReduceLROnPlateau(
                monitor='val_loss',
                factor=0.5,
                patience=5,
                min_lr=1e-6
            )
        ]

        # Train
        self.history = self.model.fit(
            X, y_out,
            batch_size=self.batch_size,
            epochs=self.epochs,
            validation_split=self.validation_split,
            callbacks=callbacks,
            verbose=verbose
        )

    def predict(
        self,
        y_input: np.ndarray,
        n_samples: int = 1
    ) -> LSTMForecast:
        """
        Generate forecast given input sequence.

        Args:
            y_input: Input sequence of length `lookback`
            n_samples: Number of Monte Carlo samples for uncertainty (not implemented yet)

        Returns:
            LSTMForecast with predictions
        """
        if self.model is None:
            raise ValueError("Model not fitted. Call fit() first.")

        if len(y_input) < self.lookback:
            raise ValueError(f"Input must have at least {self.lookback} values")

        # Use last `lookback` values
        y_input = y_input[-self.lookback:]

        # Normalize
        y_scaled = (y_input - self.scaler_mean) / (self.scaler_std + 1e-8)

        # Reshape
        X = y_scaled.reshape(1, self.lookback, 1)

        # Predict
        y_pred_scaled = self.model.predict(X, verbose=0)[0]

        # Denormalize
        predictions = self._denormalize(y_pred_scaled)

        return LSTMForecast(
            predictions=predictions,
            lower_bound=None,  # Could add via Monte Carlo dropout
            upper_bound=None
        )

    def predict_iterative(
        self,
        y_input: np.ndarray,
        steps: int
    ) -> np.ndarray:
        """
        Generate multi-step forecast iteratively.

        Each prediction feeds back as input for the next step.

        Args:
            y_input: Initial input sequence
            steps: Number of steps to forecast

        Returns:
            Forecasted values
        """
        predictions = []
        current_input = y_input.copy()

        # If horizon > 1, predict in chunks
        n_iterations = int(np.ceil(steps / self.horizon))

        for _ in range(n_iterations):
            forecast = self.predict(current_input)
            predictions.extend(forecast.predictions)

            # Use predictions as next input
            current_input = np.concatenate([
                current_input[self.horizon:],
                forecast.predictions
            ])

        return np.array(predictions[:steps])

    def get_training_history(self) -> pd.DataFrame:
        """Get training history (loss, metrics)."""
        if self.history is None:
            raise ValueError("Model not fitted.")

        return pd.DataFrame(self.history.history)


def create_ensemble_prediction(
    predictions_list: list,
    weights: Optional[np.ndarray] = None
) -> np.ndarray:
    """
    Combine multiple LSTM predictions via weighted average.

    Args:
        predictions_list: List of prediction arrays
        weights: Optional weights (defaults to equal weighting)

    Returns:
        Ensemble prediction
    """
    predictions_array = np.array(predictions_list)

    if weights is None:
        weights = np.ones(len(predictions_list)) / len(predictions_list)

    weights = np.array(weights) / np.sum(weights)

    return np.sum(predictions_array * weights[:, None], axis=0)


if __name__ == "__main__":
    # Example usage
    if TENSORFLOW_AVAILABLE:
        np.random.seed(42)

        # Generate synthetic data
        n = 1000
        t = np.arange(n)
        y = 50 + 10 * np.sin(2 * np.pi * t / 50) + np.random.normal(0, 2, n)

        # Split train/test
        train_size = int(0.8 * n)
        y_train = y[:train_size]
        y_test = y[train_size:]

        print("Training LSTM model...")
        model = LSTMForecaster(
            lookback=24,
            horizon=6,
            hidden_units=[64, 32],
            epochs=50,
            batch_size=32
        )

        model.fit(y_train, verbose=1)

        print("\nGenerating forecast...")
        forecast = model.predict(y_train[-24:])

        print(f"\nPredictions (next {model.horizon} steps):")
        print(forecast.predictions)

        # Iterative multi-step
        print("\nIterative 24-step forecast...")
        iterative_forecast = model.predict_iterative(y_train[-24:], steps=24)
        print(f"  Mean: {iterative_forecast.mean():.2f}")
        print(f"  Std: {iterative_forecast.std():.2f}")

        # Training history
        history = model.get_training_history()
        print(f"\nFinal training loss: {history['loss'].iloc[-1]:.4f}")
        print(f"Final validation loss: {history['val_loss'].iloc[-1]:.4f}")
    else:
        print("TensorFlow not available. Skipping LSTM example.")
