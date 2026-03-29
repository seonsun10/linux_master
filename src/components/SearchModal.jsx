import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { subjects, essentialCommands } from '../data/studyData';
import './SearchModal.css';

// Build search index from all data
function buildIndex() {
  const items = [];
  subjects.forEach(subject => {
    subject.topics.forEach(topic => {
      items.push({
        type: 'topic',
        icon: subject.icon,
        title: topic.title,
        subjectTitle: subject.title,
        href: `/subject/${subject.id}?topic=${topic.id}`,
        keywords: topic.title,
      });
      topic.content?.forEach(block => {
        if (block.type === 'table' && block.rows) {
          block.rows.forEach(row => {
            items.push({
              type: 'content',
              icon: '📄',
              title: row[0],
              subjectTitle: `${subject.icon} ${topic.title}`,
              href: `/subject/${subject.id}?topic=${topic.id}`,
              keywords: row.join(' '),
            });
          });
        }
        if (block.type === 'terminal' && block.commands) {
          block.commands.forEach(cmd => {
            if (cmd.command) {
              items.push({
                type: 'command',
                icon: '💻',
                title: cmd.command,
                subjectTitle: `${subject.icon} ${topic.title}`,
                href: `/subject/${subject.id}?topic=${topic.id}`,
                keywords: `${cmd.command} ${cmd.output || ''}`,
              });
            }
          });
        }
      });
    });
  });
  essentialCommands.forEach(cat => {
    cat.commands.forEach(cmd => {
      items.push({
        type: 'command',
        icon: '🔧',
        title: cmd.name,
        subjectTitle: `명령어사전 · ${cat.category}`,
        href: `/commands`,
        keywords: `${cmd.name} ${cmd.description} ${cmd.syntax || ''}`,
      });
    });
  });
  return items;
}

const searchIndex = buildIndex();

function SearchModal({ open, onClose }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) { setQ(''); setResults([]); setSelectedIdx(0); setTimeout(() => inputRef.current?.focus(), 80); }
  }, [open]);

  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    const lower = q.toLowerCase();
    const matched = searchIndex.filter(item => item.keywords.toLowerCase().includes(lower)).slice(0, 12);
    setResults(matched);
    setSelectedIdx(0);
  }, [q]);

  const go = useCallback((href) => {
    navigate(href);
    onClose();
  }, [navigate, onClose]);

  const handleKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && results[selectedIdx]) { go(results[selectedIdx].href); }
    else if (e.key === 'Escape') onClose();
  };

  if (!open) return null;

  const typeColors = { topic: '#0d8bd7', command: '#10b981', content: '#f59e0b' };
  const typeLabels = { topic: '주제', command: '명령어', content: '콘텐츠' };

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-modal glass-card animate-fade-in-up" onClick={e => e.stopPropagation()}>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            ref={inputRef}
            className="search-input"
            placeholder="명령어, 주제, 개념 검색..."
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={handleKey}
          />
          <kbd className="search-esc" onClick={onClose}>ESC</kbd>
        </div>
        {results.length > 0 && (
          <div className="search-results">
            {results.map((item, i) => (
              <button
                key={i}
                className={`search-result-item ${i === selectedIdx ? 'selected' : ''}`}
                onClick={() => go(item.href)}
                onMouseEnter={() => setSelectedIdx(i)}
              >
                <span className="sr-icon">{item.icon}</span>
                <div className="sr-body">
                  <span className="sr-title">{item.title}</span>
                  <span className="sr-sub">{item.subjectTitle}</span>
                </div>
                <span className="sr-type" style={{ color: typeColors[item.type] }}>
                  {typeLabels[item.type]}
                </span>
              </button>
            ))}
          </div>
        )}
        {q && results.length === 0 && (
          <div className="search-empty">'{q}'에 대한 결과가 없습니다.</div>
        )}
        {!q && (
          <div className="search-hint">
            <div className="hint-row"><kbd>↑↓</kbd> 이동 <kbd>Enter</kbd> 선택 <kbd>ESC</kbd> 닫기</div>
            <div className="hint-tags">
              {['chmod', 'systemctl', 'GRUB2', 'LVM', 'iptables', 'crontab'].map(tag => (
                <button key={tag} className="hint-tag" onClick={() => setQ(tag)}>{tag}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchModal;
