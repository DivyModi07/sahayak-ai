from pydantic import BaseModel
from typing import List, Optional
from agents.base import BaseAgent

class EligibilityInput(BaseModel):
    service_config: dict
    answers_so_far: dict

class EligibilityOutput(BaseModel):
    status: str # eligible, not_eligible, needs_more_info
    missing_questions: List[dict] = []
    reason: Optional[str] = None

class EligibilityAgent(BaseAgent):
    def __init__(self):
        super().__init__("Eligibility Agent", "Evaluates eligibility based on service rules.")

    def run(self, input_data: EligibilityInput, session_id: str = None) -> EligibilityOutput:
        rules = input_data.service_config.get("eligibility_rules", [])
        if not rules:
            return EligibilityOutput(status="not_eligible", reason="No rules defined.")
            
        answers = input_data.answers_so_far
        rules_dict = {q["question_key"]: q for q in rules}
        
        # Start with the first question
        current_q_key = rules[0]["question_key"]
        
        while current_q_key:
            question = rules_dict.get(current_q_key)
            if not question:
                break
                
            if current_q_key not in answers:
                # We need this answer
                return EligibilityOutput(
                    status="needs_more_info",
                    missing_questions=[question],
                    reason=question.get("question_text", "Please provide more information.")
                )
                
            ans = str(answers[current_q_key]).strip().lower()
            
            # Normalize boolean answers
            ans_bool = None
            if ans in ["yes", "y", "true", "1"]:
                ans_bool = True
            elif ans in ["no", "n", "false", "0"]:
                ans_bool = False
                
            next_q_key = None
            verdict_reached = False
            
            # Evaluate rules for this question
            for rule in question.get("rules", []):
                condition = rule["condition"]
                is_match = False
                
                if condition.startswith("=="):
                    val_str = condition.split("==")[1].strip().lower()
                    if val_str == "true":
                        is_match = (ans_bool is True)
                    elif val_str == "false":
                        is_match = (ans_bool is False)
                    else:
                        is_match = (ans == val_str)
                elif condition.startswith(">="):
                    try:
                        val = int(condition.split(">=")[1].strip())
                        is_match = (int(ans) >= val)
                    except:
                        pass
                elif condition.startswith("<"):
                    try:
                        val = int(condition.split("<")[1].strip())
                        is_match = (int(ans) < val)
                    except:
                        pass
                    
                if is_match:
                    if "verdict" in rule:
                        return EligibilityOutput(
                            status=rule["verdict"],
                            reason=rule.get("reason", "Verdict reached.")
                        )
                    if "next" in rule:
                        next_q_key = rule["next"]
                        verdict_reached = True
                        break
            
            if next_q_key:
                current_q_key = next_q_key
            elif not verdict_reached:
                # If no rule matched and no next step is defined
                # We clear the bad answer so they can try again
                return EligibilityOutput(
                    status="needs_more_info", 
                    missing_questions=[question],
                    reason="I'm sorry, I couldn't understand your answer. " + question.get("question_text", "")
                )
            else:
                break
                
        return EligibilityOutput(
            status="needs_more_info", 
            reason="Could not determine eligibility."
        )
