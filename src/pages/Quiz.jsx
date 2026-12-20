import { useEffect, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBolt,
  FaCheck,
  FaClock,
  FaRedo,
  FaTrophy,
} from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import { aptitudeCategories, aptitudeQuestions } from "../data/aptitudeQuestions";
import "./Quiz.css";

const QUESTION_SECONDS = 30;
const difficulties = ["All levels", "Easy", "Medium", "Hard"];

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function Quiz() {
  const [category, setCategory] = useState(aptitudeCategories[0]);
  const [difficulty, setDifficulty] = useState("All levels");
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(QUESTION_SECONDS);
  const [phase, setPhase] = useState("setup");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (phase !== "playing" || submitted) return undefined;
    if (remainingSeconds === 0) return undefined;

    const timerId = window.setTimeout(
      () => {
        if (remainingSeconds === 1) {
          setRemainingSeconds(0);
          setSelectedAnswer(null);
          setSubmitted(true);
        } else {
          setRemainingSeconds((seconds) => seconds - 1);
        }
      },
      1000,
    );
    return () => window.clearTimeout(timerId);
  }, [phase, remainingSeconds, submitted]);

  const startQuiz = () => {
    const availableQuestions = aptitudeQuestions[category].filter(
      (item) => difficulty === "All levels" || item.difficulty === difficulty,
    );
    const nextQuestions = shuffle(availableQuestions);
    setQuizQuestions(nextQuestions);
    setAnswers(Array(nextQuestions.length).fill(null));
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setRemainingSeconds(QUESTION_SECONDS);
    setSubmitted(false);
    setPhase("playing");
  };

  const submitAnswer = () => {
    if (selectedAnswer === null || submitted) return;
    setAnswers((currentAnswers) =>
      currentAnswers.map((answer, index) =>
        index === questionIndex ? selectedAnswer : answer,
      ),
    );
    setSubmitted(true);
  };

  const goToNextQuestion = () => {
    if (questionIndex === quizQuestions.length - 1) {
      setPhase("results");
      return;
    }

    setQuestionIndex((currentIndex) => currentIndex + 1);
    setSelectedAnswer(null);
    setSubmitted(false);
    setRemainingSeconds(QUESTION_SECONDS);
  };

  const currentQuestion = quizQuestions[questionIndex];
  const attempted = answers.filter((answer) => answer !== null).length;
  const correct = answers.reduce(
    (total, answer, index) =>
      total + (answer === quizQuestions[index]?.answer ? 1 : 0),
    0,
  );
  const wrong = attempted - correct;
  const score = quizQuestions.length
    ? Math.round((correct / quizQuestions.length) * 100)
    : 0;
  const timerPercent = (remainingSeconds / QUESTION_SECONDS) * 100;
  const matchingQuestionCount = aptitudeQuestions[category].filter(
    (item) => difficulty === "All levels" || item.difficulty === difficulty,
  ).length;
  const performanceMessage =
    score >= 80
      ? "Excellent work! You are building strong exam-ready skills."
      : score >= 50
        ? "Good progress. Review the explanations and keep practicing."
        : "Every attempt is a learning opportunity. Review the answers and try again.";

  return (
    <DashboardLayout activeMenu="Aptitude Quiz">
      <div className="aptitude-quiz">
        <header className="aptitude-heading">
          <div className="aptitude-heading-icon">
            <FaBolt aria-hidden="true" />
          </div>
          <div>
            <p className="aptitude-eyebrow">PLACEMENT PRACTICE</p>
            <h1>Aptitude Quiz</h1>
            <p className="aptitude-subtitle">
              Build confidence for campus recruitment and competitive exams.
            </p>
          </div>
        </header>

        {phase === "setup" && (
          <section className="quiz-setup-card">
            <div className="quiz-section-heading">
              <div>
                <h2>Set up your practice</h2>
                <p>Choose a category and difficulty to get started.</p>
              </div>
              <span className="question-bank-count">
                {Object.values(aptitudeQuestions).reduce(
                  (total, questions) => total + questions.length,
                  0,
                )}{" "}
                questions
              </span>
            </div>

            <fieldset className="quiz-fieldset">
              <legend>Choose a category</legend>
              <div className="category-options">
                {aptitudeCategories.map((item, index) => (
                  <button
                    className={`category-option ${category === item ? "selected" : ""}`}
                    key={item}
                    onClick={() => setCategory(item)}
                    type="button"
                    aria-pressed={category === item}
                  >
                    <span className="category-option-number">0{index + 1}</span>
                    <span className="category-option-name">{item}</span>
                    <span className="category-option-count">
                      {aptitudeQuestions[item].length} questions
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="quiz-fieldset difficulty-fieldset">
              <legend>Choose a difficulty</legend>
              <div className="difficulty-options">
                {difficulties.map((level) => (
                  <button
                    className={`difficulty-option ${difficulty === level ? "selected" : ""}`}
                    key={level}
                    onClick={() => setDifficulty(level)}
                    type="button"
                    aria-pressed={difficulty === level}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <p className="difficulty-note">
                {difficulty === "All levels"
                  ? `You will get ${matchingQuestionCount} questions in this category.`
                  : `You will get ${matchingQuestionCount} ${difficulty.toLowerCase()} questions.`}
                {" "}Each question has a 30-second timer.
              </p>
            </fieldset>

            <div className="quiz-setup-footer">
              <span><FaClock aria-hidden="true" /> 30 seconds per question</span>
              <button className="quiz-primary-button" onClick={startQuiz} type="button">
                Start quiz <FaArrowRight aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {phase === "playing" && currentQuestion && (
          <section className="quiz-question-card">
            <div className="quiz-progress-row">
              <button
                className="quiz-back-button"
                onClick={() => setPhase("setup")}
                type="button"
              >
                <FaArrowLeft aria-hidden="true" /> Exit quiz
              </button>
              <span className="quiz-question-count">
                Question {questionIndex + 1} <span>of {quizQuestions.length}</span>
              </span>
              <div className={`quiz-timer ${remainingSeconds <= 10 ? "urgent" : ""}`}>
                <FaClock aria-hidden="true" />
                <span>00:{String(remainingSeconds).padStart(2, "0")}</span>
              </div>
            </div>
            <div
              className="quiz-progress-track"
              role="progressbar"
              aria-label="Time remaining"
              aria-valuemin={0}
              aria-valuemax={QUESTION_SECONDS}
              aria-valuenow={remainingSeconds}
            >
              <span style={{ width: `${timerPercent}%` }} />
            </div>

            <div className="question-meta">
              <span>{category}</span>
              <span>{currentQuestion.topic}</span>
              <span className={`difficulty-badge ${currentQuestion.difficulty.toLowerCase()}`}>
                {currentQuestion.difficulty}
              </span>
            </div>
            <h2 className="quiz-question-prompt">{currentQuestion.prompt}</h2>

            <div className="quiz-answer-list">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrectOption = index === currentQuestion.answer;
                let optionClass = isSelected ? "selected" : "";
                if (submitted && isCorrectOption) optionClass = "correct";
                else if (submitted && isSelected) optionClass = "incorrect";

                return (
                  <button
                    className={`quiz-answer-option ${optionClass}`}
                    key={`${currentQuestion.prompt}-${option}`}
                    onClick={() => !submitted && setSelectedAnswer(index)}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={submitted}
                  >
                    <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
                    <span>{option}</span>
                    {submitted && isCorrectOption && <FaCheck aria-label="Correct answer" />}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div
                className={`answer-explanation ${selectedAnswer === currentQuestion.answer ? "success" : "review"}`}
                role="status"
              >
                <strong>
                  {selectedAnswer === null
                    ? "Time is up."
                    : selectedAnswer === currentQuestion.answer
                      ? "Correct answer!"
                      : "Not quite. Review the answer:"}
                </strong>
                <p>{currentQuestion.explanation}</p>
              </div>
            )}

            <div className="quiz-question-footer">
              <span>{submitted ? "Answer submitted" : "Select one answer to continue"}</span>
              {submitted ? (
                <button className="quiz-primary-button" onClick={goToNextQuestion} type="button">
                  {questionIndex === quizQuestions.length - 1 ? "View results" : "Next question"}
                  <FaArrowRight aria-hidden="true" />
                </button>
              ) : (
                <button
                  className="quiz-primary-button"
                  onClick={submitAnswer}
                  type="button"
                  disabled={selectedAnswer === null}
                >
                  Submit answer <FaCheck aria-hidden="true" />
                </button>
              )}
            </div>
          </section>
        )}

        {phase === "results" && (
          <section className="quiz-results-card">
            <div className="results-intro">
              <div className="results-trophy"><FaTrophy aria-hidden="true" /></div>
              <p className="aptitude-eyebrow">PRACTICE COMPLETE</p>
              <h2>Your results</h2>
              <p>{performanceMessage}</p>
            </div>

            <div className="results-score">
              <strong>{score}%</strong>
              <span>Final score</span>
            </div>

            <div className="results-stats">
              <div><span>Total questions</span><strong>{quizQuestions.length}</strong></div>
              <div><span>Attempted</span><strong>{attempted}</strong></div>
              <div><span>Correct answers</span><strong className="stat-correct">{correct}</strong></div>
              <div><span>Wrong answers</span><strong className="stat-wrong">{wrong}</strong></div>
              <div><span>Not answered</span><strong>{quizQuestions.length - attempted}</strong></div>
            </div>

            <div className="results-actions">
              <button className="quiz-secondary-button" onClick={() => setPhase("setup")} type="button">
                Change settings
              </button>
              <button className="quiz-primary-button" onClick={startQuiz} type="button">
                <FaRedo aria-hidden="true" /> Restart quiz
              </button>
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Quiz;
