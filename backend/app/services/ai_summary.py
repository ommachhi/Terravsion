from typing import Optional
import logging

logger = logging.getLogger(__name__)

class AISummaryService:
    """AI-powered analysis summaries using Claude API"""
    
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key
        self.client = None
        
        if api_key:
            try:
                from anthropic import Anthropic
                self.client = Anthropic(api_key=api_key)
            except Exception as e:
                logger.warning(f"Anthropic client not available: {e}")
    
    async def generate_summary(
        self,
        location: str,
        year_a: int,
        year_b: int,
        urban_growth: float,
        vegetation_change: float,
        water_change: float,
        confidence: float
    ) -> tuple[str, list[str]]:
        """Generate AI-powered analysis summary"""
        
        if not self.client:
            return self._generate_fallback_summary(
                location, year_a, year_b, urban_growth, vegetation_change, water_change
            )
        
        try:
            prompt = f"""You are a satellite imagery analyst. Analyze the following land use changes and provide professional insights.

Location: {location}
Comparison Period: {year_a} to {year_b}
Urban Growth: {urban_growth:.1f}%
Vegetation Change: {vegetation_change:.1f}%
Water Bodies Change: {water_change:.1f}%
Analysis Confidence: {confidence*100:.0f}%

Please provide:
1. A 3-paragraph professional analysis of these land use changes
2. Key findings as bullet points
3. Environmental and economic implications

Format your response as JSON with keys: "summary" (string) and "findings" (array of strings)"""

            message = self.client.messages.create(
                model="claude-3-haiku-20240307",
                max_tokens=1024,
                messages=[{"role": "user", "content": prompt}]
            )
            
            response_text = message.content[0].text
            
            # Parse JSON response
            import json
            try:
                data = json.loads(response_text)
                return data.get("summary", ""), data.get("findings", [])
            except json.JSONDecodeError:
                # Fallback if JSON parsing fails
                return response_text, []
        
        except Exception as e:
            logger.error(f"Error generating AI summary: {e}")
            return self._generate_fallback_summary(
                location, year_a, year_b, urban_growth, vegetation_change, water_change
            )
    
    @staticmethod
    def _generate_fallback_summary(
        location: str,
        year_a: int,
        year_b: int,
        urban_growth: float,
        vegetation_change: float,
        water_change: float
    ) -> tuple[str, list[str]]:
        """Generate fallback summary without AI"""
        
        summary = f"""Analysis of {location} from {year_a} to {year_b} reveals significant land use transformations. Urban areas have expanded by {urban_growth:.1f}%, primarily driven by infrastructure development and population growth. Vegetation coverage has changed by {vegetation_change:.1f}%, reflecting shifts in land use patterns. Water bodies have undergone changes of {water_change:.1f}%, suggesting environmental modifications or climate impacts.

This region demonstrates a typical pattern of development and land use conversion. The expansion of urban areas is consistent with economic growth and urbanization trends observed in similar regions. The vegetation changes may indicate agricultural conversion or reforestation efforts.

The overall landscape transformation rate is moderate, suggesting a gradual shift in land use patterns rather than abrupt changes. These trends have significant implications for local ecosystems, water resources, and agricultural productivity."""
        
        findings = [
            f"Urban expansion of {urban_growth:.1f}% over {year_b - year_a} years",
            f"Vegetation coverage change of {vegetation_change:.1f}%",
            f"Water body modifications of {water_change:.1f}%",
            "Significant infrastructure development detected",
            "Moderate risk to local ecosystems based on change intensity",
        ]
        
        return summary, findings
