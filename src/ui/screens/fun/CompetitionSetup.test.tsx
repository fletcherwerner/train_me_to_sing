import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { markMicCheckPassed } from '../../../storage/micCheck';
import { CompetitionSetup, type CompetitionDraft } from './CompetitionSetup';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function Setup() {
  const [draft, setDraft] = useState<CompetitionDraft>({
    count: 2,
    names: Array.from({ length: 20 }, (_, i) => `Singer ${i + 1}`),
    keyPc: 0,
  });
  return <CompetitionSetup draft={draft} onChange={setDraft} onStart={() => undefined} starting={false} />;
}
const renderSetup = () =>
  render(
    <MemoryRouter>
      <Setup />
    </MemoryRouter>,
  );

const count = () => screen.getByTestId('competitor-count').textContent;
const more = () => screen.getByRole('button', { name: 'One competitor more' });
const fewer = () => screen.getByRole('button', { name: 'One competitor fewer' });
const field = (n: number) => screen.getByTestId(`competitor-name-${n}`) as HTMLInputElement;

describe('CompetitionSetup', () => {
  it('starts with 2 prefilled singers in the key of C', () => {
    renderSetup();
    expect(count()).toBe('2');
    expect([field(1).value, field(2).value]).toEqual(['Singer 1', 'Singer 2']);
    expect((screen.getByTestId('competition-key') as HTMLSelectElement).selectedOptions[0].textContent).toBe('C');
    expect(screen.getByTestId('competition-key').querySelectorAll('option')).toHaveLength(12);
  });

  it('keeps names typed when the count goes from 3 to 2 and back to 3', () => {
    renderSetup();
    fireEvent.click(more());
    fireEvent.change(field(3), { target: { value: 'Cy' } });
    fireEvent.click(fewer());
    expect(screen.queryByTestId('competitor-name-3')).toBeNull();
    fireEvent.click(more());
    expect(field(3).value).toBe('Cy');
  });

  it('limits the stepper to 1 to 20', () => {
    renderSetup();
    fireEvent.click(fewer());
    expect(count()).toBe('1');
    expect(fewer()).toBeDisabled();
    for (let i = 0; i < 25; i++) fireEvent.click(more());
    expect(count()).toBe('20');
    expect(more()).toBeDisabled();
    expect(screen.getAllByRole('textbox')).toHaveLength(20);
  });

  it('offers the mic check only until it has passed', () => {
    renderSetup();
    expect(screen.getByRole('link', { name: 'Check the mic first' })).toBeInTheDocument();
    cleanup();
    markMicCheckPassed();
    renderSetup();
    expect(screen.queryByRole('link', { name: 'Check the mic first' })).toBeNull();
  });
});
