import numpy as np
from typing import Dict, Any
from .imagery import ImageryService
import logging

logger = logging.getLogger(__name__)

class AnalysisService:
    """Land change detection and analysis"""
    
    imagery_service = ImageryService()
    
    @classmethod
    async def analyze_comparison(
        cls,
        image_a: np.ndarray,
        image_b: np.ndarray,
        confidence_threshold: float = 0.7
    ) -> Dict[str, Any]:
        """Complete analysis pipeline"""
        
        try:
            # Align images
            image_a_aligned, image_b_aligned = cls.imagery_service.align_images(image_a, image_b)
            
            # Calculate NDVI
            ndvi_a = cls.imagery_service.calculate_ndvi(image_a_aligned)
            ndvi_b = cls.imagery_service.calculate_ndvi(image_b_aligned)
            
            # Detect changes
            changes = cls.imagery_service.detect_changes(
                image_a_aligned, image_b_aligned, ndvi_a, ndvi_b
            )
            
            # Calculate confidence score (based on image quality and feature count)
            confidence = cls._calculate_confidence(image_a, image_b, changes)
            
            # Generate heatmap
            change_diff = ndvi_b - ndvi_a
            heatmap = cls.imagery_service.generate_heatmap(change_diff)
            
            return {
                'urban_growth_pct': changes['urban_growth_pct'],
                'vegetation_change_pct': changes['vegetation_change_pct'],
                'water_change_pct': changes['water_change_pct'],
                'bare_land_change_pct': changes['bare_land_change_pct'],
                'ndvi_before': float(ndvi_a.mean()),
                'ndvi_after': float(ndvi_b.mean()),
                'confidence_score': min(confidence, 1.0),
                'heatmap': heatmap,
                'change_metrics': {
                    'mean_image_diff': float(np.abs(image_a - image_b).mean()),
                    'std_ndvi_diff': float(np.std(ndvi_b - ndvi_a)),
                }
            }
        except Exception as e:
            logger.error(f"Error in analysis: {e}")
            raise
    
    @staticmethod
    def _calculate_confidence(
        image_a: np.ndarray,
        image_b: np.ndarray,
        changes: Dict[str, Any]
    ) -> float:
        """Calculate confidence score"""
        
        # Image quality scores
        contrast_a = np.std(image_a)
        contrast_b = np.std(image_b)
        quality_score = min((contrast_a + contrast_b) / 2 * 10, 1.0)
        
        # Change magnitude score
        total_change = sum(abs(v) for v in changes.values() if isinstance(v, (int, float)))
        change_score = min(total_change / 100, 1.0)
        
        # Combine scores
        confidence = (quality_score * 0.6 + change_score * 0.4)
        
        return float(np.clip(confidence, 0.5, 0.99))
