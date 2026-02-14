from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import List, Optional
import anthropic

from app.core.config import settings
from app.core.security import get_current_user

router = APIRouter()

class GenerateTextRequest(BaseModel):
    target_keys: List[str]
    difficulty: str = "medium"

class GeneratedText(BaseModel):
    text: str
    target_keys: List[str]
    difficulty: str
    generated_at: str

class WeakKeyAnalysisRequest(BaseModel):
    weak_keys: Optional[List[str]] = None

@router.post("/generate-text", response_model=GeneratedText)
async def generate_practice_text(
    request: GenerateTextRequest,
    current_user: dict = Depends(get_current_user)
):
    """Generate AI practice text targeting specific weak keys."""
    from datetime import datetime
    
    if not settings.ANTHROPIC_API_KEY:
        # Return fallback text if no API key
        fallback_texts = {
            "easy": "The quick dog jumps over the lazy fox. Simple words help you practice typing.",
            "medium": "Practicing consistently helps improve your typing speed and accuracy over time.",
            "hard": "Sophisticated typing exercises challenge experienced practitioners with complex vocabulary.",
            "expert": "Meticulous examination of quintessential typographical exercises maximizes skill development.",
        }
        
        return GeneratedText(
            text=fallback_texts.get(request.difficulty, fallback_texts["medium"]),
            target_keys=request.target_keys,
            difficulty=request.difficulty,
            generated_at=datetime.utcnow().isoformat(),
        )
    
    try:
        client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        
        prompt = f"""Generate a typing practice paragraph that frequently uses these keys: {', '.join(request.target_keys)}.

Difficulty level: {request.difficulty}
- easy: Simple common words, short sentences
- medium: Regular vocabulary, moderate sentence complexity
- hard: Advanced vocabulary, complex sentences
- expert: Technical terms, sophisticated language

Requirements:
1. The text should be 2-3 sentences long (40-80 words)
2. Include the target keys ({', '.join(request.target_keys)}) as frequently as naturally possible
3. The text should make grammatical sense and be readable
4. Do not include any special formatting or quotation marks

Generate only the practice text, nothing else."""

        message = client.messages.create(
            model=settings.ANTHROPIC_MODEL,
            max_tokens=200,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        
        generated_text = message.content[0].text.strip()
        
        return GeneratedText(
            text=generated_text,
            target_keys=request.target_keys,
            difficulty=request.difficulty,
            generated_at=datetime.utcnow().isoformat(),
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate text: {str(e)}"
        )

@router.post("/analyze-weak-keys")
async def analyze_weak_keys(
    request: WeakKeyAnalysisRequest,
    current_user: dict = Depends(get_current_user)
):
    """Analyze weak keys and provide improvement recommendations."""
    from datetime import datetime
    
    weak_keys = request.weak_keys or []
    
    if not weak_keys:
        return {
            "keys": [],
            "patterns": [],
            "recommendations": [
                "Complete more typing sessions to identify weak areas",
                "Focus on consistent practice rather than speed",
            ],
            "practice_texts": [],
        }
    
    # Generate recommendations based on weak keys
    recommendations = []
    patterns = []
    
    # Common patterns
    if any(k in weak_keys for k in ['q', 'w', 'e', 'r', 't']):
        patterns.append("Top row keys")
        recommendations.append("Practice words with top row letters like 'quarter', 'writer', 'tower'")
    
    if any(k in weak_keys for k in ['z', 'x', 'c', 'v', 'b']):
        patterns.append("Bottom row keys")
        recommendations.append("Focus on reaching exercises for bottom row keys")
    
    if any(k in weak_keys for k in ['j', 'k', 'l', ';']):
        patterns.append("Right-hand home row")
        recommendations.append("Strengthen right hand positioning on home row")
    
    if any(k in weak_keys for k in ['a', 's', 'd', 'f']):
        patterns.append("Left-hand home row")
        recommendations.append("Ensure proper left hand placement")
    
    # Add general recommendations
    recommendations.extend([
        f"Practice typing exercises focusing on: {', '.join(weak_keys)}",
        "Slow down and prioritize accuracy over speed",
        "Use the AI-generated practice texts targeting your weak keys",
    ])
    
    # Generate practice texts
    practice_texts = []
    
    return {
        "keys": weak_keys,
        "patterns": patterns,
        "recommendations": recommendations,
        "practice_texts": practice_texts,
        "analyzed_at": datetime.utcnow().isoformat(),
    }
