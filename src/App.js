import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [playerName, setPlayerName] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const [difficulty, setDifficulty] = useState("easy");
  const [timer, setTimer] = useState(10);

  // Fetch questions
  useEffect(() => {
    fetch(
      `https://opentdb.com/api.php?amount=5&category=18&type=multiple&difficulty=${difficulty}`
    )
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.results.map((q) => ({
          question: q.question,
          correct: q.correct_answer,
          answers: [...q.incorrect_answers, q.correct_answer].sort(
            () => Math.random() - 0.5
          ),
        }));
        setQuestions(formatted);
      });
  }, [difficulty]);

  // Timer
  useEffect(() => {
    if (!showResult && questions.length > 0) {
      const countdown = setInterval(() => {
        setTimer((prev) => {
          if (prev === 1) {
            handleNext();
            return 10;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(countdown);
    }
  }, [questions, currentQuestion, showResult]);

  // Answer handling
  const handleAnswer = (answer) => {
    setSelectedAnswer(answer);
    if (answer === questions[currentQuestion].correct) {
      setScore((prev) => prev + 1);
    }
  };

  // Next question
  const handleNext = () => {
    setSelectedAnswer(null);
    setTimer(10);
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setShowResult(true);
    }
  };

  // New game
  const resetGame = () => {
    setScore(0);
    setCurrentQuestion(0);
    setShowResult(false);
    setSelectedAnswer(null);
    setTimer(10);
    setQuestions([]);
  };

  // Result saving to localStorage
  const saveScore = () => {
  if (!playerName.trim()) return alert("Kérlek, add meg a neved!");
  const newScore = { name: playerName.trim(), score };
  const current = JSON.parse(localStorage.getItem("leaderboard")) || [];
  const updated = [...current, newScore]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  setLeaderboard(updated);
  localStorage.setItem("leaderboard", JSON.stringify(updated));
  alert("Score saved!");
};


  // Leaderboard
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("leaderboard"));
    if (stored) setLeaderboard(stored);
  }, []);

  return (
    <div className="App">
      <h1>🎮 Trivia Battle</h1>

      {!showResult && questions.length === 0 && (
        <div>
          <h3>Select difficulty level:</h3>
          <select onChange={(e) => setDifficulty(e.target.value)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <button onClick={() => setDifficulty(difficulty)}>Start</button>
        </div>
      )}

      {!showResult && questions.length > 0 && (
        <div>
          <h2>
            Question {currentQuestion + 1}/{questions.length}
          </h2>
          <p dangerouslySetInnerHTML={{ __html: questions[currentQuestion].question }} />
          <p>⏱️ {timer} sec</p>
          <div className="answers">
            {questions[currentQuestion].answers.map((ans, i) => {
            const isCorrect = ans === questions[currentQuestion].correct;
            const isSelected = ans === selectedAnswer;
            let className = "answer";

            if (selectedAnswer) {
              if (isSelected && isCorrect) className += " correct";
              else if (isSelected && !isCorrect) className += " wrong";
              else if (!isSelected && isCorrect) className += " highlight-correct";
            }

            return (
            <button
              key={i}
              className={className}
              onClick={() => handleAnswer(ans)}
              disabled={!!selectedAnswer}
              dangerouslySetInnerHTML={{ __html: ans }}
            />
            );
      })}

          </div>

          {selectedAnswer && (
            <button onClick={handleNext}>Next question ➡️</button>
          )}
        </div>
      )}

      {showResult && (
        <div>
          <h2>🎉 Final Result: {score}/{questions.length}</h2>
          <input
            type="text"
            placeholder="Your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
          />
          <button onClick={saveScore}>Save score</button>
          <button onClick={resetGame}>New game 🔄</button>

          <h3>🏆 Top 5</h3>
          <ul>
            {leaderboard.map((item, index) => (
              <li key={index}>
                {item.name} – {item.score} pont
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
