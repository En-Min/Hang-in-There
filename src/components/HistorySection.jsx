import { useState } from 'react';
import { formatDuration, formatTimeLabel } from '../utils/time';

export default function HistorySection({ goalSec, chartDays, historyDays, badgeStats }) {
  const [expandedDay, setExpandedDay] = useState(null);

  const toggleDay = (dateKey) => {
    setExpandedDay(expandedDay === dateKey ? null : dateKey);
  };

  return (
    <section className="section">
      <div className="section-header">
        <h2>History + Insights</h2>
        <p>See progress trends and past attempts</p>
      </div>

      <div className="grid">
        <article className="card chart-card">
          <div className="card-header">
            <h3>Best hangs (last 7 days)</h3>
            <span className="small">Target {formatDuration(goalSec)}</span>
          </div>
          <div className="chart">
            {chartDays.map((entry) => {
              const percentage = Math.min(100, (entry.bestSec / goalSec) * 100);
              const metGoal = entry.bestSec >= goalSec;
              return (
                <div key={entry.dateKey} className="chart-column">
                  <div className="chart-tooltip">
                    <div className="chart-tooltip-value">{formatDuration(entry.bestSec)}</div>
                    <div className="chart-tooltip-label">
                      {metGoal ? 'Goal met!' : `${Math.round(percentage)}% of goal`}
                    </div>
                  </div>
                  <div
                    className={`chart-bar${metGoal ? ' chart-bar-success' : ''}`}
                    style={{ height: `${Math.max(4, percentage)}%` }}
                  />
                  <span>{entry.day}</span>
                </div>
              );
            })}
          </div>
          <div className="chart-legend">
            <div className="chart-legend-item">
              <span className="chart-legend-line" />
              <span>Goal: {formatDuration(goalSec)}</span>
            </div>
          </div>
        </article>

        <article className="card badge-card">
          <div className="card-header">
            <h3>Badges</h3>
            <span className="small">Earned and in-progress</span>
          </div>
          <div className="badges">
            <div className={badgeStats.goalHit ? 'badge achieved' : 'badge'}>
              <span className="badge-icon badge-icon--goal" aria-hidden="true" />
              <div>
                <span className="badge-title">{formatDuration(goalSec)} Club</span>
                <span className="small">Hit goal once</span>
              </div>
            </div>
            <div className={badgeStats.streak3 ? 'badge achieved' : 'badge'}>
              <span className="badge-icon badge-icon--streak" aria-hidden="true" />
              <div>
                <span className="badge-title">Streak 3</span>
                <span className="small">3 days in a row</span>
              </div>
            </div>
            <div className={badgeStats.attempts10 ? 'badge achieved' : 'badge'}>
              <span className="badge-icon badge-icon--grip" aria-hidden="true" />
              <div>
                <span className="badge-title">Grip Builder</span>
                <span className="small">10 total attempts</span>
              </div>
            </div>
          </div>
        </article>

        <div className="history-list">
          {historyDays.length === 0 ? (
            <article className="card">
              <div className="empty-state">
                <div className="empty-state-icon">📅</div>
                <div className="empty-state-title">No history yet</div>
                <p className="empty-state-hint">
                  Your past training days will appear here once you start logging hangs.
                </p>
              </div>
            </article>
          ) : (
            historyDays.map((day, index) => {
              const isExpanded = expandedDay === day.dateKey;
              const metGoal = day.bestSec >= goalSec;
              return (
                <article
                  key={day.dateKey}
                  className={`card history-card${metGoal ? ' history-card-success' : ''}`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="history-summary">
                    <div>
                      <h3>
                        {day.dateLabel}
                        {metGoal && <span className="goal-badge">Goal</span>}
                      </h3>
                      <p>
                        Total {formatDuration(day.totalSec)} · Best {formatDuration(day.bestSec)} · {day.attemptsCount}{' '}
                        {day.attemptsCount === 1 ? 'attempt' : 'attempts'}
                      </p>
                    </div>
                    <button
                      className={`ghost-button expand-button${isExpanded ? ' expanded' : ''}`}
                      type="button"
                      onClick={() => toggleDay(day.dateKey)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? 'Hide' : 'View'}
                    </button>
                  </div>
                  {isExpanded && (
                    <ul className="attempts-list">
                      {day.attempts.map((attempt) => (
                        <li key={attempt.id} className="attempt-row">
                          <div>
                            <span className="value">{formatDuration(attempt.durationSec)}</span>
                            {attempt.preset && <span className="tag">{attempt.preset}</span>}
                            {attempt.note && <span className="note">{attempt.note}</span>}
                          </div>
                          <div className="attempt-actions">
                            <span className="time">{formatTimeLabel(attempt.dateKey, attempt.timeValue)}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
