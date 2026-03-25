import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { problems } from '../data/problems';
import { getProblemRoute } from '../lib/problem-paths';
import { readProgressMap } from '../lib/storage';
import type { Difficulty, ProblemProgress } from '../types';

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function difficultyClass(difficulty: Difficulty) {
  if (difficulty === 'Starter') {
    return 'difficulty-badge--starter';
  }

  if (difficulty === 'Core') {
    return 'difficulty-badge--core';
  }

  return 'difficulty-badge--stretch';
}

function statusClass(progress?: ProblemProgress) {
  if (!progress) {
    return 'problem-status--idle';
  }

  if (progress.solved) {
    return 'problem-status--passed';
  }

  return progress.lastStatus === 'runtime' ? 'problem-status--runtime' : 'problem-status--failed';
}

function HomePage() {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [progressMap, setProgressMap] = useState<Record<string, ProblemProgress>>(() => readProgressMap());
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    const onFocus = () => {
      setProgressMap(readProgressMap());
    };

    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const filteredProblems = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    return problems.filter((problem) => {
      const matchesDifficulty = difficulty === 'All' || problem.difficulty === difficulty;
      const matchesSearch =
        query.length === 0
          ? true
          : `${problem.id} ${problem.title} ${problem.topics.join(' ')}`.toLowerCase().includes(query);

      return matchesDifficulty && matchesSearch;
    });
  }, [deferredSearch, difficulty]);

  const solved = Object.values(progressMap).filter((entry) => entry.solved).length;
  const attempted = Object.keys(progressMap).length;

  return (
    <div className="catalog-page">
      <div className="catalog-page__hero">
        <div className="catalog-page__hero-copy">
          <span className="eyebrow">CSES Dynamic Programming</span>
          <h1>C++ practice workspace</h1>
          <p>
            Browse the official CSES DP set, open a dedicated solve view for any problem, and submit full C++17 code
            against a local compiler-backed judge.
          </p>
        </div>

        <div className="hero-stats">
          <div className="hero-stat">
            <span>Solved</span>
            <strong>{solved}</strong>
          </div>
          <div className="hero-stat">
            <span>Attempted</span>
            <strong>{attempted}</strong>
          </div>
          <div className="hero-stat">
            <span>Total</span>
            <strong>{problems.length}</strong>
          </div>
        </div>
      </div>

      <div className="catalog-toolbar">
        <label className="catalog-search">
          <span>Search problems</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Dice, LIS, interval, digit DP..."
          />
        </label>

        <div className="catalog-filters">
          {(['All', 'Starter', 'Core', 'Stretch'] as const).map((option) => (
            <button
              key={option}
              type="button"
              className={clsx('catalog-filter', difficulty === option && 'catalog-filter--active')}
              onClick={() => setDifficulty(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-grid">
        {filteredProblems.map((problem) => {
          const progress = progressMap[problem.id];

          return (
            <article key={problem.id} className="problem-card">
              <div className="problem-card__head">
                <div>
                  <span className="problem-card__id">Problem {problem.id}</span>
                  <h2>{problem.title}</h2>
                </div>
                <span className={clsx('difficulty-badge', difficultyClass(problem.difficulty))}>
                  {problem.difficulty}
                </span>
              </div>

              <p className="problem-card__summary">{stripHtml(problem.summaryHtml)}</p>

              <div className="problem-card__topics">
                {problem.topics.slice(0, 3).map((topic) => (
                  <span key={topic} className="topic-pill">
                    {topic}
                  </span>
                ))}
              </div>

              <div className="problem-card__footer">
                <div className="problem-card__status">
                  <span className={clsx('problem-status', statusClass(progress))} />
                  <span>{progress?.solved ? 'Solved' : progress ? `Attempts: ${progress.attempts}` : 'Unattempted'}</span>
                </div>

                <Link to={getProblemRoute(problem)} className="solve-link">
                  Solve Problem
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default HomePage;
