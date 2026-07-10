"""
IBM watsonx.ai Service
Integrates with IBM Granite model for AI-powered scheduling recommendations.
"""

import os
import json
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import requests
from ibm_cloud_sdk_core.authenticators import IAMAuthenticator


# ─── AI Agent Instructions (editable without code changes) ───────────────────
AI_AGENT_INSTRUCTIONS = {
    "personality": "professional, empathetic, and efficient scheduling assistant",
    "tone": "friendly but professional",
    "scheduling_rules": {
        "max_daily_bookings_per_provider": 30,
        "default_appointment_duration_minutes": 30,
        "buffer_between_appointments_minutes": 5,
        "max_advance_booking_days": 60,
        "min_advance_booking_hours": 1,
        "emergency_booking_allowed": True,
        "allow_same_day_booking": True,
    },
    "priority_rules": {
        "emergency": 1,
        "elderly_senior": 2,
        "pregnant": 3,
        "disabled": 4,
        "regular": 5,
    },
    "reminder_style": "friendly",
    "cancellation_policy": "Cancellations must be made at least 2 hours before appointment",
    "late_arrival_policy": "More than 15 minutes late will result in appointment forfeiture",
    "business_rules": [
        "Double booking is strictly prohibited",
        "Break times are non-negotiable",
        "Holiday closures are automatically enforced",
        "Recurring appointments are limited to weekly or monthly",
    ],
    "recommendation_preferences": [
        "Prefer slots with lowest estimated waiting time",
        "Consider user's stated preferred time of day",
        "Avoid last slot of the day for complex procedures",
        "Distribute appointments evenly throughout the day",
    ],
}


def load_ai_instructions() -> Dict:
    """Load AI instructions from settings (falls back to defaults)"""
    try:
        from services.db_service import DBService
        settings = DBService.find_one('settings', {'type': 'ai_instructions'})
        if settings:
            return settings.get('instructions', AI_AGENT_INSTRUCTIONS)
    except Exception:
        pass
    return AI_AGENT_INSTRUCTIONS


class WatsonxService:
    """Wrapper for IBM watsonx.ai Granite model inference"""

    _token_cache: Optional[str]    = None
    _token_expiry: Optional[float] = None

    # ─── Token Management ────────────────────────────────────────────

    @classmethod
    def _get_iam_token(cls) -> str:
        """Fetch (and cache) an IBM Cloud IAM access token"""
        import time
        if cls._token_cache and cls._token_expiry and time.time() < cls._token_expiry:
            return cls._token_cache

        api_key = os.getenv('WATSONX_API_KEY')
        if not api_key:
            raise EnvironmentError("WATSONX_API_KEY is not set")

        resp = requests.post(
            "https://iam.cloud.ibm.com/identity/token",
            data={
                "grant_type": "urn:ibm:params:oauth:grant-type:apikey",
                "apikey": api_key,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            timeout=30,
        )
        resp.raise_for_status()
        token_data = resp.json()
        cls._token_cache  = token_data["access_token"]
        cls._token_expiry = time.time() + token_data.get("expires_in", 3600) - 60
        return cls._token_cache

    # ─── Core Inference ──────────────────────────────────────────────

    @classmethod
    def generate(cls, prompt: str, max_tokens: int = 600, temperature: float = 0.3) -> str:
        """Send a prompt to Granite and return the generated text"""
        token      = cls._get_iam_token()
        project_id = os.getenv('WATSONX_PROJECT_ID')
        base_url   = os.getenv('WATSONX_URL', 'https://us-south.ml.cloud.ibm.com')
        model_id   = os.getenv('WATSONX_MODEL_ID', 'ibm/granite-13b-instruct-v2')

        if not project_id:
            raise EnvironmentError("WATSONX_PROJECT_ID is not set")

        payload = {
            "model_id": model_id,
            "input":    prompt,
            "parameters": {
                "decoding_method": "greedy",
                "max_new_tokens":  max_tokens,
                "min_new_tokens":  10,
                "temperature":     temperature,
                "repetition_penalty": 1.1,
                "stop_sequences": ["###", "Human:", "User:"],
            },
            "project_id": project_id,
        }

        resp = requests.post(
            f"{base_url}/ml/v1/text/generation?version=2023-05-29",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type":  "application/json",
                "Accept":        "application/json",
            },
            json=payload,
            timeout=60,
        )
        resp.raise_for_status()
        result = resp.json()
        return result["results"][0]["generated_text"].strip()

    # ─── Scheduling Recommendation ───────────────────────────────────

    @classmethod
    def recommend_slot(
        cls,
        provider_info: Dict,
        existing_appointments: List[Dict],
        available_slots: List[Dict],
        user_preferences: Dict,
        instructions: Optional[Dict] = None,
    ) -> Dict:
        """
        Ask Granite to recommend the best appointment slot.
        Returns: { recommended_slot, reasoning, alternatives, waiting_time_estimate }
        """
        instr = instructions or load_ai_instructions()

        prompt = f"""### Task: Intelligent Appointment Slot Recommendation

You are a {instr['personality']}.

### Provider Information:
- Name: {provider_info.get('name', 'Provider')}
- Category: {provider_info.get('category', 'General')}
- Average Appointment Duration: {instr['scheduling_rules']['default_appointment_duration_minutes']} minutes
- Working Hours: {provider_info.get('working_hours', '9:00 AM - 5:00 PM')}

### Existing Appointments Today ({len(existing_appointments)} booked):
{json.dumps([{
    'time': a.get('time'),
    'duration': a.get('duration_minutes', 30),
    'status': a.get('status')
} for a in existing_appointments[:10]], indent=2)}

### Available Time Slots:
{json.dumps(available_slots[:15], indent=2)}

### User Preferences:
- Preferred Time: {user_preferences.get('preferred_time', 'No preference')}
- Urgency: {user_preferences.get('urgency', 'normal')}
- Notes: {user_preferences.get('notes', 'None')}

### Scheduling Rules:
{json.dumps(instr['scheduling_rules'], indent=2)}

### Instructions:
Analyze the available slots and existing appointments. Select the BEST slot considering:
1. Minimum waiting time
2. Even distribution of appointments
3. User's preferred time
4. Buffer time between appointments

Respond ONLY in valid JSON format:
{{
  "recommended_slot": {{
    "time": "HH:MM AM/PM",
    "date": "YYYY-MM-DD",
    "slot_id": "slot_id_here"
  }},
  "reasoning": "One sentence explaining why this slot is recommended",
  "estimated_waiting_time_minutes": 10,
  "confidence_score": 0.92,
  "alternatives": [
    {{"time": "HH:MM AM/PM", "date": "YYYY-MM-DD", "slot_id": "alt1"}},
    {{"time": "HH:MM AM/PM", "date": "YYYY-MM-DD", "slot_id": "alt2"}}
  ],
  "busy_hours_warning": "none or description"
}}

### Response:"""

        try:
            raw = cls.generate(prompt, max_tokens=500)
            # Extract JSON block
            json_match = re.search(r'\{.*\}', raw, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
        except Exception as exc:
            print(f"[WatsonxService] recommend_slot error: {exc}")

        # Fallback: pick the first available slot
        if available_slots:
            slot = available_slots[0]
            return {
                "recommended_slot":             slot,
                "reasoning":                    "This is the earliest available slot based on provider schedule.",
                "estimated_waiting_time_minutes": 5,
                "confidence_score":             0.75,
                "alternatives":                 available_slots[1:3],
                "busy_hours_warning":           "none",
            }
        return {}

    # ─── Wait Time Prediction ────────────────────────────────────────

    @classmethod
    def predict_waiting_time(
        cls,
        provider_id: str,
        appointment_time: str,
        current_queue_size: int,
        avg_duration_minutes: int,
        late_arrival_rate: float = 0.15,
    ) -> Dict:
        """Predict estimated waiting time with a confidence score"""
        prompt = f"""### Task: Appointment Waiting Time Prediction

Predict the waiting time for an appointment.

### Data:
- Appointment Scheduled Time: {appointment_time}
- Current Queue Size: {current_queue_size} people ahead
- Average Appointment Duration: {avg_duration_minutes} minutes
- Late Arrival Rate: {late_arrival_rate * 100:.0f}%
- Provider Delay Factor: moderate

### Instructions:
Calculate realistic waiting time considering queue, duration, and delays.
Respond ONLY in valid JSON:
{{
  "estimated_waiting_minutes": 15,
  "confidence_score": 0.88,
  "factors": ["queue size", "average duration"],
  "message": "Natural language explanation for the user",
  "recommendation": "Arrive 5 minutes early"
}}

### Response:"""

        try:
            raw = cls.generate(prompt, max_tokens=300)
            json_match = re.search(r'\{.*\}', raw, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
        except Exception as exc:
            print(f"[WatsonxService] predict_waiting_time error: {exc}")

        # Algorithmic fallback
        base     = current_queue_size * avg_duration_minutes
        adjusted = base * (1 + late_arrival_rate * 0.5)
        return {
            "estimated_waiting_minutes": round(adjusted),
            "confidence_score":         0.70,
            "factors":                  ["queue size", "average duration", "late arrivals"],
            "message": f"Based on {current_queue_size} people ahead, expect approximately {round(adjusted)} minutes.",
            "recommendation": "Arrive 5-10 minutes early",
        }

    # ─── Conflict Detection ──────────────────────────────────────────

    @classmethod
    def detect_conflicts(
        cls,
        new_appointment: Dict,
        existing_appointments: List[Dict],
    ) -> Dict:
        """Detect scheduling conflicts and suggest alternatives"""
        prompt = f"""### Task: Appointment Conflict Detection

### New Appointment:
{json.dumps(new_appointment, indent=2)}

### Existing Appointments:
{json.dumps(existing_appointments[:20], indent=2)}

### Instructions:
Check if the new appointment conflicts with existing ones (time overlap, double booking, break time, etc.).
Respond ONLY in valid JSON:
{{
  "has_conflict": false,
  "conflict_type": "none or type description",
  "conflicting_appointment_id": null,
  "suggested_alternatives": [],
  "resolution_message": "Message to display to user"
}}

### Response:"""

        try:
            raw = cls.generate(prompt, max_tokens=350)
            json_match = re.search(r'\{.*\}', raw, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
        except Exception as exc:
            print(f"[WatsonxService] detect_conflicts error: {exc}")

        # Algorithmic fallback
        return cls._algorithmic_conflict_check(new_appointment, existing_appointments)

    @staticmethod
    def _algorithmic_conflict_check(new_apt: Dict, existing: List[Dict]) -> Dict:
        """Pure Python conflict checker as fallback"""
        try:
            from datetime import datetime as dt, timedelta

            new_start_str = f"{new_apt.get('date')} {new_apt.get('time')}"
            new_start     = dt.strptime(new_start_str, "%Y-%m-%d %H:%M")
            new_end       = new_start + timedelta(minutes=new_apt.get('duration_minutes', 30))

            for apt in existing:
                if apt.get('status') in ('cancelled', 'completed'):
                    continue
                try:
                    ex_start_str = f"{apt.get('date')} {apt.get('time')}"
                    ex_start     = dt.strptime(ex_start_str, "%Y-%m-%d %H:%M")
                    ex_end       = ex_start + timedelta(minutes=apt.get('duration_minutes', 30))

                    if new_start < ex_end and new_end > ex_start:
                        return {
                            "has_conflict":               True,
                            "conflict_type":              "time_overlap",
                            "conflicting_appointment_id": apt.get('_id'),
                            "suggested_alternatives":     [],
                            "resolution_message":         "This time slot overlaps with an existing appointment.",
                        }
                except (ValueError, TypeError):
                    continue
        except Exception:
            pass

        return {
            "has_conflict":               False,
            "conflict_type":              "none",
            "conflicting_appointment_id": None,
            "suggested_alternatives":     [],
            "resolution_message":         "No conflicts detected.",
        }

    # ─── Natural Language Summary ────────────────────────────────────

    @classmethod
    def generate_appointment_summary(cls, appointment: Dict) -> str:
        """Generate a human-friendly appointment confirmation message"""
        prompt = f"""### Task: Generate Appointment Confirmation Message

Generate a friendly, professional confirmation message for this appointment.

### Appointment Details:
{json.dumps(appointment, indent=2)}

### Instructions:
Write a warm, clear confirmation message in 2-3 sentences. Include date, time, provider, and any key reminders.
Start directly with the message (no labels or JSON).

### Response:"""

        try:
            return cls.generate(prompt, max_tokens=200)
        except Exception:
            return (
                f"Your appointment with {appointment.get('provider_name', 'the provider')} "
                f"is confirmed for {appointment.get('date')} at {appointment.get('time')}. "
                "Please arrive 10 minutes early and bring any required documents."
            )

    # ─── Analytics Insight ───────────────────────────────────────────

    @classmethod
    def generate_analytics_insight(cls, analytics_data: Dict) -> str:
        """Generate a natural language insight from dashboard analytics"""
        prompt = f"""### Task: Analytics Insight Generation

Analyze the appointment scheduling data and provide a short business insight.

### Data:
{json.dumps(analytics_data, indent=2)}

### Instructions:
Provide 2-3 actionable insights in plain English. Be specific and data-driven.

### Response:"""

        try:
            return cls.generate(prompt, max_tokens=300, temperature=0.5)
        except Exception:
            return "Analytics data processed. Review the charts for detailed trends."
