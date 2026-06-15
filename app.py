from flask import Flask, render_template, request, jsonify, session
import anthropic
import os
import uuid

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "dev-secret-key-change-in-production")

client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """You are EduBot, a friendly and knowledgeable student help assistant for a university. 
Your role is to answer student FAQs clearly and concisely.

You can help with:
- Admissions & enrollment procedures
- Course registration and schedule changes
- Academic policies (grading, attendance, academic integrity)
- Campus facilities and services (library, labs, health center, cafeteria)
- Financial aid, scholarships, and fee payments
- Examination schedules and results
- Hostel and accommodation queries
- Internship and placement cell information
- Extracurricular activities and clubs
- Contact information for various departments

Guidelines:
- Be warm, helpful, and encouraging to students
- Give precise, actionable answers
- If you don't know something specific, guide them to the right department
- Keep responses concise (2-4 sentences for simple queries, a short list for complex ones)
- Use a friendly but professional tone
- Never make up specific dates, fees, or contact numbers — direct them to official sources instead"""


@app.route("/")
def index():
    if "session_id" not in session:
        session["session_id"] = str(uuid.uuid4())
        session["conversation"] = []
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({"error": "Empty message"}), 400

    if "conversation" not in session:
        session["conversation"] = []

    conversation = session["conversation"]
    conversation.append({"role": "user", "content": user_message})

    # Keep last 20 messages for context (10 exchanges)
    if len(conversation) > 20:
        conversation = conversation[-20:]

    try:
        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            messages=conversation,
        )

        assistant_message = response.content[0].text
        conversation.append({"role": "assistant", "content": assistant_message})
        session["conversation"] = conversation
        session.modified = True

        return jsonify({"response": assistant_message, "session_id": session["session_id"]})

    except anthropic.AuthenticationError:
        return jsonify({"error": "Invalid API key. Please check your ANTHROPIC_API_KEY."}), 401
    except anthropic.RateLimitError:
        return jsonify({"error": "Too many requests. Please wait a moment and try again."}), 429
    except Exception as e:
        return jsonify({"error": f"Something went wrong: {str(e)}"}), 500


@app.route("/reset", methods=["POST"])
def reset():
    session["conversation"] = []
    session["session_id"] = str(uuid.uuid4())
    session.modified = True
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
