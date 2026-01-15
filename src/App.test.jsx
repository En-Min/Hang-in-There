import { render, screen, within, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const getGoalCard = () => screen.getByText('Goal progress').closest('.card');

describe('App', () => {
  beforeEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('renders branding and default tab', () => {
    render(<App />);

    expect(screen.getByText('hang-in-there')).toBeInTheDocument();
    expect(screen.getByText('daily dead-hang log')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Today' })).toHaveClass('active');
    expect(screen.getByText('Goal progress')).toBeInTheDocument();
  });

  test('shows capped goal progress based on total time', () => {
    render(<App />);

    const goalCard = getGoalCard();
    const progressBar = goalCard.querySelector('.progress-bar');

    expect(progressBar).toBeInTheDocument();
    expect(progressBar).toHaveStyle({ width: '100%' });
  });

  test('renders today attempts list', () => {
    render(<App />);

    const attemptsCard = screen.getByText('Attempts').closest('.card');
    const attempts = within(attemptsCard).getAllByRole('listitem');

    expect(attempts.length).toBeGreaterThanOrEqual(3);
    expect(within(attemptsCard).getAllByText('Neutral grip').length).toBeGreaterThan(0);
    expect(within(attemptsCard).getByText('Towel')).toBeInTheDocument();
  });

  test('switches to history tab with chart and badges', async () => {
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'History' }));

    expect(screen.getByRole('button', { name: 'History' })).toHaveClass('active');
    expect(screen.getByText('Best hangs (last 7 days)')).toBeInTheDocument();
    expect(screen.getByText('Badges')).toBeInTheDocument();

    const chart = screen.getByText('Best hangs (last 7 days)').closest('.card');
    const columns = chart.querySelectorAll('.chart-column');
    expect(columns).toHaveLength(7);
  });

  test('history cards render attempts when history tab is active', async () => {
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'History' }));

    const historyCards = document.querySelectorAll('.history-card');
    expect(historyCards.length).toBeGreaterThan(0);

    // Click View button to expand the first history card
    const viewButton = within(historyCards[0]).getByRole('button', { name: 'View' });
    await user.click(viewButton);

    const attemptRows = within(historyCards[0]).getAllByRole('listitem');
    expect(attemptRows.length).toBeGreaterThanOrEqual(3);
  });

  test('settings button opens and closes the modal', async () => {
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close settings' }));
    expect(screen.queryByRole('dialog', { name: 'Settings' })).not.toBeInTheDocument();
  });

  test('timer increments and saves an attempt', async () => {
    vi.useFakeTimers();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => {
      vi.advanceTimersByTime(3200);
    });

    expect(screen.getByText('00:03.20')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save attempt' }));

    const attemptsCard = screen.getByText('Attempts').closest('.card');
    const attempts = within(attemptsCard).getAllByRole('listitem');
    expect(attempts.length).toBeGreaterThanOrEqual(4);
  });

  test('manual entry saves a new attempt', async () => {
    render(<App />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Duration'), '45');
    await user.click(screen.getByRole('button', { name: 'Save manual attempt' }));

    const attemptsCard = screen.getByText('Attempts').closest('.card');
    const attempts = within(attemptsCard).getAllByRole('listitem');
    expect(attempts.length).toBeGreaterThanOrEqual(4);
  });

  test('edit and delete update attempts list', async () => {
    render(<App />);
    const user = userEvent.setup();

    const attemptsCard = screen.getByText('Attempts').closest('.card');
    const firstEdit = within(attemptsCard).getAllByRole('button', { name: 'Edit' })[0];
    await user.click(firstEdit);

    expect(screen.getByRole('dialog', { name: 'Edit attempt' })).toBeInTheDocument();
    const editDuration = screen.getByLabelText('Edit duration');
    await user.clear(editDuration);
    await user.type(editDuration, '90');
    await user.click(screen.getByRole('button', { name: 'Save edit' }));

    expect(screen.queryByRole('dialog', { name: 'Edit attempt' })).not.toBeInTheDocument();

    const deleteButtons = within(attemptsCard).getAllByRole('button', { name: 'Delete' });
    await user.click(deleteButtons[0]);
    const attemptsAfter = within(attemptsCard).getAllByRole('listitem');
    expect(attemptsAfter.length).toBeGreaterThanOrEqual(2);
  });
});
