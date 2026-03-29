import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { subjects } from '../data/studyData';
import './Subject.css';

// localStorage progress helpers
const PROGRESS_KEY = 'linux_study_progress';
const BOOKMARK_KEY = 'linux_bookmarks';
function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch { return {}; }
}
function saveProgress(data) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(data)); } catch {}
}
function loadBookmarks() {
  try { return JSON.parse(localStorage.getItem(BOOKMARK_KEY)) || []; } catch { return []; }
}
function saveBookmarks(data) {
  try { localStorage.setItem(BOOKMARK_KEY, JSON.stringify(data)); } catch {}
}

function Subject() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const subject = subjects.find((s) => s.id === parseInt(id));
  const [activeTopic, setActiveTopic] = useState(0);
  const [completed, setCompleted] = useState(loadProgress);
  const [bookmarks, setBookmarks] = useState(loadBookmarks);

  useEffect(() => {
    // topic query param support (for search navigation)
    const topicId = searchParams.get('topic');
    if (topicId && subject) {
      const idx = subject.topics.findIndex(t => t.id === topicId);
      if (idx !== -1) setActiveTopic(idx);
    } else {
      setActiveTopic(0);
    }
    window.scrollTo(0, 0);
  }, [id, searchParams]);

  const toggleBookmark = useCallback((blockKey) => {
    setBookmarks(prev => {
      const updated = prev.includes(blockKey) ? prev.filter(k => k !== blockKey) : [...prev, blockKey];
      saveBookmarks(updated);
      return updated;
    });
  }, []);

  if (!subject) {
    return (
      <div className="page-container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
        <h2>과목을 찾을 수 없습니다</h2>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>홈으로 돌아가기</Link>
      </div>
    );
  }

  const currentTopic = subject.topics[activeTopic];
  const topicKey = `${subject.id}_${currentTopic.id}`;

  const markComplete = () => {
    const next = { ...completed, [topicKey]: true };
    setCompleted(next);
    saveProgress(next);
  };

  const isCompleted = (topicId) => !!completed[`${subject.id}_${topicId}`];

  const renderContent = (block, idx) => {
    switch (block.type) {
      case 'concept':
        return (
          <div key={idx} className="content-block concept-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">💡</span>{block.title}</h3>
            <p className="concept-body">{block.body}</p>
          </div>
        );

      case 'keypoints':
        return (
          <div key={idx} className="content-block keypoints-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">🔑</span>{block.title}</h3>
            <ul className="keypoints-list">
              {block.items.map((item, i) => (
                <li key={i} className="keypoint-item"><span className="keypoint-bullet">▸</span>{item}</li>
              ))}
            </ul>
          </div>
        );

      case 'table':
        return (
          <div key={idx} className="content-block table-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">📊</span>{block.title}</h3>
            <div className="table-wrapper">
              <table className="study-table">
                <thead><tr>{block.headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>
                  {block.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j}>{j === 0 ? <code className="cell-code">{cell}</code> : cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'terminal':
        return (
          <div key={idx} className="content-block terminal-block-wrapper animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">💻</span>{block.title}</h3>
            <div className="terminal-window">
              <div className="terminal-header">
                <div className="terminal-dots">
                  <span className="dot dot-red" /><span className="dot dot-yellow" /><span className="dot dot-green" />
                </div>
                <span className="terminal-title">Terminal</span>
              </div>
              <div className="terminal-body">
                {block.commands.map((cmd, i) => (
                  <div key={i}>
                    {(cmd.prompt || cmd.command) && (
                      <div className="terminal-line">
                        <span className="t-prompt">{cmd.prompt}</span>
                        <span className="t-command">{cmd.command}</span>
                      </div>
                    )}
                    {cmd.output && (
                      <div className="terminal-line t-output">
                        {cmd.output.split('\n').map((line, li) => <div key={li}>{line}</div>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'warning':
        return (
          <div key={idx} className="content-block warning-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">⚠️</span>{block.title}</h3>
            <ul className="warning-list">
              {block.items.map((item, i) => (
                <li key={i} className="warning-item"><span className="warning-bullet">!</span>{item}</li>
              ))}
            </ul>
          </div>
        );

      case 'note':
        return (
          <div key={idx} className="content-block note-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">📌</span>{block.title}</h3>
            <p className="note-body" style={{ whiteSpace: 'pre-line' }}>{block.body}</p>
          </div>
        );

      case 'comparison':
        return (
          <div key={idx} className="content-block comparison-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">⚖️</span>{block.title}</h3>
            <div className="comparison-grid">
              <div className="comparison-side comparison-left">
                <div className="comparison-label">{block.left.label}</div>
                <ul>
                  {block.left.items.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
              <div className="comparison-divider">VS</div>
              <div className="comparison-side comparison-right">
                <div className="comparison-label">{block.right.label}</div>
                <ul>
                  {block.right.items.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
            </div>
          </div>
        );

      case 'mnemonic':
        return (
          <div key={idx} className="content-block mnemonic-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">🧠</span>{block.title}</h3>
            <div className="mnemonic-body">
              {block.items.map((item, i) => (
                <div key={i} className="mnemonic-item">
                  <span className="mnemonic-keyword">{item.keyword}</span>
                  <span className="mnemonic-arrow">→</span>
                  <span className="mnemonic-hint">{item.hint}</span>
                </div>
              ))}
              {block.tip && <div className="mnemonic-tip">💡 {block.tip}</div>}
            </div>
          </div>
        );

      case 'exam_frequency':
        return (
          <div key={idx} className="content-block exam-freq-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">🎯</span>{block.title}</h3>
            <div className="exam-freq-list">
              {block.items.map((item, i) => (
                <div key={i} className="exam-freq-item">
                  <div className="freq-stars">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <span key={si} className={si < item.stars ? 'star filled' : 'star'}>★</span>
                    ))}
                  </div>
                  <div className="freq-content">
                    <span className="freq-topic">{item.topic}</span>
                    {item.note && <span className="freq-note">{item.note}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'flowchart':
        return (
          <div key={idx} className="content-block flowchart-block animate-fade-in-up">
            <h3 className="content-title"><span className="content-icon">🔄</span>{block.title}</h3>
            <div className="flowchart-container">
              {block.steps.map((step, i) => (
                <div key={i} className="flowchart-step-wrapper">
                  <div className={`flowchart-step flowchart-${step.type || 'process'}`}>
                    {step.icon && <span className="step-icon">{step.icon}</span>}
                    <span className="step-label">{step.label}</span>
                    {step.sub && <span className="step-sub">{step.sub}</span>}
                  </div>
                  {i < block.steps.length - 1 && (
                    <div className="flowchart-arrow">↓</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'quiz_mini': {
        const MiniQuiz = ({ block: b, idx: qIdx }) => {
          const [selected, setSelected] = useState(null);
          return (
            <div className="content-block mini-quiz-block animate-fade-in-up">
              <h3 className="content-title"><span className="content-icon">✅</span>{b.title}</h3>
              {b.questions.map((q, qi) => (
                <div key={qi} className="mini-quiz-item">
                  <p className="mini-quiz-q">Q{qi + 1}. {q.question}</p>
                  <div className="mini-quiz-options">
                    {q.options.map((opt, oi) => {
                      let cls = 'mini-quiz-opt';
                      if (selected !== null && qi === 0) {
                        if (oi === q.answer) cls += ' correct';
                        else if (oi === selected) cls += ' wrong';
                      }
                      return (
                        <button
                          key={oi}
                          className={cls}
                          onClick={() => setSelected(oi)}
                        >
                          <span className="mini-opt-num">{oi + 1}</span> {opt}
                          {selected !== null && oi === q.answer && <span className="mini-opt-badge">✅</span>}
                        </button>
                      );
                    })}
                  </div>
                  {selected !== null && (
                    <div className={`mini-quiz-exp ${selected === q.answer ? 'exp-correct' : 'exp-wrong'}`}>
                      {selected === q.answer ? '🎯 정답!' : '❌ 오답'} — {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        };
        return <MiniQuiz key={idx} block={block} idx={idx} />;
      }

      default:
        return null;
    }
  };

  const prevSubject = subjects.find((s) => s.id === subject.id - 1);
  const nextSubject = subjects.find((s) => s.id === subject.id + 1);
  const completedCount = subject.topics.filter(t => isCompleted(t.id)).length;

  return (
    <div className="subject-page">
      {/* Header */}
      <div className="subject-hero" style={{ background: subject.gradient }}>
        <div className="page-container">
          <div className="subject-hero-content animate-fade-in-up">
            <Link to="/" className="back-link">← 홈으로</Link>
            <div className="subject-hero-badge">
              <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: 'none' }}>
                {subject.id}과목
              </span>
            </div>
            <h1 className="subject-hero-title">
              <span className="subject-hero-icon">{subject.icon}</span>
              {subject.title}
            </h1>
            <p className="subject-hero-desc">{subject.subtitle}</p>
            <div className="subject-hero-meta">
              <span>📝 {subject.topics.length}개 주제</span>
              <span>•</span>
              <span>✅ {completedCount}/{subject.topics.length} 완료</span>
              <span>•</span>
              <span>⏱️ 약 {subject.topics.length * 15}분</span>
            </div>
            {/* progress bar */}
            <div className="hero-progress-bar">
              <div className="hero-progress-fill" style={{ width: `${(completedCount / subject.topics.length) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Content Layout */}
      <div className="subject-layout page-container">
        {/* Sidebar */}
        <aside className="subject-sidebar">
          <div className="sidebar-sticky">
            <h3 className="sidebar-title">📋 학습 목차</h3>
            <nav className="sidebar-nav stagger-children">
              {subject.topics.map((topic, i) => (
                <button
                  key={topic.id}
                  className={`sidebar-item ${activeTopic === i ? 'active' : ''}`}
                  onClick={() => { setActiveTopic(i); window.scrollTo(0, 0); }}
                >
                  <span className="sidebar-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="sidebar-label">{topic.title}</span>
                  {isCompleted(topic.id) && <span className="sidebar-check">✓</span>}
                  {activeTopic === i && <span className="sidebar-indicator" />}
                </button>
              ))}
            </nav>

            <div className="sidebar-nav-links">
              {prevSubject && (
                <Link to={`/subject/${prevSubject.id}`} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  ← {prevSubject.title}
                </Link>
              )}
              {nextSubject && (
                <Link to={`/subject/${nextSubject.id}`} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  {nextSubject.title} →
                </Link>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="subject-content">
          <div className="subject-content-header">
            <div className="topic-number-badge" style={{ background: subject.gradient }}>
              {String(activeTopic + 1).padStart(2, '0')}
            </div>
            <div>
              <h2 className="topic-title">{currentTopic.title}</h2>
              <p className="topic-subtitle">{subject.title} › {currentTopic.title}</p>
            </div>
            {isCompleted(currentTopic.id) && (
              <span className="topic-completed-badge">✅ 학습 완료</span>
            )}
          </div>

          <div className="content-blocks">
            {currentTopic.content.map((block, idx) => {
              const bKey = `${subject.id}_${currentTopic.id}_${idx}`;
              const isBookmarked = bookmarks.includes(bKey);
              return (
                <div key={idx} className="block-wrap">
                  <button
                    className={`bookmark-btn ${isBookmarked ? 'bookmarked' : ''}`}
                    onClick={() => toggleBookmark(bKey)}
                    title={isBookmarked ? '북마크 해제' : '북마크 추가'}
                  >{isBookmarked ? '⭐' : '☆'}</button>
                  {renderContent(block, idx)}
                </div>
              );
            })}
          </div>

          {/* Complete Button */}
          {!isCompleted(currentTopic.id) && (
            <button className="btn-complete-topic" onClick={markComplete}>
              ✅ 이 주제 학습 완료
            </button>
          )}

          {/* Topic Navigation */}
          <div className="topic-nav">
            {activeTopic > 0 && (
              <button className="btn btn-ghost" onClick={() => { setActiveTopic(activeTopic - 1); window.scrollTo(0, 0); }}>
                ← 이전: {subject.topics[activeTopic - 1].title}
              </button>
            )}
            <div style={{ flex: 1 }} />
            {activeTopic < subject.topics.length - 1 ? (
              <button className="btn btn-primary" onClick={() => { setActiveTopic(activeTopic + 1); window.scrollTo(0, 0); }}>
                다음: {subject.topics[activeTopic + 1].title} →
              </button>
            ) : nextSubject ? (
              <Link to={`/subject/${nextSubject.id}`} className="btn btn-accent" onClick={() => window.scrollTo(0, 0)}>
                다음 과목: {nextSubject.title} →
              </Link>
            ) : (
              <Link to="/quiz" className="btn btn-accent">🎯 모의고사 풀러 가기 →</Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Subject;
