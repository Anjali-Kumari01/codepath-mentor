import { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import { problems } from './data/problems.js';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const LANGUAGES = [
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'python', label: 'Python' }
];

const HINT_LEVELS = [
  { level: 1, title: 'Conceptual nudge' },
  { level: 2, title: 'Approach' },
  { level: 3, title: 'Algorithm steps' },
  { level: 4, title: 'Debug guidance' }
];

const STORAGE_KEYS = {
  progress: 'cpm-progress',
  drafts: 'cpm-drafts',
  session: 'cpm-session'
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

const getStarter = (problem, lang) =>
  problem?.starterCode?.[lang] || '// Starter code unavailable for this language';

const draftKey = (problemId, lang) => `${problemId}:${lang}`;

export default function App() {
  const initialSession = useMemo(
    () => readStorage(STORAGE_KEYS.session, { problemId: 1, language: 'cpp', totalHints: 0 }),
    []
  );

  const initialProblem = useMemo(
    () => problems.find(p => p.id === initialSession.problemId) || problems[0],
    [initialSession]
  );

  const initialLang = LANGUAGES.some(l => l.id === initialSession.language)
    ? initialSession.language
    : 'cpp';

  const [page, setPage] = useState('practice');
  const [selected, setSelected] = useState(initialProblem);
  const [language, setLanguage] = useState(initialLang);

  const [drafts, setDrafts] = useState(() => readStorage(STORAGE_KEYS.drafts, {}));
  const [code, setCode] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.drafts, {});
    return saved[draftKey(initialProblem.id, initialLang)] ?? getStarter(initialProblem, initialLang);
  });

  const [stdin, setStdin] = useState('');
  const [output, setOutput] = useState(null);
  const [customOutput, setCustomOutput] = useState(null);
  const [running, setRunning] = useState(false);

  const [hintLevel, setHintLevel] = useState(0);
  const [hintHistory, setHintHistory] = useState([]);
  const [hintNotice, setHintNotice] = useState('');
  const [hintError, setHintError] = useState('');
  const [hintBusy, setHintBusy] = useState(false);
  const [totalHints, setTotalHints] = useState(() => Number(initialSession.totalHints) || 0);

  const [filterTopic, setFilterTopic] = useState('All topics');
  const [filterDifficulty, setFilterDifficulty] = useState('All levels');
  const [filterStatus, setFilterStatus] = useState('All status');
  const [search, setSearch] = useState('');

  const [progress, setProgress] = useState(() => readStorage(STORAGE_KEYS.progress, {}));
  const [mobilePanel, setMobilePanel] = useState('problem');

  // Persist session (last problem, language, total hints)
  useEffect(() => {
    writeStorage(STORAGE_KEYS.session, {
      problemId: selected.id,
      language,
      totalHints
    });
  }, [selected.id, language, totalHints]);

  // Persist code drafts
  useEffect(() => {
    writeStorage(STORAGE_KEYS.drafts, drafts);
  }, [drafts]);

  // Persist progress
  useEffect(() => {
    writeStorage(STORAGE_KEYS.progress, progress);
  }, [progress]);

  const allTopics = useMemo(() => {
    const set = new Set();
    problems.forEach(p => {
      (p.topics || []).forEach(t => set.add(t));
    });
    return ['All topics', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter(p => {
      const matchesTopic =
        filterTopic === 'All topics' || (p.topics || []).includes(filterTopic);
      const matchesDifficulty =
        filterDifficulty === 'All levels' || p.difficulty === filterDifficulty;

      const entry = progress[p.id];
      const matchesStatus =
        filterStatus === 'All status' ||
        (filterStatus === 'Solved' && Boolean(entry?.solved)) ||
        (filterStatus === 'Attempted' && Boolean(entry?.attempted) && !entry?.solved) ||
        (filterStatus === 'Unsolved' && !entry?.solved);

      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        String(p.id) === q ||
        `#${p.id}` === q;

      return matchesTopic && matchesDifficulty && matchesStatus && matchesSearch;
    });
  }, [filterTopic, filterDifficulty, filterStatus, search, progress]);

  const hasActiveFilters =
    filterTopic !== 'All topics' ||
    filterDifficulty !== 'All levels' ||
    filterStatus !== 'All status' ||
    search.trim() !== '';

  const clearFilters = () => {
    setFilterTopic('All topics');
    setFilterDifficulty('All levels');
    setFilterStatus('All status');
    setSearch('');
  };

  const selectProblem = (p, targetPage = 'practice') => {
    setSelected(p);
    const saved = drafts[draftKey(p.id, language)];
    setCode(saved ?? getStarter(p, language));
    setStdin('');
    setOutput(null);
    setCustomOutput(null);
    setHintLevel(0);
    setHintHistory([]);
    setHintNotice('');
    setHintError('');
    setPage(targetPage);
    setMobilePanel('problem');
  };

  const changeLanguage = nextLang => {
    setLanguage(nextLang);
    const saved = drafts[draftKey(selected.id, nextLang)];
    setCode(saved ?? getStarter(selected, nextLang));
    setOutput(null);
    setCustomOutput(null);
  };

  const handleCodeChange = nextCode => {
    const val = nextCode ?? '';
    setCode(val);
    setDrafts(prev => ({
      ...prev,
      [draftKey(selected.id, language)]: val
    }));
  };

  const reset = () => {
    const fresh = getStarter(selected, language);
    setCode(fresh);
    setDrafts(prev => {
      const copy = { ...prev };
      delete copy[draftKey(selected.id, language)];
      return copy;
    });
    setOutput(null);
    setCustomOutput(null);
  };

  const isModified = code !== getStarter(selected, language);
  const isCurrentSolved = Boolean(progress[selected.id]?.solved);

  const recordRunProgress = status => {
    setProgress(prev => {
      const existing = prev[selected.id] || {};
      const nextSolved = existing.solved || status === 'Accepted';
      return {
        ...prev,
        [selected.id]: {
          ...existing,
          attempted: true,
          solved: nextSolved,
          lastRunStatus: status,
          updatedAt: Date.now()
        }
      };
    });
  };

  async function runCustomOnly() {
    if (running) return;
    setRunning(true);
    setOutput(null);
    setCustomOutput(null);

    try {
      const res = await fetch(`${API}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          stdin,
          testCases: []
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Custom input execution failed');
      }

      if (data.status === 'Accepted') {
        data.status = 'Execution successful (custom input)';
        data.mode = 'run';
      }

      setOutput(data);
      recordRunProgress('Custom Run');
    } catch (e) {
      setOutput({
        status: 'Request failed',
        stderr: e.message
      });
    } finally {
      setRunning(false);
    }
  }

  // RUN CODE AND TEST CASES (plus custom stdin if entered)
  async function run() {
    if (running) return;
    setRunning(true);
    setOutput(null);
    setCustomOutput(null);

    try {
      const testCases = Array.isArray(selected.testCases)
        ? selected.testCases
        : [];

      const res = await fetch(`${API}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          stdin,
          testCases
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Execution request failed');
      }

      if (!testCases.length && data.status === 'Accepted') {
        data.status = 'Execution successful (not judged)';
        data.mode = 'run';
      }

      setOutput(data);
      recordRunProgress(data.status);

      // If user also supplied custom stdin and there wasn't a compile error, run custom stdin too
      if (stdin.trim() && testCases.length > 0 && data.status !== 'Compilation Error') {
        try {
          const customRes = await fetch(`${API}/run`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              code,
              language,
              stdin,
              testCases: []
            })
          });
          const customData = await customRes.json().catch(() => ({}));
          if (customRes.ok) {
            if (customData.status === 'Accepted') {
              customData.status = 'Executed';
            }
            setCustomOutput(customData);
          } else {
            setCustomOutput({
              status: 'Failed',
              stderr: customData.error || 'Custom execution failed'
            });
          }
        } catch (ce) {
          setCustomOutput({
            status: 'Failed',
            stderr: ce.message
          });
        }
      }
    } catch (e) {
      setOutput({
        status: 'Request failed',
        stderr: e.message
      });
    } finally {
      setRunning(false);
    }
  }

  // PROGRESSIVE AI HINT REQUEST
  async function requestHint() {
    if (hintBusy || hintLevel >= 4) return;

    setHintBusy(true);
    setHintError('');

    const nextLevel = hintLevel + 1;

    const problemText = [
      `Title: ${selected.title} (${selected.difficulty} · ${selected.topic})`,
      `Description:\n${selected.description || ''}`,
      selected.inputFormat ? `Input Format:\n${selected.inputFormat}` : '',
      selected.outputFormat ? `Output Format:\n${selected.outputFormat}` : '',
      `Examples:\n${(selected.examples || [])
        .map(
          (ex, i) =>
            `Example ${i + 1}:\nInput:\n${ex.input}\nOutput:\n${ex.output || '(empty)'}`
        )
        .join('\n\n')}`,
      `Constraints:\n${(selected.constraints || []).join('\n')}`
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const res = await fetch(`${API}/hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: problemText,
          code,
          previousHints: hintHistory.map(item => item.text),
          hintLevel: nextLevel,
          language
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || 'Hint request failed');
      }

      const text = data.hint || data.response || data.message;
      if (!text || typeof text !== 'string') {
        throw new Error('The AI returned an empty hint.');
      }

      const meta = HINT_LEVELS[nextLevel - 1];
      setHintHistory(prev => [
        ...prev,
        {
          level: nextLevel,
          title: meta?.title || `Hint ${nextLevel}`,
          text,
          fallback: Boolean(data.fallback)
        }
      ]);
      setHintLevel(nextLevel);
      setHintNotice(data.notice || '');
      setTotalHints(prev => prev + 1);
    } catch (e) {
      setHintError(`Hint request failed: ${e.message}`);
    } finally {
      setHintBusy(false);
    }
  }

  // TOGGLE PROBLEM SOLVED
  function toggleSolved() {
    setProgress(prev => {
      const existing = prev[selected.id] || {};
      const nextSolved = !existing.solved;
      return {
        ...prev,
        [selected.id]: {
          ...existing,
          attempted: existing.attempted || nextSolved,
          solved: nextSolved,
          updatedAt: Date.now()
        }
      };
    });
  }

  function resetAllProgress() {
    if (!window.confirm('Reset all solved/attempted progress? Your code drafts will be kept.')) {
      return;
    }
    setProgress({});
    setTotalHints(0);
  }

  const attemptedCount = useMemo(
    () => problems.filter(p => progress[p.id]?.attempted).length,
    [progress]
  );

  const solvedCount = useMemo(
    () => problems.filter(p => progress[p.id]?.solved).length,
    [progress]
  );

  const unsolvedCount = problems.length - solvedCount;
  const completionPct = Math.round((solvedCount / problems.length) * 100);

  const topicStats = useMemo(() => {
    const map = new Map();
    problems.forEach(p => {
      const solved = Boolean(progress[p.id]?.solved);
      (p.topics || []).forEach(topic => {
        const entry = map.get(topic) || { topic, total: 0, solved: 0 };
        entry.total += 1;
        if (solved) entry.solved += 1;
        map.set(topic, entry);
      });
    });
    return Array.from(map.values()).sort(
      (a, b) => b.total - a.total || a.topic.localeCompare(b.topic)
    );
  }, [progress]);

  const currentIdx = problems.findIndex(p => p.id === selected.id);
  const prevProblem =
    problems[(currentIdx - 1 + problems.length) % problems.length];
  const nextProblem = problems[(currentIdx + 1) % problems.length];
  const nextUnsolvedProblem =
    problems.find(p => !progress[p.id]?.solved && p.id !== selected.id) ||
    problems.find(p => !progress[p.id]?.solved) ||
    selected;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">&lt;/&gt;</div>
          <div>
            <strong>CodePath</strong>
            <small>MENTOR</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <button
          className={`nav-item ${page === 'practice' ? 'active' : ''}`}
          onClick={() => setPage('practice')}
        >
          <span>⌘</span>
          <span className="nav-text">Practice</span>
        </button>

        <button
          className={`nav-item ${page === 'library' ? 'active' : ''}`}
          onClick={() => setPage('library')}
        >
          <span>▤</span>
          <span className="nav-text">Problem library</span>
        </button>

        <button
          className={`nav-item ${page === 'progress' ? 'active' : ''}`}
          onClick={() => setPage('progress')}
        >
          <span>◴</span>
          <span className="nav-text">Progress</span>
        </button>

        <div className="sidebar-progress">
          <div className="sidebar-progress-top">
            <span>Solved</span>
            <b>
              {solvedCount}/{problems.length}
            </b>
          </div>
          <div className="sidebar-progress-track">
            <div
              className="sidebar-progress-fill"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="mentor-mini">
            <span className="spark">✦</span>
            <div>
              <b>Learn by solving</b>
              <small>Hints, not answers.</small>
            </div>
          </div>

          <small className="version">CodePath Mentor · v1</small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <b>
              {page === 'practice'
                ? `Practice · #${selected.id} ${selected.title}`
                : page === 'library'
                ? 'Problem library'
                : 'Progress'}
            </b>
          </div>

          <div className="top-status">
            <span className="online-dot" />
            {solvedCount}/{problems.length} solved ({completionPct}%)
          </div>
        </header>

        {/* PROBLEM LIBRARY */}
        {page === 'library' && (
          <section className="library-page">
            <div className="page-heading">
              <div>
                <p className="eyebrow">YOUR PRACTICE LIBRARY</p>
                <h1>Problems</h1>
                <p className="subheading">
                  Build consistency one problem at a time.
                </p>
              </div>

              <div className="heading-actions">
                <div className="stat-pill">
                  {solvedCount} / {problems.length} solved
                </div>
                <button
                  className="outline-btn"
                  onClick={() => selectProblem(nextUnsolvedProblem)}
                >
                  Continue practicing →
                </button>
              </div>
            </div>

            <div className="filters">
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by title or #number…"
              />

              <select
                value={filterTopic}
                onChange={e => setFilterTopic(e.target.value)}
              >
                {allTopics.map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>

              <select
                value={filterDifficulty}
                onChange={e => setFilterDifficulty(e.target.value)}
              >
                {['All levels', 'Easy', 'Medium', 'Hard'].map(d => (
                  <option key={d}>{d}</option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                {['All status', 'Solved', 'Unsolved', 'Attempted'].map(s => (
                  <option key={s}>{s}</option>
                ))}
              </select>

              {hasActiveFilters && (
                <button className="outline-btn" onClick={clearFilters}>
                  Clear
                </button>
              )}
            </div>

            <div className="filter-meta">
              Showing {filtered.length} of {problems.length} problems
            </div>

            <ProblemTable
              items={filtered}
              progress={progress}
              onSelect={selectProblem}
            />
          </section>
        )}

        {/* PROGRESS PAGE */}
        {page === 'progress' && (
          <section className="progress-page">
            <div className="page-heading">
              <div>
                <p className="eyebrow">YOUR ACTIVITY</p>
                <h1>Progress</h1>
                <p className="subheading">
                  Your practice, at a glance.
                </p>
              </div>

              <div className="heading-actions">
                <button
                  className="run-btn"
                  onClick={() => selectProblem(selected)}
                >
                  <span>▶</span> Resume #{selected.id} {selected.title}
                </button>
                <button
                  className="outline-btn"
                  onClick={() => selectProblem(nextUnsolvedProblem)}
                >
                  Next unsolved →
                </button>
              </div>
            </div>

            <div className="stats-grid">
              <Stat label="Solved" value={`${solvedCount} / ${problems.length}`} />
              <Stat label="Unsolved" value={unsolvedCount} />
              <Stat label="Completion" value={`${completionPct}%`} />
              <Stat label="Attempted" value={attemptedCount} />
              <Stat label="Hints requested" value={totalHints} />
            </div>

            <div className="progress-columns">
              <div className="panel progress-panel">
                <h2>Practice by difficulty</h2>

                {['Easy', 'Medium', 'Hard'].map(d => {
                  const total = problems.filter(p => p.difficulty === d).length;
                  const count = problems.filter(
                    p => p.difficulty === d && progress[p.id]?.solved
                  ).length;
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

                  return (
                    <div className="progress-row" key={d}>
                      <span className={`difficulty ${d.toLowerCase()}`}>{d}</span>

                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <span>
                        {count}/{total} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="panel progress-panel">
                <h2>Practice by topic</h2>

                <div className="topic-progress-list">
                  {topicStats.map(item => {
                    const pct = Math.round((item.solved / item.total) * 100);
                    return (
                      <div className="progress-row topic-row" key={item.topic}>
                        <span title={item.topic}>{item.topic}</span>

                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <span>
                          {item.solved}/{item.total}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {(solvedCount > 0 || attemptedCount > 0 || totalHints > 0) && (
              <div className="progress-footer-actions">
                <button className="outline-btn danger-btn" onClick={resetAllProgress}>
                  Reset progress
                </button>
              </div>
            )}
          </section>
        )}

        {/* PRACTICE PAGE */}
        {page === 'practice' && (
          <>
            <div className="mobile-tabs">
              <button
                className={mobilePanel === 'problem' ? 'active' : ''}
                onClick={() => setMobilePanel('problem')}
              >
                Problem
              </button>
              <button
                className={mobilePanel === 'editor' ? 'active' : ''}
                onClick={() => setMobilePanel('editor')}
              >
                Code
              </button>
              <button
                className={mobilePanel === 'mentor' ? 'active' : ''}
                onClick={() => setMobilePanel('mentor')}
              >
                AI Mentor {hintLevel > 0 ? `(${hintLevel}/4)` : ''}
              </button>
            </div>

            <div className="workspace">
              {/* PROBLEM PANEL */}
              <section
                className={`problem-panel ${
                  mobilePanel === 'problem' ? 'mobile-show' : ''
                }`}
              >
                <div className="panel-head">
                  <div className="problem-index">
                    Problem {selected.id} of {problems.length}
                    {isCurrentSolved && (
                      <span className="solved-pill">✓ Solved</span>
                    )}
                  </div>

                  <button
                    className="ghost-btn"
                    onClick={() => setPage('library')}
                  >
                    Browse problems ↗
                  </button>
                </div>

                <h1>{selected.title}</h1>

                <div className="tags">
                  <span
                    className={`difficulty ${selected.difficulty.toLowerCase()}`}
                  >
                    {selected.difficulty}
                  </span>

                  {(selected.topics || [selected.topic]).map(t => (
                    <span className="topic-tag" key={t}>
                      {t}
                    </span>
                  ))}
                </div>

                <div className="problem-body">
                  <p>{selected.description}</p>

                  {selected.inputFormat && (
                    <div className="io-block">
                      <strong>Input format</strong>
                      <p>{selected.inputFormat}</p>
                    </div>
                  )}

                  {selected.outputFormat && (
                    <div className="io-block">
                      <strong>Output format</strong>
                      <p>{selected.outputFormat}</p>
                    </div>
                  )}

                  {selected.examples?.map((ex, i) => (
                    <div className="example" key={i}>
                      <b>Example {i + 1}</b>

                      <div>
                        <span>Input</span>
                        <code>{ex.input || '(empty)'}</code>
                      </div>

                      <div>
                        <span>Output</span>
                        <code>
                          {ex.output === '' ? '(empty output)' : ex.output}
                        </code>
                      </div>
                    </div>
                  ))}

                  <h3>Constraints</h3>

                  <ul>
                    {selected.constraints?.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="problem-footer">
                  <button
                    className="outline-btn"
                    onClick={() => selectProblem(prevProblem)}
                  >
                    ← Previous
                  </button>
                  <button
                    className="outline-btn"
                    onClick={() => selectProblem(nextProblem)}
                  >
                    Next problem →
                  </button>
                </div>
              </section>

              {/* EDITOR PANEL */}
              <section
                className={`editor-panel ${
                  mobilePanel === 'editor' ? 'mobile-show' : ''
                }`}
              >
                <div className="editor-toolbar">
                  <div className="editor-label">
                    <span className="editor-icon">⌘</span>
                    Editor
                    {isModified && <span className="draft-dot" title="Unsaved draft saved locally" />}
                  </div>

                  <select
                    aria-label="Programming language"
                    className="language-select"
                    value={language}
                    onChange={e => changeLanguage(e.target.value)}
                  >
                    {LANGUAGES.map(l => (
                      <option value={l.id} key={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>

                  <button
                    className="reset-btn"
                    onClick={reset}
                    title="Restore starter code for this problem and language"
                  >
                    ↺ Reset
                  </button>
                </div>

                <div className="editor-wrap">
                  <Editor
                    height="100%"
                    language={language === 'cpp' ? 'cpp' : language}
                    theme="vs-dark"
                    value={code}
                    onChange={handleCodeChange}
                    options={{
                      fontSize: 14,
                      minimap: { enabled: false },
                      automaticLayout: true,
                      scrollBeyondLastLine: false,
                      tabSize: 2,
                      padding: { top: 14 },
                      wordWrap: 'on'
                    }}
                  />
                </div>

                {/* CUSTOM INPUT */}
                <div className="input-area">
                  <div className="input-header">
                    <label>
                      Standard input <span>Optional · stdin</span>
                    </label>
                    <button
                      className="ghost-btn custom-run-btn"
                      onClick={runCustomOnly}
                      disabled={running}
                      title="Run only with the custom input below"
                    >
                      Run custom only
                    </button>
                  </div>

                  <textarea
                    value={stdin}
                    onChange={e => setStdin(e.target.value)}
                    placeholder="Enter custom input… (if provided, Run code evaluates tests and custom input)"
                    rows={2}
                  />
                </div>

                {/* RUN BUTTONS */}
                <div className="runbar">
                  <button
                    className="run-btn"
                    onClick={run}
                    disabled={running}
                  >
                    <span>▶</span>
                    {running ? 'Running…' : 'Run code'}
                  </button>

                  <button
                    className={`mark-btn ${isCurrentSolved ? 'solved' : ''}`}
                    onClick={toggleSolved}
                  >
                    {isCurrentSolved ? '✓ Solved' : '✓ Mark solved'}
                  </button>
                </div>

                {/* EXECUTION OUTPUT */}
                {output && (
                  <div className="output-panel">
                    <div className="output-title">
                      <b>Execution result</b>

                      <span
                        className={`result-status ${
                          output.status === 'Accepted' ||
                          output.status?.includes('successful') ||
                          output.status?.includes('Passed')
                            ? 'good'
                            : ''
                        }`}
                      >
                        {output.status}
                      </span>
                    </div>

                    {/* TEST CASE RESULTS */}
                    {output.testResults && (
                      <div className="test-summary">
                        <p>
                          <strong>
                            {output.passedCount}/{output.totalCount}
                          </strong>{' '}
                          test cases passed
                        </p>

                        {output.testResults.map((test, i) => (
                          <div
                            className={`example test-card ${
                              test.passed ? 'passed' : 'failed'
                            }`}
                            key={i}
                          >
                            <b>
                              Test {test.testNumber}: {test.status}
                            </b>

                            {test.input !== undefined && (
                              <div>
                                <span>Input</span>
                                <code>{test.input || '(empty)'}</code>
                              </div>
                            )}

                            {test.expected !== undefined && (
                              <div>
                                <span>Expected</span>
                                <code>
                                  {test.expected === ''
                                    ? '(empty output)'
                                    : String(test.expected)}
                                </code>
                              </div>
                            )}

                            {test.stdout !== undefined && (
                              <div>
                                <span>Output</span>
                                <code>
                                  {test.stdout === ''
                                    ? '(empty output)'
                                    : String(test.stdout)}
                                </code>
                              </div>
                            )}

                            {test.compileOutput && (
                              <pre className="output-error">
                                {test.compileOutput}
                              </pre>
                            )}

                            {test.stderr && (
                              <pre className="output-error">
                                {test.stderr}
                              </pre>
                            )}

                            {test.message && (
                              <pre className="output-error">
                                {test.message}
                              </pre>
                            )}

                            {test.time != null && (
                              <small>
                                Time: {test.time}s · Memory:{' '}
                                {test.memory ?? '—'} KB
                              </small>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* CUSTOM INPUT OUTPUT (WHEN PROVIDED ALONGSIDE TESTS) */}
                    {customOutput && (
                      <div className="example custom-result">
                        <b>Custom input output · {customOutput.status}</b>
                        {customOutput.stdout && <pre>{customOutput.stdout}</pre>}
                        {customOutput.stderr && (
                          <pre className="output-error">{customOutput.stderr}</pre>
                        )}
                        {customOutput.compileOutput && (
                          <pre className="output-error">
                            {customOutput.compileOutput}
                          </pre>
                        )}
                        {!customOutput.stdout &&
                          !customOutput.stderr &&
                          !customOutput.compileOutput && (
                            <p className="muted">(empty output)</p>
                          )}
                      </div>
                    )}

                    {/* GENERAL ERRORS (single-run mode or request errors) */}
                    {!output.testResults && output.compileOutput && (
                      <pre className="output-error">{output.compileOutput}</pre>
                    )}

                    {!output.testResults && output.stderr && (
                      <pre className="output-error">{output.stderr}</pre>
                    )}

                    {!output.testResults && output.stdout && (
                      <pre>{output.stdout}</pre>
                    )}

                    {!output.testResults && output.message && (
                      <pre>{output.message}</pre>
                    )}

                    {/* TIME AND MEMORY */}
                    {output.time != null && (
                      <small>
                        Time: {output.time}s · Memory: {output.memory ?? '—'} KB
                      </small>
                    )}

                    {/* EMPTY OUTPUT */}
                    {!output.testResults &&
                      !output.stdout &&
                      !output.stderr &&
                      !output.compileOutput &&
                      !output.message && (
                        <p className="muted">No output returned.</p>
                      )}

                    {output.mode === 'run' && (
                      <p className="muted">
                        Custom input execution only (not evaluated against test cases).
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* AI MENTOR PANEL */}
              <section
                className={`mentor-panel ${
                  mobilePanel === 'mentor' ? 'mobile-show' : ''
                }`}
              >
                <div className="mentor-header">
                  <div className="mentor-icon">✦</div>

                  <div>
                    <h2>AI Mentor</h2>
                    <p>Guidance without giving it away</p>
                  </div>

                  <span className="ai-badge">AI</span>
                </div>

                <div className="mentor-content">
                  {hintHistory.length === 0 && (
                    <div className="mentor-intro">
                      <div className="mentor-illustration">✧</div>

                      <h3>Stuck? Let&apos;s think it through.</h3>

                      <p>
                        I&apos;ll guide you toward the solution with
                        progressive hints, not complete code.
                      </p>
                    </div>
                  )}

                  {hintNotice && (
                    <div className="hint-notice">{hintNotice}</div>
                  )}

                  {hintError && (
                    <div className="hint-error">{hintError}</div>
                  )}

                  {/* ALL RECEIVED HINTS */}
                  {hintHistory.map(item => (
                    <div className="hint-card" key={item.level}>
                      <div className="hint-card-title">
                        <span>✦</span> Hint {item.level} · {item.title}
                      </div>

                      <div className="hint-text">{item.text}</div>
                    </div>
                  ))}

                  {/* HINT PROGRESSION */}
                  <div className="hint-steps">
                    {HINT_LEVELS.map(step => (
                      <div
                        key={step.level}
                        className={`hint-step ${
                          hintLevel >= step.level
                            ? 'done'
                            : hintLevel + 1 === step.level
                            ? 'next'
                            : ''
                        }`}
                      >
                        <span>{step.level}</span>
                        {step.title}
                      </div>
                    ))}
                  </div>
                </div>

                {/* MENTOR ACTIONS */}
                <div className="mentor-actions">
                  <button
                    className="hint-btn"
                    onClick={requestHint}
                    disabled={hintBusy || hintLevel >= 4}
                  >
                    <span>✦</span>

                    {hintBusy
                      ? 'Thinking…'
                      : hintLevel >= 4
                      ? 'All 4 hints used'
                      : hintLevel === 0
                      ? 'Give me a hint'
                      : `Next: ${HINT_LEVELS[hintLevel]?.title}`}
                  </button>

                  {hintLevel > 0 && (
                    <button
                      className="clear-hints"
                      onClick={() => {
                        setHintHistory([]);
                        setHintLevel(0);
                        setHintNotice('');
                        setHintError('');
                      }}
                    >
                      Clear hints
                    </button>
                  )}

                  <small>Hint progression · {hintLevel}/4</small>
                </div>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// STAT CARD
function Stat({ label, value }) {
  return (
    <div className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

// PROBLEM TABLE
function ProblemTable({ items, progress, onSelect }) {
  return (
    <div className="problem-table">
      <div className="table-head">
        <span>#</span>
        <span>Status</span>
        <span>Problem</span>
        <span>Topic</span>
        <span>Difficulty</span>
      </div>

      {items.map(p => (
        <button
          className="table-row"
          key={p.id}
          onClick={() => onSelect(p)}
        >
          <span className="row-id">{p.id}</span>

          <span>
            {progress[p.id]?.solved ? (
              <span className="solved-check" title="Solved">✓</span>
            ) : progress[p.id]?.attempted ? (
              <span className="attempt-dot" title="Attempted">•</span>
            ) : (
              <span className="empty-dot" title="Unsolved" />
            )}
          </span>

          <span className="row-title">{p.title}</span>

          <span className="table-topic">{p.topic}</span>

          <span>
            <span className={`difficulty ${p.difficulty.toLowerCase()}`}>
              {p.difficulty}
            </span>
          </span>
        </button>
      ))}

      {!items.length && (
        <div className="empty-state">
          No problems match these filters.
        </div>
      )}
    </div>
  );
}
