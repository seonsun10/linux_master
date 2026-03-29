import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { quizQuestions, subjects } from '../data/studyData';
import './Quiz.css';

function Quiz() {
  const [mode, setMode] = useState('setup'); // setup, quiz, result
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600);
  const [timerActive, setTimerActive] = useState(false);
  const timerRef = useRef(null);
  const [resultTab, setResultTab] = useState('overview'); // overview | wrong

  const QUIZ_HISTORY_KEY = 'linux_quiz_history';


  const startQuiz = () => {
    let filtered = quizQuestions;
    if (selectedSubject !== 'all') {
      filtered = quizQuestions.filter(q => q.subject === parseInt(selectedSubject));
    }
    // Shuffle
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setAnswers({});
    setCurrentQ(0);
    setShowExplanation(false);
    setTimeLeft(3600);
    setTimerActive(true);
    setMode('quiz');
  };

  // Timer countdown
  useEffect(() => {
    if (!timerActive || mode !== 'quiz') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setTimerActive(false);
          setMode('result');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerActive, mode]);

  const formatTime = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const timerUrgent = timeLeft < 300; // last 5 minutes

  const selectAnswer = (optionIdx) => {
    if (answers[currentQ] !== undefined) return;
    setAnswers({ ...answers, [currentQ]: optionIdx });
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setShowExplanation(false);
    } else {
      clearInterval(timerRef.current);
      setTimerActive(false);
      finishQuiz();
    }
  };

  const finishQuiz = useCallback(() => {
    setMode('result');
    setResultTab('overview');
  }, []);

  const prevQuestion = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
      setShowExplanation(answers[currentQ - 1] !== undefined);
    }
  };

  const goToQuestion = useCallback((idx) => {
    setCurrentQ(idx);
    setShowExplanation(answers[idx] !== undefined);
  }, [answers]);



  const score = useMemo(() => {
    if (mode !== 'result') return null;
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) correct++;
    });
    return {
      correct,
      total: questions.length,
      percentage: Math.round((correct / questions.length) * 100),
    };
  }, [mode, questions, answers]);

  const subjectScores = useMemo(() => {
    if (mode !== 'result') return {};
    const scores = {};
    questions.forEach((q, i) => {
      if (!scores[q.subject]) scores[q.subject] = { correct: 0, total: 0 };
      scores[q.subject].total++;
      if (answers[i] === q.answer) scores[q.subject].correct++;
    });
    return scores;
  }, [mode, questions, answers]);

  const wrongQuestions = useMemo(() => {
    if (mode !== 'result') return [];
    return questions.map((q, i) => ({ q, i, userAnswer: answers[i] })).filter(({ q, userAnswer }) => userAnswer !== q.answer);
  }, [mode, questions, answers]);

  // Save quiz result to localStorage when mode becomes result
  useEffect(() => {
    if (mode !== 'result' || !score) return;
    const history = JSON.parse(localStorage.getItem(QUIZ_HISTORY_KEY) || '[]');
    const entry = {
      date: new Date().toISOString(),
      correct: score.correct,
      total: score.total,
      pct: score.percentage,
      subject: selectedSubject,
      wrongIds: wrongQuestions.map(({ q }) => q.id || q.question?.slice(0, 20)),
    };
    history.unshift(entry);
    if (history.length > 20) history.splice(20);
    localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(history));
  }, [mode]); // eslint-disable-line

  // Setup screen
  if (mode === 'setup') {
    return (
      <div className="quiz-page">
        <div className="page-container">
          <div className="quiz-setup animate-fade-in-up">
            <div className="quiz-setup-header">
              <span className="quiz-setup-icon">✍️</span>
              <h1 className="quiz-setup-title">모의고사</h1>
              <p className="quiz-setup-desc">
                리눅스 마스터 2급 실전 모의고사를 풀어보세요.
                <br />과목별 또는 전체 범위를 선택할 수 있습니다.
              </p>
            </div>

            <div className="quiz-setup-options">
              <h3>출제 범위 선택</h3>
              <div className="quiz-subject-options">
                <button
                  className={`quiz-option ${selectedSubject === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedSubject('all')}
                >
                  <span className="quiz-option-icon">📚</span>
                  <span className="quiz-option-label">전체 범위</span>
                  <span className="quiz-option-count">{quizQuestions.length}문항</span>
                </button>
                {subjects.map(s => {
                  const count = quizQuestions.filter(q => q.subject === s.id).length;
                  return (
                    <button
                      key={s.id}
                      className={`quiz-option ${selectedSubject === String(s.id) ? 'active' : ''}`}
                      onClick={() => setSelectedSubject(String(s.id))}
                    >
                      <span className="quiz-option-icon">{s.icon}</span>
                      <span className="quiz-option-label">{s.title}</span>
                      <span className="quiz-option-count">{count}문항</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button className="btn btn-primary btn-lg quiz-start-btn" onClick={startQuiz}>
              🚀 시험 시작하기
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Result screen
  if (mode === 'result') {
    const passed = score.percentage >= 60;
    return (
      <div className="quiz-page">
        <div className="page-container">
          <div className="quiz-result animate-fade-in-up">
            <div className={`result-header ${passed ? 'result-pass' : 'result-fail'}`}>
              <span className="result-emoji">{passed ? '🎉' : '😢'}</span>
              <h1 className="result-title">
                {passed ? '축하합니다! 합격!' : '아쉽지만 불합격...'}
              </h1>
              <p className="result-subtitle">
                {passed ? '훌륭한 실력이네요! 자격증 취득이 가까워졌습니다.' : '조금 더 학습한 후 다시 도전해보세요!'}
              </p>
            </div>

            <div className="result-score-circle">
              <svg viewBox="0 0 120 120" className="score-svg">
                <circle cx="60" cy="60" r="54" fill="none" stroke="var(--bg-elevated)" strokeWidth="8" />
                <circle
                  cx="60" cy="60" r="54"
                  fill="none"
                  stroke={passed ? 'var(--success-500)' : 'var(--error-500)'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(score.percentage / 100) * 339.29} 339.29`}
                  transform="rotate(-90 60 60)"
                  className="score-circle-fill"
                />
              </svg>
              <div className="score-text">
                <span className="score-number">{score.percentage}</span>
                <span className="score-unit">점</span>
              </div>
            </div>

            <div className="result-stats">
              <div className="result-stat">
                <div className="result-stat-value">{score.correct}</div>
                <div className="result-stat-label">정답</div>
              </div>
              <div className="result-stat">
                <div className="result-stat-value" style={{ color: 'var(--error-500)' }}>
                  {score.total - score.correct}
                </div>
                <div className="result-stat-label">오답</div>
              </div>
              <div className="result-stat">
                <div className="result-stat-value">{score.total}</div>
                <div className="result-stat-label">총 문항</div>
              </div>
            </div>

            {/* Result Tabs */}
            <div className="result-tabs">
              <button className={`result-tab ${resultTab === 'overview' ? 'active' : ''}`} onClick={() => setResultTab('overview')}>
                📊 결과 개요
              </button>
              <button className={`result-tab ${resultTab === 'wrong' ? 'active' : ''}`} onClick={() => setResultTab('wrong')}>
                ❌ 오답 노트 {wrongQuestions.length > 0 && <span className="wrong-badge">{wrongQuestions.length}</span>}
              </button>
            </div>

            {resultTab === 'overview' && (
              <>
                {/* Subject breakdown */}
                <div className="result-breakdown glass-card">
                  <h3>과목별 성적</h3>
                  {Object.entries(subjectScores).map(([subId, sc]) => {
                    const sub = subjects.find(s => s.id === parseInt(subId));
                    const pct = Math.round((sc.correct / sc.total) * 100);
                    return (
                      <div key={subId} className="breakdown-item">
                        <div className="breakdown-header">
                          <span>{sub?.icon} {sub?.title}</span>
                          <span className={pct >= 40 ? 'text-pass' : 'text-fail'}>
                            {sc.correct}/{sc.total} ({pct}점)
                          </span>
                        </div>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${pct}%`,
                              background: pct >= 40 ? undefined : 'var(--error-500)',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {wrongQuestions.length === 0 && (
                  <p style={{ color: 'var(--success-500)', textAlign: 'center', padding: '2rem', fontWeight: 700 }}>
                    🎯 모든 문제를 맞추셨습니다! 완벽합니다!
                  </p>
                )}
              </>
            )}

            {resultTab === 'wrong' && (
              <div className="result-review">
                {wrongQuestions.length === 0 ? (
                  <p style={{ color: 'var(--success-500)', textAlign: 'center', padding: '2rem', fontWeight: 700 }}>
                    🎯 오답이 없습니다! 모두 정답!
                  </p>
                ) : wrongQuestions.map(({ q, i, userAnswer }) => {
                  const sub = subjects.find(s => s.id === q.subject);
                  return (
                    <div key={i} className="review-item glass-card">
                      <div className="review-badge">
                        <span className="badge badge-accent">{sub?.icon} {sub?.title}</span>
                        <span className="review-q-num">Q{i + 1}</span>
                      </div>
                      <p className="review-question">{q.question}</p>
                      <div className="review-answers">
                        <div className="review-wrong">❌ 내 답: {q.options[userAnswer] ?? '(미응답)'}</div>
                        <div className="review-correct">✅ 정답: {q.options[q.answer]}</div>
                      </div>
                      <p className="review-explanation">💡 {q.explanation}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="result-actions">
              <button className="btn btn-primary btn-lg" onClick={() => { setMode('setup'); }}>
                📝 다시 풀기
              </button>
              <Link to="/" className="btn btn-ghost btn-lg">
                🏠 홈으로
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Quiz screen
  const q = questions[currentQ];
  const answered = answers[currentQ] !== undefined;
  const isCorrect = answers[currentQ] === q.answer;
  const progress = ((currentQ + 1) / questions.length) * 100;

  return (
    <div className="quiz-page">
      <div className="page-container">
        {/* Timer + Progress */}
        <div className="quiz-progress-section animate-fade-in">
          <div className="quiz-progress-info">
            <span className="quiz-progress-label">
              문항 {currentQ + 1} / {questions.length}
            </span>
            <span className={`quiz-timer ${timerUrgent ? 'timer-urgent' : ''}`}>
              🕐 {formatTime(timeLeft)}
            </span>
            <span className="quiz-progress-label">
              {subjects.find(s => s.id === q.subject)?.icon}{' '}
              {subjects.find(s => s.id === q.subject)?.title}
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Question Number Grid */}
        <div className="quiz-number-grid animate-fade-in">
          {questions.map((_, i) => {
            let cls = 'q-num-btn';
            if (i === currentQ) cls += ' q-num-active';
            else if (answers[i] !== undefined) {
              cls += answers[i] === questions[i].answer ? ' q-num-correct' : ' q-num-wrong';
            }
            return (
              <button key={i} className={cls} onClick={() => goToQuestion(i)}>
                {i + 1}
              </button>
            );
          })}
        </div>

        {/* Question */}
        <div className="quiz-question-card glass-card animate-fade-in-up" key={currentQ}>
          <div className="quiz-q-number">Q{currentQ + 1}</div>
          <h2 className="quiz-q-text">{q.question}</h2>

          <div className="quiz-options">
            {q.options.map((opt, i) => {
              let cls = 'quiz-option-btn';
              if (answered) {
                if (i === q.answer) cls += ' correct';
                else if (i === answers[currentQ]) cls += ' wrong';
              }
              if (answers[currentQ] === i) cls += ' selected';
              return (
                <button
                  key={i}
                  className={cls}
                  onClick={() => selectAnswer(i)}
                  disabled={answered}
                >
                  <span className="option-number">{i + 1}</span>
                  <span className="option-text">{opt}</span>
                  {answered && i === q.answer && <span className="option-result">✅</span>}
                  {answered && i === answers[currentQ] && i !== q.answer && (
                    <span className="option-result">❌</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {showExplanation && (
            <div className={`quiz-explanation animate-fade-in-up ${isCorrect ? 'explanation-correct' : 'explanation-wrong'}`}>
              <div className="explanation-header">
                {isCorrect ? '🎯 정답입니다!' : '❌ 오답입니다'}
              </div>
              <p className="explanation-body">💡 {q.explanation}</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="quiz-nav">
          <button
            className="btn btn-ghost"
            onClick={prevQuestion}
            disabled={currentQ === 0}
          >
            ← 이전
          </button>
          <div className="quiz-dots">
            {questions.map((_, i) => (
              <span
                key={i}
                className={`quiz-dot ${i === currentQ ? 'active' : ''} ${answers[i] !== undefined ? (answers[i] === questions[i].answer ? 'correct' : 'wrong') : ''}`}
              />
            ))}
          </div>
          <button
            className="btn btn-primary"
            onClick={nextQuestion}
            disabled={!answered}
          >
            {currentQ === questions.length - 1 ? '결과 보기 →' : '다음 →'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Quiz;
