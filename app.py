from flask import Flask, render_template, jsonify
import json
import os

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LESSONS_PATH = os.path.join(BASE_DIR, "lessons.json")
QUIZ_PATH = os.path.join(BASE_DIR, "quiz.json")

def load_json(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []

@app.route("/")
def home():
    return render_template("home.html", active_page="home")

@app.route("/learn")
def learn():
    return render_template("learn.html", active_page="learn")

@app.route("/quiz")
def quiz():
    return render_template("quiz.html", active_page="quiz")

@app.route("/api/lessons")
def api_lessons():
    lessons = load_json(LESSONS_PATH)
    return jsonify(lessons)

@app.route("/api/quiz")
def api_quiz():
    quiz = load_json(QUIZ_PATH)
    return jsonify(quiz)

if __name__ == "__main__":
    app.run(debug=True)
