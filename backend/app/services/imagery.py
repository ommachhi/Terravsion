import cv2
import numpy as np
from typing import Tuple, Dict, Any
import logging

logger = logging.getLogger(__name__)

class ImageryService:
    """Image processing pipeline using OpenCV"""
    
    @staticmethod
    def normalize_image(image: np.ndarray) -> np.ndarray:
        """Normalize image pixel values to 0-1 range"""
        return image.astype(np.float32) / 255.0
    
    @staticmethod
    def align_images(image_a: np.ndarray, image_b: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """Align two images using feature matching"""
        try:
            # Convert to grayscale for feature detection
            gray_a = cv2.cvtColor((image_a * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
            gray_b = cv2.cvtColor((image_b * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
            
            # Detect and match features
            orb = cv2.ORB_create(nfeatures=5000)
            kp_a, des_a = orb.detectAndCompute(gray_a, None)
            kp_b, des_b = orb.detectAndCompute(gray_b, None)
            
            if des_a is None or des_b is None:
                logger.warning("Could not detect features in images")
                return image_a, image_b
            
            # Match features
            bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
            matches = bf.match(des_a, des_b)
            matches = sorted(matches, key=lambda x: x.distance)
            
            if len(matches) < 4:
                logger.warning("Not enough matches found")
                return image_a, image_b
            
            # Calculate homography
            src_pts = np.float32([kp_a[m.queryIdx].pt for m in matches]).reshape(-1, 1, 2)
            dst_pts = np.float32([kp_b[m.trainIdx].pt for m in matches]).reshape(-1, 1, 2)
            
            H, _ = cv2.findHomography(src_pts, dst_pts, cv2.RANSAC, 5.0)
            
            if H is None:
                logger.warning("Could not find homography")
                return image_a, image_b
            
            # Warp image_a to align with image_b
            h, w = image_b.shape[:2]
            image_a_warped = cv2.warpPerspective((image_a * 255).astype(np.uint8), H, (w, h))
            image_a_warped = image_a_warped.astype(np.float32) / 255.0
            
            return image_a_warped, image_b
        except Exception as e:
            logger.error(f"Error aligning images: {e}")
            return image_a, image_b
    
    @staticmethod
    def calculate_ndvi(image: np.ndarray) -> np.ndarray:
        """Calculate NDVI from image (Red and NIR bands)"""
        # Assuming image has at least 3 channels (RGB or more)
        # In real scenario with satellite data:
        # NIR = band 4 (Landsat), Red = band 1
        # NDVI = (NIR - Red) / (NIR + Red)
        
        if image.shape[2] < 3:
            return np.zeros(image.shape[:2])
        
        # Use Red (channel 0) and simple proxy for NIR
        red = image[:, :, 0].astype(np.float32)
        blue = image[:, :, 2].astype(np.float32)
        
        ndvi = (blue - red) / (blue + red + 1e-8)
        return np.clip(ndvi, -1, 1)
    
    @staticmethod
    def detect_changes(
        image_a: np.ndarray,
        image_b: np.ndarray,
        ndvi_a: np.ndarray,
        ndvi_b: np.ndarray
    ) -> Dict[str, Any]:
        """Detect land use changes between two images"""
        
        # Pixel-wise differences
        image_diff = np.abs(image_a - image_b).mean(axis=2)
        ndvi_diff = ndvi_b - ndvi_a
        
        # Classify changes
        urban_growth = float((image_diff > 0.3).sum() / image_diff.size * 100)
        vegetation_loss = float((ndvi_diff < -0.2).sum() / ndvi_diff.size * 100)
        water_change = float((image_b[:, :, 2] - image_a[:, :, 2] > 0.2).sum() / image_diff.size * 100)
        bare_land_change = float((image_diff < 0.1).sum() / image_diff.size * 100)
        
        return {
            'urban_growth_pct': urban_growth,
            'vegetation_change_pct': -vegetation_loss,
            'water_change_pct': water_change,
            'bare_land_change_pct': bare_land_change,
        }
    
    @staticmethod
    def generate_heatmap(change_map: np.ndarray) -> np.ndarray:
        """Generate RGB heatmap from change detection map"""
        # Normalize change map
        change_map = np.clip((change_map + 1) / 2, 0, 1)
        
        # Apply colormap: green (low) -> yellow -> red (high)
        heatmap = np.zeros((change_map.shape[0], change_map.shape[1], 3))
        
        # Green channel: high when change is low
        heatmap[:, :, 1] = 1 - change_map
        # Red channel: high when change is high
        heatmap[:, :, 0] = change_map
        
        return heatmap
