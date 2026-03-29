import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { subjects, quizQuestions, essentialCommands } from '../data/studyData';
import './Home.css';

const PROGRESS_KEY = 'linux_study_progress';
const EXAM_DATE_KEY = 'linux_exam_date';

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch { return {}; }
}

function Home() {
  const totalTopics = subjects.reduce((sum, s) => sum + s.topics.length, 0);
  const totalCommands = essentialCommands.reduce((sum, c) => sum + c.commands.length, 0);
  const [progress] = useState(loadProgress);
  const [examDate, setExamDate] = useState(() => localStorage.getItem(EXAM_DATE_KEY) || '');
  const [dDay, setDDay] = useState(null);
  const [showDateInput, setShowDateInput] = useState(false);

  useEffect(() => {
    if (!examDate) { setDDay(null); return; }
    const target = new Date(examDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    setDDay(diff);
  }, [examDate]);

  const handleExamDate = (e) => {
    const val = e.target.value;
    setExamDate(val);
    localStorage.setItem(EXAM_DATE_KEY, val);
    setShowDateInput(false);
  };

  const getSubjectProgress = (subject) => {
    const completed = subject.topics.filter(t => !!progress[`${subject.id}_${t.id}`]).length;
    return { completed, total: subject.topics.length, pct: Math.round((completed / subject.topics.length) * 100) };
  };

  const totalCompleted = subjects.reduce((sum, s) => sum + getSubjectProgress(s).completed, 0);
  const totalPct = Math.round((totalCompleted / totalTopics) * 100);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content animate-fade-in-up">
          <div className="hero-badge">
            <span className="badge badge-primary">📚 리눅스 마스터 2급</span>
          </div>
          <h1 className="hero-title">
            리눅스 마스터 2급
            <br />
            <span className="hero-title-accent">완벽 대비 가이드</span>
          </h1>
          <p className="hero-desc">
            체계적인 이론 학습부터 실전 모의고사까지,
            <br />
            리눅스 마스터 2급 자격증을 한 곳에서 준비하세요.
          </p>
          <div className="hero-actions">
            <Link to="/subject/1" className="btn btn-primary btn-lg">
              📖 학습 시작하기
            </Link>
            <Link to="/quiz" className="btn btn-accent btn-lg">
              ✍️ 모의고사
            </Link>
          </div>
        </div>

        <div className="hero-terminal animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="terminal-header">
            <div className="terminal-dots">
              <span className="dot dot-red" />
              <span className="dot dot-yellow" />
              <span className="dot dot-green" />
            </div>
            <span className="terminal-title">linux-master@study:~</span>
          </div>
          <div className="terminal-body">
            <div className="terminal-line">
              <span className="t-prompt">$ </span>
              <span className="t-command">cat /etc/study-plan</span>
            </div>
            <div className="terminal-line t-output">
              ✅ 1과목: 리눅스 일반 (20문항)
            </div>
            <div className="terminal-line t-output">
              ✅ 2과목: 리눅스 운영 및 관리 (40문항)
            </div>
            <div className="terminal-line t-output">
              ✅ 3과목: 리눅스 활용 (40문항)
            </div>
            <div className="terminal-line">
              <span className="t-prompt">$ </span>
              <span className="t-command">echo "합격 기준: 과목당 40점 이상, 평균 60점 이상"</span>
            </div>
            <div className="terminal-line t-output t-highlight">
              합격 기준: 과목당 40점 이상, 평균 60점 이상
            </div>
            <div className="terminal-line">
              <span className="t-prompt">$ </span>
              <span className="t-cursor">_</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section page-container">
        <div className="stats-grid stagger-children">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-value">{subjects.length}</div>
            <div className="stat-label">과목</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-value">{totalTopics}</div>
            <div className="stat-label">학습 주제</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✍️</div>
            <div className="stat-value">{quizQuestions.length}</div>
            <div className="stat-label">모의고사 문항</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💻</div>
            <div className="stat-value">{totalCommands}+</div>
            <div className="stat-label">필수 명령어</div>
          </div>
        </div>
      </section>

      {/* 학습 진도 대시보드 */}
      <section className="dashboard-section page-container">
        <div className="dashboard-grid">
          {/* 진도 카드 */}
          <div className="dashboard-card glass-card">
            <div className="dashboard-card-header">
              <h3 className="dashboard-card-title">📊 내 학습 진도</h3>
              <span className="dashboard-total-pct">{totalPct}%</span>
            </div>
            <div className="dashboard-overall-bar">
              <div className="dashboard-overall-fill" style={{ width: `${totalPct}%` }} />
            </div>
            <div className="dashboard-subjects">
              {subjects.map(subject => {
                const sp = getSubjectProgress(subject);
                return (
                  <Link to={`/subject/${subject.id}`} key={subject.id} className="dashboard-subject-row">
                    <div className="ds-left">
                      <span className="ds-icon">{subject.icon}</span>
                      <span className="ds-title">{subject.title}</span>
                    </div>
                    <div className="ds-right">
                      <div className="ds-bar-wrap">
                        <div className="ds-bar" style={{ background: subject.gradient }}>
                          <div className="ds-bar-fill" style={{ width: `${sp.pct}%`, background: subject.gradient }} />
                        </div>
                      </div>
                      <span className="ds-count">{sp.completed}/{sp.total}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* D-Day 카드 */}
          <div className="dashboard-card glass-card dday-card">
            <h3 className="dashboard-card-title">📅 시험 D-Day</h3>
            {dDay !== null ? (
              <div className="dday-display">
                <div className={`dday-number ${dDay < 0 ? 'dday-past' : dDay <= 7 ? 'dday-urgent' : ''}`}>
                  {dDay < 0 ? `D+${Math.abs(dDay)}` : dDay === 0 ? 'D-DAY!' : `D-${dDay}`}
                </div>
                <div className="dday-date">{examDate}</div>
                {dDay > 0 && <p className="dday-message">{dDay <= 7 ? '⚡ 마지막 스퍼트! 파이팅!' : dDay <= 30 ? '📚 꾸준히 학습 중!' : '🌱 계획적으로 준비하세요!'}</p>}
                {dDay < 0 && <p className="dday-message">시험 결과가 궁금하네요! 🎉</p>}
                {dDay === 0 && <p className="dday-message">오늘이 시험날! 최선을 다하세요! 🚀</p>}
              </div>
            ) : (
              <div className="dday-empty">
                <p>시험 날짜를 설정하면<br />D-Day를 카운트합니다.</p>
              </div>
            )}
            {showDateInput ? (
              <input
                type="date"
                className="dday-input"
                defaultValue={examDate}
                onChange={handleExamDate}
                onBlur={() => setShowDateInput(false)}
                autoFocus
              />
            ) : (
              <button className="dday-set-btn" onClick={() => setShowDateInput(true)}>
                {dDay !== null ? '📅 날짜 변경' : '📅 시험 날짜 설정'}
              </button>
            )}
          </div>
        </div>
      </section>


      <section className="subjects-section page-container">
        <h2 className="section-title">📖 과목별 학습</h2>
        <p className="section-subtitle">리눅스 마스터 2급 시험의 3개 과목을 체계적으로 학습하세요.</p>
        
        <div className="subject-cards stagger-children">
          {subjects.map((subject) => (
            <Link
              to={`/subject/${subject.id}`}
              key={subject.id}
              className="subject-card glass-card"
            >
              <div className="subject-card-header" style={{ background: subject.gradient }}>
                <span className="subject-icon">{subject.icon}</span>
                <span className="subject-number">{subject.id}과목</span>
              </div>
              <div className="subject-card-body">
                <h3 className="subject-card-title">{subject.title}</h3>
                <p className="subject-card-desc">{subject.subtitle}</p>
                <div className="subject-card-meta">
                  <span className="badge badge-primary">{subject.topics.length}개 주제</span>
                  <span className="subject-card-arrow">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features-section page-container">
        <h2 className="section-title">🎯 학습 기능</h2>
        <p className="section-subtitle">효과적인 학습을 위한 다양한 기능을 제공합니다.</p>

        <div className="features-grid stagger-children">
          <div className="feature-card glass-card">
            <div className="feature-icon-wrap" style={{ background: 'rgba(13, 139, 215, 0.15)' }}>
              <span className="feature-icon">📖</span>
            </div>
            <h3 className="feature-title">체계적 이론 학습</h3>
            <p className="feature-desc">
              FHS 기반 정리된 핵심 이론과 표 정리로 개념을 빠르게 파악하세요.
            </p>
          </div>
          <div className="feature-card glass-card">
            <div className="feature-icon-wrap" style={{ background: 'rgba(255, 152, 0, 0.15)' }}>
              <span className="feature-icon">💻</span>
            </div>
            <h3 className="feature-title">터미널 실습</h3>
            <p className="feature-desc">
              실제 리눅스 명령어와 출력 결과를 확인하며 실습감을 익히세요.
            </p>
          </div>
          <div className="feature-card glass-card">
            <div className="feature-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.15)' }}>
              <span className="feature-icon">✍️</span>
            </div>
            <h3 className="feature-title">모의고사</h3>
            <p className="feature-desc">
              실전과 동일한 형태의 모의고사로 실력을 점검하고 취약점을 분석하세요.
            </p>
          </div>
          <div className="feature-card glass-card">
            <div className="feature-icon-wrap" style={{ background: 'rgba(139, 92, 246, 0.15)' }}>
              <span className="feature-icon">📖</span>
            </div>
            <h3 className="feature-title">명령어 사전</h3>
            <p className="feature-desc">
              자주 출제되는 필수 명령어를 카테고리별로 정리하여 빠르게 검색하세요.
            </p>
          </div>
        </div>
      </section>

      {/* Exam Info */}
      <section className="exam-info-section page-container">
        <h2 className="section-title">📋 시험 정보</h2>
        <p className="section-subtitle">리눅스 마스터 2급 시험의 기본 정보입니다.</p>

        <div className="exam-info-grid">
          <div className="exam-info-card glass-card">
            <h3>시험 구성</h3>
            <table className="exam-table">
              <thead>
                <tr>
                  <th>과목</th>
                  <th>내용</th>
                  <th>문항수</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><span className="badge badge-primary">1과목</span></td>
                  <td>리눅스 일반</td>
                  <td>20문항</td>
                </tr>
                <tr>
                  <td><span className="badge badge-accent">2과목</span></td>
                  <td>리눅스 운영 및 관리</td>
                  <td>40문항</td>
                </tr>
                <tr>
                  <td><span className="badge badge-success">3과목</span></td>
                  <td>리눅스 활용</td>
                  <td>40문항</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="exam-info-card glass-card">
            <h3>합격 기준</h3>
            <div className="exam-criteria">
              <div className="criteria-item">
                <div className="criteria-icon">📊</div>
                <div>
                  <strong>평균 60점 이상</strong>
                  <p>전체 과목의 평균 점수가 60점 이상이어야 합니다.</p>
                </div>
              </div>
              <div className="criteria-item">
                <div className="criteria-icon">⚠️</div>
                <div>
                  <strong>과목당 40점 이상</strong>
                  <p>각 과목별로 최소 40점 이상을 받아야 합니다.</p>
                </div>
              </div>
              <div className="criteria-item">
                <div className="criteria-icon">🕐</div>
                <div>
                  <strong>시험 시간: 60분</strong>
                  <p>총 100문항을 60분 내에 풀어야 합니다.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="page-container">
          <div className="cta-card glass-card">
            <h2 className="cta-title">지금 바로 학습을 시작하세요! 🚀</h2>
            <p className="cta-desc">체계적인 학습으로 리눅스 마스터 2급 자격증을 취득하세요.</p>
            <div className="cta-actions">
              <Link to="/subject/1" className="btn btn-primary btn-lg">
                1과목부터 시작 →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="page-container">
          <p>🐧 리눅스 마스터 2급 학습 사이트 | 학습 자료는 참고용이며, 실제 시험과 다를 수 있습니다.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
