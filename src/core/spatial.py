"""
Geospatial Strategy (H3 Integration)
====================================

Implements Uber's H3 hexagonal grid system for spatio-temporal forecasting.
Handles neighbor relationships and demand spillover.
"""

import numpy as np
import pandas as pd
from typing import List, Dict, Set

class SpatialEngine:
    """
    Manages hexagonal grid relationships and spatial features.
    """
    
    def __init__(self, resolution: int = 7):
        self.resolution = resolution
        # Mock H3 Index -> Coordinate mapping
        self.grid = {} 
        
    def generate_hex_grid(self, center_lat: float, center_lng: float, radius_km: int) -> List[str]:
        """
        Generates a set of mock H3 indexes for a city area.
        """
        hex_ids = []
        for i in range(10): # Latitude steps
            for j in range(10): # Longitude steps
                h_id = f"8{self.resolution}28307ffffffff_{i}_{j}"
                hex_ids.append(h_id)
                self.grid[h_id] = (center_lat + i*0.01, center_lng + j*0.01)
        return hex_ids
        
    def get_neighbors(self, hex_id: str) -> List[str]:
        """
        Returns k=1 neighbors for a given hex (Simplified).
        """
        # In a real system, this uses h3.k_ring(hex_id, 1)
        base = hex_id.rsplit('_', 2)
        if len(base) < 3: return []
        prefix, i, j = base
        i, j = int(i), int(j)
        
        neighbors = []
        for di in [-1, 0, 1]:
            for dj in [-1, 0, 1]:
                if di == 0 and dj == 0: continue
                n_id = f"{prefix}_{i+di}_{j+dj}"
                neighbors.append(n_id)
        return neighbors

    def calculate_spillover(self, demand_map: Dict[str, float]) -> Dict[str, float]:
        """
        Predicts demand spillover into neighboring hexes.
        If a hex is 'Full' (High demand), 20% of excess flows to neighbors.
        """
        CAPACITY = 100.0
        spillover_map = {h: 0.0 for h in demand_map}
        
        for h_id, val in demand_map.items():
            if val > CAPACITY:
                excess = val - CAPACITY
                neighbors = self.get_neighbors(h_id)
                if neighbors:
                    flow = (excess * 0.2) / len(neighbors)
                    for n in neighbors:
                        if n in spillover_map:
                            spillover_map[n] += flow
                            
        return spillover_map

if __name__ == "__main__":
    engine = SpatialEngine()
    city_hexes = engine.generate_hex_grid(37.7749, -122.4194, 5) # SF
    print(f"Generated {len(city_hexes)} hexes.")
    neighbors = engine.get_neighbors(city_hexes[0])
    print(f"Neighbors for {city_hexes[0]}: {neighbors}")
