/**
 * Pawsistant Card — Standalone forms tests
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { openBackdateForm, openWeightForm, openEditForm, _ensureFormStyles } from '../src/standalone-forms.js';

// Mock hass
function mockHass() {
  return {
    states: {},
    callService: vi.fn().mockResolvedValue(undefined),
  };
}

describe('_ensureFormStyles', () => {
  it('injects styles into a container', () => {
    const container = document.createElement('div');
    _ensureFormStyles(container);
    const style = container.querySelector('[data-pawsistant-forms]');
    expect(style).not.toBeNull();
    expect(style.tagName).toBe('STYLE');
  });

  it('does not duplicate styles on second call', () => {
    const container = document.createElement('div');
    _ensureFormStyles(container);
    _ensureFormStyles(container);
    const styles = container.querySelectorAll('[data-pawsistant-forms]');
    expect(styles.length).toBe(1);
  });
});

describe('openBackdateForm', () => {
  it('resolves with timestamp on submit', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '💩', label: 'Poop', color: '#888' };

    const promise = openBackdateForm({
      container,
      meta,
      hass,
      dog: 'Sharky',
      eventType: 'poop',
    });

    // Simulate clicking submit
    const submitBtn = container.querySelector('#pbc-form-submit');
    expect(submitBtn).not.toBeNull();
    submitBtn.click();

    const result = await promise;
    expect(result).not.toBeNull();
    expect(result.timestamp).toBeDefined();
    expect(typeof result.cleanup).toBe('function');
    expect(hass.callService).toHaveBeenCalledWith('pawsistant', 'log_event', expect.objectContaining({
      dog: 'Sharky',
      event_type: 'poop',
    }), undefined, true, true);
    // An older backend answers with no id, so there is nothing to undo.
    expect(result.eventId).toBeNull();
  });

  it('returns the new event id for an undo', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    hass.callService.mockResolvedValue({ response: { event_id: 'ev-1' } });
    const meta = { emoji: '🧻', label: 'Roll', color: '#888' };
    const promise = openBackdateForm({ container, meta, hass, dog: 'Sharky', eventType: 'roll' });
    container.querySelector('#pbc-form-submit').click();
    const result = await promise;
    expect(result.eventId).toBe('ev-1');
  });

  it('shows what the log takes from a counted supply', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    hass.states['number.rolls_spares'] = {
      state: '3',
      attributes: { unit_of_measurement: 'roll', status: 'ok', reorder_at: 1 },
    };
    const meta = {
      emoji: '🧻', label: 'Roll', color: '#888',
      supply: { entity_id: 'number.rolls_spares', amount: 1, name: 'Poop bag rolls' },
    };
    openBackdateForm({ container, meta, hass, dog: 'Sharky', eventType: 'roll' });
    const line = container.querySelector('.stock-line');
    expect(line).not.toBeNull();
    expect(line.textContent).toBe('Takes 1 roll · 3 → 2 left');
    // The line sits above the note field.
    expect(line.nextElementSibling.classList.contains('form-field')).toBe(true);
  });

  it('shows no stock line for a type without a supply', () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '💩', label: 'Poop', color: '#888' };
    openBackdateForm({ container, meta, hass, dog: 'Sharky', eventType: 'poop' });
    expect(container.querySelector('.stock-line')).toBeNull();
  });

  it('resolves null on cancel', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '💩', label: 'Poop', color: '#888' };

    const promise = openBackdateForm({
      container,
      meta,
      hass,
      dog: 'Sharky',
      eventType: 'poop',
    });

    const cancelBtn = container.querySelector('#pbc-form-cancel');
    expect(cancelBtn).not.toBeNull();
    cancelBtn.click();

    const result = await promise;
    expect(result).toBeNull();
  });
});

describe('openWeightForm', () => {
  it('validates weight range (rejects invalid)', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '⚖️', label: 'Weight', color: '#888' };

    const promise = openWeightForm({
      container,
      meta,
      hass,
      dog: 'Sharky',
    });

    // Set an invalid weight and submit
    const input = container.querySelector('#pbc-weight-input');
    input.value = '0'; // below min of 1
    const submitBtn = container.querySelector('#pbc-form-submit');
    submitBtn.click();

    // Form should NOT have resolved — callService should not be called
    expect(hass.callService).not.toHaveBeenCalled();

    // Cancel to clean up
    container.querySelector('#pbc-form-cancel').click();
    const result = await promise;
    expect(result).toBeNull();
  });

  it('resolves null on cancel', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '⚖️', label: 'Weight', color: '#888' };

    const promise = openWeightForm({
      container,
      meta,
      hass,
      dog: 'Sharky',
    });

    container.querySelector('#pbc-form-cancel').click();
    const result = await promise;
    expect(result).toBeNull();
  });
});

describe('weight form note', () => {
  const meta = { emoji: '⚖️', label: 'Weight', color: '#888' };

  it('has a note input and sends the note with the weight', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const promise = openWeightForm({ container, meta, hass, dog: 'Sharky' });
    container.querySelector('#pbc-weight-input').value = '30';
    container.querySelector('#pbc-weight-note').value = '  after dinner ';
    container.querySelector('#pbc-form-submit').click();
    await promise;
    expect(hass.callService).toHaveBeenCalledWith('pawsistant', 'log_event', expect.objectContaining({
      event_type: 'weight',
      value: 30,
      note: 'after dinner',
    }));
  });

  it('sends no note key when the note is empty', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const promise = openWeightForm({ container, meta, hass, dog: 'Sharky' });
    container.querySelector('#pbc-weight-input').value = '30';
    container.querySelector('#pbc-form-submit').click();
    await promise;
    expect(hass.callService.mock.calls[0][2]).not.toHaveProperty('note');
  });

  it('edit form pre-fills the note and sends it back unchanged', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const promise = openEditForm({
      container, hass, meta, eventType: 'weight', eventId: 'w1', value: '22', note: 'vet "visit"',
    });
    expect(container.querySelector('#pbc-edit-note').value).toBe('vet "visit"');
    container.querySelector('#pbc-edit-form-submit').click();
    await promise;
    expect(hass.callService).toHaveBeenCalledWith('pawsistant', 'update_event', expect.objectContaining({
      event_id: 'w1',
      value: 22,
      note: 'vet "visit"',
    }));
  });

  it('edit form sends an empty string to clear the note', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const promise = openEditForm({
      container, hass, meta, eventType: 'weight', eventId: 'w1', value: '22', note: 'old',
    });
    container.querySelector('#pbc-edit-note').value = '';
    container.querySelector('#pbc-edit-form-submit').click();
    await promise;
    expect(hass.callService).toHaveBeenCalledWith('pawsistant', 'update_event', expect.objectContaining({
      note: '',
    }));
  });
});

describe('openEditForm', () => {
  it('submits timestamp and prefilled note via update_event', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '💧', label: 'Pee', color: '#888' };

    const promise = openEditForm({
      container,
      hass,
      meta,
      eventType: 'pee',
      eventId: 'e1',
      timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      note: 'at park',
    });

    const noteInput = container.querySelector('#pbc-edit-note');
    expect(noteInput.value).toBe('at park');
    // The shared time-chooser starts in slider mode for recent events.
    const slider = container.querySelector('#pbc-ed-minutes-slider');
    expect(slider.value).toBe('5');

    container.querySelector('#pbc-edit-form-submit').click();
    const result = await promise;
    expect(result).not.toBeNull();
    expect(typeof result.cleanup).toBe('function');
    expect(hass.callService).toHaveBeenCalledWith('pawsistant', 'update_event', expect.objectContaining({
      event_id: 'e1',
      note: 'at park',
      timestamp: expect.any(String),
    }));
  });

  it('sends an empty note to clear it', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '💧', label: 'Pee', color: '#888' };

    const promise = openEditForm({
      container,
      hass,
      meta,
      eventType: 'pee',
      eventId: 'e1',
      note: 'old note',
    });

    container.querySelector('#pbc-edit-note').value = '';
    container.querySelector('#pbc-edit-form-submit').click();
    await promise;
    expect(hass.callService).toHaveBeenCalledWith('pawsistant', 'update_event', expect.objectContaining({
      event_id: 'e1',
      note: '',
    }));
  });

  it('converts kg input back to lbs for weight events', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '⚖️', label: 'Weight', color: '#888' };

    const promise = openEditForm({
      container,
      hass,
      meta,
      eventType: 'weight',
      eventId: 'e2',
      value: '22', // stored lbs
      displayUnit: 'kg',
    });

    const input = container.querySelector('#pbc-edit-weight-input');
    expect(parseFloat(input.value)).toBeCloseTo(10, 1); // 22 lbs ≈ 10 kg

    input.value = '10';
    container.querySelector('#pbc-edit-form-submit').click();
    await promise;
    expect(hass.callService).toHaveBeenCalledWith('pawsistant', 'update_event', expect.objectContaining({
      event_id: 'e2',
      value: 22, // round(10 * 2.20462, 1)
    }));
  });

  it('resolves null on cancel without calling the service', async () => {
    const container = document.createElement('div');
    const hass = mockHass();
    const meta = { emoji: '💧', label: 'Pee', color: '#888' };

    const promise = openEditForm({
      container,
      hass,
      meta,
      eventType: 'pee',
      eventId: 'e1',
    });

    container.querySelector('#pbc-edit-form-cancel').click();
    const result = await promise;
    expect(result).toBeNull();
    expect(hass.callService).not.toHaveBeenCalled();
    expect(container.querySelector('.inline-form')).toBeNull();
  });
});
