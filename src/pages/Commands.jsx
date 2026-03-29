import { useState, useEffect, useRef } from 'react';
import { essentialCommands } from '../data/studyData';
import './Commands.css';

function Commands() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const [popup, setPopup] = useState(null); // { cmd, x, y }
  const popupRef = useRef(null);

  const allCommands = essentialCommands.flatMap(cat =>
    cat.commands.map(cmd => ({ ...cmd, category: cat.category, icon: cat.icon }))
  );

  const filtered = search
    ? allCommands.filter(c =>
        c.cmd.toLowerCase().includes(search.toLowerCase()) ||
        c.desc.includes(search) ||
        (c.options && c.options.toLowerCase().includes(search.toLowerCase()))
      )
    : activeCategory !== null
    ? essentialCommands[activeCategory].commands.map(cmd => ({
        ...cmd,
        category: essentialCommands[activeCategory].category,
        icon: essentialCommands[activeCategory].icon,
      }))
    : allCommands;

  // Close popup on outside click or ESC
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') setPopup(null); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const openPopup = (e, cmd) => {
    e.stopPropagation();
    if (!cmd.optionDetails) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPopup({ cmd, triggerRect: rect });
  };

  const closePopup = () => setPopup(null);

  return (
    <div className="commands-page" onClick={closePopup}>
      <div className="page-container">
        {/* Header */}
        <div className="commands-header animate-fade-in-up">
          <h1 className="section-title">📖 리눅스 필수 명령어 사전</h1>
          <p className="section-subtitle">
            ⓘ 버튼을 클릭하면 옵션 상세 설명 팝업이 표시됩니다.
          </p>
          <div className="commands-search">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="명령어 검색... (예: lsof, chmod, grep, tar)"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setActiveCategory(null); }}
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>✕</button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="category-tabs animate-fade-in">
          <button
            className={`category-tab ${activeCategory === null && !search ? 'active' : ''}`}
            onClick={(e) => { e.stopPropagation(); setActiveCategory(null); setSearch(''); }}
          >
            📚 전체 ({allCommands.length})
          </button>
          {essentialCommands.map((cat, i) => (
            <button
              key={i}
              className={`category-tab ${activeCategory === i ? 'active' : ''}`}
              onClick={(e) => { e.stopPropagation(); setActiveCategory(i); setSearch(''); }}
            >
              {cat.icon} {cat.category} ({cat.commands.length})
            </button>
          ))}
        </div>

        <div className="commands-count">
          <span>{filtered.length}개 명령어</span>
          {search && <span className="search-term">"{search}" 검색 결과</span>}
          <span className="commands-hint">💡 ⓘ 클릭 → 옵션 상세 팝업</span>
        </div>

        {/* Commands Grid */}
        <div className="commands-grid stagger-children">
          {filtered.map((cmd) => {
            const key = `${cmd.category}_${cmd.cmd}`;
            return (
              <div key={key} className="command-card glass-card" onClick={(e) => e.stopPropagation()}>
                <div className="command-header">
                  <code className="command-name">{cmd.cmd}</code>
                  <div className="command-header-right">
                    <span className="command-category-badge" title={cmd.category}>{cmd.icon}</span>
                    {cmd.optionDetails && (
                      <button
                        className="cmd-info-btn"
                        title="옵션 상세 설명 보기"
                        onClick={(e) => openPopup(e, cmd)}
                        aria-haspopup="true"
                      >ⓘ</button>
                    )}
                  </div>
                </div>
                <p className="command-desc">{cmd.desc}</p>
                {cmd.options && (
                  <div className="command-options">
                    <span className="options-label">옵션</span>
                    <code className="options-value">{cmd.options}</code>
                  </div>
                )}
                {cmd.example && (
                  <div className="command-example">
                    <span className="example-prompt">$ </span>
                    <code className="example-code">{cmd.example}</code>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="commands-empty animate-fade-in">
            <span className="empty-icon">🔍</span>
            <p>검색 결과가 없습니다.</p>
            <button className="btn btn-ghost" onClick={() => { setSearch(''); setActiveCategory(null); }}>전체 보기</button>
          </div>
        )}
      </div>

      {/* ===== Floating Detail Popup ===== */}
      {popup && (
        <>
          <div className="popup-backdrop" onClick={closePopup} />
          <div
            className="cmd-detail-popup"
            ref={popupRef}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="popup-header">
              <div className="popup-title-row">
                <code className="popup-cmd-name">{popup.cmd.cmd}</code>
                <span className="popup-cmd-desc">{popup.cmd.desc}</span>
              </div>
              <button className="popup-close" onClick={closePopup} aria-label="닫기">✕</button>
            </div>

            {popup.cmd.example && (
              <div className="popup-example">
                <div className="popup-section-label">예시</div>
                <div className="command-example" style={{ marginTop: 0 }}>
                  <span className="example-prompt">$ </span>
                  <code className="example-code">{popup.cmd.example}</code>
                </div>
              </div>
            )}

            <div className="popup-section-label">옵션 상세 설명</div>
            <div className="popup-options-list">
              {popup.cmd.optionDetails.map((opt, i) => (
                <div
                  key={i}
                  className={`popup-option-row ${opt.flag.startsWith('⚠️') ? 'popup-option-warning' : ''}`}
                >
                  <code className="popup-flag">{opt.flag}</code>
                  <span className="popup-flag-desc">{opt.desc}</span>
                </div>
              ))}
            </div>

            <div className="popup-footer">ESC 또는 배경 클릭으로 닫기</div>
          </div>
        </>
      )}
    </div>
  );
}

export default Commands;
