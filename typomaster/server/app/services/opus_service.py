"""
Anthropic Claude API integration for AI-powered text generation.
"""
from typing import List, Optional
import anthropic

from app.core.config import settings

class OpusService:
    """Service for interacting with Claude API."""
    
    def __init__(self):
        self.client = None
        if settings.ANTHROPIC_API_KEY:
            self.client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    
    async def generate_practice_text(
        self,
        target_keys: List[str],
        difficulty: str = "medium",
        word_count: int = 50,
    ) -> str:
        """Generate practice text targeting specific keys."""
        if not self.client:
            return self._get_fallback_text(target_keys, difficulty)
        
        try:
            prompt = self._build_practice_prompt(target_keys, difficulty, word_count)
            
            message = self.client.messages.create(
                model=settings.ANTHROPIC_MODEL,
                max_tokens=300,
                messages=[{"role": "user", "content": prompt}]
            )
            
            return message.content[0].text.strip()
        except Exception as e:
            print(f"Error generating text: {e}")
            return self._get_fallback_text(target_keys, difficulty)
    
    async def analyze_typing_patterns(
        self,
        weak_keys: List[str],
        error_patterns: List[dict],
    ) -> dict:
        """Analyze typing patterns and provide recommendations."""
        if not self.client:
            return self._get_fallback_analysis(weak_keys)
        
        try:
            prompt = self._build_analysis_prompt(weak_keys, error_patterns)
            
            message = self.client.messages.create(
                model=settings.ANTHROPIC_MODEL,
                max_tokens=500,
                messages=[{"role": "user", "content": prompt}]
            )
            
            # Parse response
            response_text = message.content[0].text.strip()
            
            return {
                "analysis": response_text,
                "weak_keys": weak_keys,
                "recommendations": self._extract_recommendations(response_text),
            }
        except Exception as e:
            print(f"Error analyzing patterns: {e}")
            return self._get_fallback_analysis(weak_keys)
    
    async def generate_drill_set(
        self,
        target_keys: List[str],
        count: int = 5,
    ) -> List[str]:
        """Generate a set of practice drills for specific keys."""
        if not self.client:
            return self._get_fallback_drills(target_keys)
        
        try:
            prompt = f"""Generate {count} short typing practice drills (1-2 sentences each) that heavily use these keys: {', '.join(target_keys)}

Requirements:
- Each drill should be a complete, grammatical sentence
- Focus on natural word combinations
- Include the target keys multiple times
- Vary sentence structure

Return only the drills, one per line, no numbering or extra text."""

            message = self.client.messages.create(
                model=settings.ANTHROPIC_MODEL,
                max_tokens=300,
                messages=[{"role": "user", "content": prompt}]
            )
            
            drills = message.content[0].text.strip().split('\n')
            return [d.strip() for d in drills if d.strip()][:count]
        except Exception as e:
            print(f"Error generating drills: {e}")
            return self._get_fallback_drills(target_keys)
    
    def _build_practice_prompt(
        self,
        target_keys: List[str],
        difficulty: str,
        word_count: int,
    ) -> str:
        """Build prompt for practice text generation."""
        difficulty_desc = {
            "easy": "simple common words, short sentences, basic vocabulary",
            "medium": "regular vocabulary, moderate sentence complexity",
            "hard": "advanced vocabulary, complex sentences, varied structure",
            "expert": "technical terms, sophisticated language, complex ideas",
        }
        
        return f"""Generate a typing practice paragraph approximately {word_count} words long.

Target keys to include frequently: {', '.join(target_keys)}
Difficulty: {difficulty} ({difficulty_desc.get(difficulty, 'moderate complexity')})

Requirements:
1. Include the target keys as frequently as naturally possible
2. Create coherent, meaningful sentences
3. Match the specified difficulty level
4. Do not include quotation marks or special formatting

Generate only the practice text, nothing else."""

    def _build_analysis_prompt(
        self,
        weak_keys: List[str],
        error_patterns: List[dict],
    ) -> str:
        """Build prompt for typing analysis."""
        pattern_desc = "\n".join([
            f"- Key '{p['key']}': {p['errors']} errors out of {p['attempts']} attempts"
            for p in error_patterns[:10]
        ])
        
        return f"""Analyze these typing error patterns and provide improvement recommendations:

Weak keys: {', '.join(weak_keys)}

Error patterns:
{pattern_desc}

Provide:
1. Brief analysis of the error patterns
2. Likely causes (finger positioning, hand placement, etc.)
3. 3-5 specific recommendations for improvement
4. Suggested practice exercises

Keep response concise and actionable."""

    def _get_fallback_text(self, target_keys: List[str], difficulty: str) -> str:
        """Return fallback text when API is unavailable."""
        fallback_texts = {
            "easy": "The quick brown fox jumps over the lazy dog. Simple words help build typing skills.",
            "medium": "Practice makes perfect when learning to type. Focus on accuracy before speed.",
            "hard": "Sophisticated typing exercises challenge experienced practitioners significantly.",
            "expert": "Meticulous examination of quintessential typographical patterns maximizes skill.",
        }
        return fallback_texts.get(difficulty, fallback_texts["medium"])
    
    def _get_fallback_analysis(self, weak_keys: List[str]) -> dict:
        """Return fallback analysis when API is unavailable."""
        return {
            "analysis": f"Analysis shows weakness in keys: {', '.join(weak_keys)}",
            "weak_keys": weak_keys,
            "recommendations": [
                f"Practice typing exercises focusing on: {', '.join(weak_keys)}",
                "Slow down and prioritize accuracy over speed",
                "Check your finger positioning on the home row",
                "Use targeted practice drills",
            ],
        }
    
    def _get_fallback_drills(self, target_keys: List[str]) -> List[str]:
        """Return fallback drills when API is unavailable."""
        return [
            "The quick brown fox jumps over the lazy dog.",
            "Pack my box with five dozen liquor jugs.",
            "How vexingly quick daft zebras jump.",
            "The five boxing wizards jump quickly.",
            "Sphinx of black quartz judge my vow.",
        ]
    
    def _extract_recommendations(self, text: str) -> List[str]:
        """Extract recommendations from analysis text."""
        # Simple extraction - look for numbered items or bullet points
        lines = text.split('\n')
        recommendations = []
        
        for line in lines:
            line = line.strip()
            # Look for numbered or bulleted items
            if line and (
                line[0].isdigit() or
                line.startswith('-') or
                line.startswith('•') or
                line.startswith('*')
            ):
                # Clean up the line
                clean = line.lstrip('0123456789.-•* ')
                if clean and len(clean) > 10:
                    recommendations.append(clean)
        
        return recommendations[:5] if recommendations else ["Practice regularly", "Focus on accuracy"]


# Singleton instance
opus_service = OpusService()
