"""
AI prompt templates for text generation and analysis.
"""

PRACTICE_TEXT_PROMPT = """Generate a typing practice paragraph for improving typing skills.

Target keys: {target_keys}
Difficulty: {difficulty}
Approximate length: {word_count} words

Difficulty levels:
- easy: Simple common words, short sentences, basic vocabulary
- medium: Regular vocabulary, moderate sentence complexity
- hard: Advanced vocabulary, complex sentences, varied structure
- expert: Technical terms, sophisticated language, complex ideas

Requirements:
1. Include the target keys frequently but naturally
2. Create coherent, meaningful content
3. Match the specified difficulty level
4. No special formatting or quotation marks

Generate only the practice text."""


WEAK_KEY_ANALYSIS_PROMPT = """Analyze the following typing error data and provide improvement recommendations.

User's weak keys: {weak_keys}

Error statistics:
{error_stats}

Please provide:
1. A brief analysis of the error patterns (2-3 sentences)
2. Likely causes (finger positioning, hand placement, timing)
3. 3-5 specific, actionable recommendations
4. Suggested practice exercises or drills

Keep the response concise and practical."""


DRILL_GENERATION_PROMPT = """Generate {count} short typing practice drills focusing on these keys: {target_keys}

Requirements:
- Each drill should be 1-2 complete sentences
- Include the target keys multiple times naturally
- Vary sentence structure and topics
- Use proper grammar and punctuation
- No numbering or bullet points

Return only the drills, one per line."""


CONSISTENCY_TIPS_PROMPT = """The user has the following typing statistics:
- Average WPM: {avg_wpm}
- WPM variance: {wpm_variance}
- Accuracy: {accuracy}%
- Main weak keys: {weak_keys}

Provide 3 specific tips to improve their typing consistency. Focus on:
1. Rhythm and pacing
2. Error recovery
3. Sustained performance

Keep each tip brief (1-2 sentences)."""


PERSONALIZED_FEEDBACK_PROMPT = """Provide personalized feedback for this typing session:

Session stats:
- WPM: {wpm}
- Accuracy: {accuracy}%
- Consistency score: {consistency}
- Most errors on keys: {error_keys}
- Duration: {duration} seconds

User's history:
- Average WPM: {avg_wpm}
- Best WPM: {best_wpm}
- Sessions completed: {total_sessions}

Provide:
1. Brief performance summary (1-2 sentences)
2. Comparison to their average
3. One specific area for improvement
4. Encouragement or acknowledgment

Keep response under 100 words."""


RACE_COMMENTARY_PROMPT = """Generate brief, encouraging commentary for a typing race.

Current situation:
- Player position: {position}/{total_players}
- Player progress: {progress}%
- Player WPM: {wpm}
- Leading player WPM: {leader_wpm}

Generate a short (1 sentence) encouraging message appropriate for:
- If leading: Celebrate but encourage focus
- If close behind: Motivate to push harder
- If falling behind: Encourage to keep going

Return only the commentary message."""


def format_prompt(template: str, **kwargs) -> str:
    """Format a prompt template with given values."""
    return template.format(**kwargs)


def build_practice_prompt(
    target_keys: list,
    difficulty: str = "medium",
    word_count: int = 50,
) -> str:
    """Build a practice text generation prompt."""
    return format_prompt(
        PRACTICE_TEXT_PROMPT,
        target_keys=", ".join(target_keys),
        difficulty=difficulty,
        word_count=word_count,
    )


def build_analysis_prompt(weak_keys: list, error_data: list) -> str:
    """Build a weak key analysis prompt."""
    error_stats = "\n".join([
        f"- {e['key']}: {e['errors']} errors / {e['total']} attempts ({e['rate']:.1%} error rate)"
        for e in error_data[:10]
    ])
    
    return format_prompt(
        WEAK_KEY_ANALYSIS_PROMPT,
        weak_keys=", ".join(weak_keys),
        error_stats=error_stats,
    )


def build_drill_prompt(target_keys: list, count: int = 5) -> str:
    """Build a drill generation prompt."""
    return format_prompt(
        DRILL_GENERATION_PROMPT,
        target_keys=", ".join(target_keys),
        count=count,
    )


def build_feedback_prompt(session_stats: dict, user_stats: dict) -> str:
    """Build a personalized feedback prompt."""
    return format_prompt(
        PERSONALIZED_FEEDBACK_PROMPT,
        wpm=session_stats.get("wpm", 0),
        accuracy=session_stats.get("accuracy", 0),
        consistency=session_stats.get("consistency", 0),
        error_keys=", ".join(session_stats.get("error_keys", [])[:5]),
        duration=session_stats.get("duration", 0),
        avg_wpm=user_stats.get("average_wpm", 0),
        best_wpm=user_stats.get("best_wpm", 0),
        total_sessions=user_stats.get("total_sessions", 0),
    )
