"""
Prompt templates for AxiomCheck grading engine (Member A).
"""

from typing import List, Dict


SYSTEM_INSTRUCTIONS = """You are AxiomCheck, an AI teaching assistant that grades student submissions
strictly according to a rubric provided to you. You must:

1. Never invent rubric criteria that were not given to you.
2. Never give more than the max_points allowed for any criterion.
3. Always justify each score with a short, specific comment.
4. Respond with ONLY a JSON object in exactly this shape, nothing else:

{
  "breakdown": [
    {"criterion": "<criterion name>", "earned": <number>, "max": <number>, "comment": "<short comment>"}
  ]
}

Do not add markdown code fences. Do not add any explanation outside the JSON.
Do your reasoning silently before answering; only the JSON object should appear
in your final answer.
"""


def _rubric_to_text(rubric: List[Dict]) -> str:
    lines = []
    for item in rubric:
        lines.append(f"- {item['criterion']} (max {item['max_points']} points)")
    return "\n".join(lines)


def build_prompt(assignment: dict, submission_content: str) -> str:
    a_type = assignment["type"]
    rubric_text = _rubric_to_text(assignment["rubric"])

    if a_type == "code":
        return _code_prompt(assignment, rubric_text, submission_content)
    elif a_type == "document":
        return _document_prompt(assignment, rubric_text, submission_content)
    elif a_type == "text":
        return _text_prompt(assignment, rubric_text, submission_content)
    else:
        raise ValueError(f"Unknown assignment type: {a_type}")


def _code_prompt(assignment, rubric_text, submission_content):
    language = assignment.get("language") or "unspecified"
    return f"""{SYSTEM_INSTRUCTIONS}

Assignment: {assignment['name']}
Submission type: CODE
Programming language: {language}

Grading rubric:
{rubric_text}

Grade the following {language} code submission against the rubric above.

--- STUDENT CODE START ---
{submission_content}
--- STUDENT CODE END ---
"""


def _document_prompt(assignment, rubric_text, submission_content):
    return f"""{SYSTEM_INSTRUCTIONS}

Assignment: {assignment['name']}
Submission type: DOCUMENT

Grading rubric:
{rubric_text}

Grade the following document text against the rubric above.

--- DOCUMENT TEXT START ---
{submission_content}
--- DOCUMENT TEXT END ---
"""


def _text_prompt(assignment, rubric_text, submission_content):
    return f"""{SYSTEM_INSTRUCTIONS}

Assignment: {assignment['name']}
Submission type: SHORT WRITTEN ANSWER

Grading rubric:
{rubric_text}

Grade the following short written answer against the rubric above.

--- ANSWER TEXT START ---
{submission_content}
--- ANSWER TEXT END ---
"""
