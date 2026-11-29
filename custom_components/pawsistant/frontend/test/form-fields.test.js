/**
 * Pawsistant — shared form fields (form-fields.ts)
 */
import { describe, it, expect } from 'vitest';
import { noteFieldHTML, weightFieldHTML, lbsToDisplay, readWeightLbs, readTrimmed } from '../src/form-fields.js';

function mount(html) {
  const el = document.createElement('div');
  el.innerHTML = html;
  return el;
}

describe('noteFieldHTML', () => {
  it('uses the given id and escapes the saved note', () => {
    const el = mount(noteFieldHTML('my-note', 'a "quoted" <b>note</b>'));
    const input = el.querySelector('#my-note');
    expect(input.value).toBe('a "quoted" <b>note</b>');
    expect(el.querySelector('label').getAttribute('for')).toBe('my-note');
    expect(el.querySelector('b')).toBeNull();
  });

  it('is empty by default', () => {
    expect(mount(noteFieldHTML('n')).querySelector('#n').value).toBe('');
  });
});

describe('weightFieldHTML', () => {
  it('shows the value and the unit', () => {
    const el = mount(weightFieldHTML('w', 'kg', 12.5));
    expect(el.querySelector('#w').value).toBe('12.5');
    expect(el.querySelector('.weight-unit').textContent).toBe('kg');
  });

  it('is empty for no value', () => {
    expect(mount(weightFieldHTML('w', 'lbs', null)).querySelector('#w').value).toBe('');
  });
});

describe('weight conversion', () => {
  it('converts stored pounds to the display unit', () => {
    expect(lbsToDisplay('22', 'kg')).toBeCloseTo(10, 1);
    expect(lbsToDisplay('22', 'lbs')).toBe('22');
    expect(lbsToDisplay('', 'kg')).toBe('');
    expect(lbsToDisplay(undefined, 'kg')).toBe('');
  });

  it('reads a weight as pounds, converting from kg', () => {
    const el = mount(weightFieldHTML('w', 'kg', null));
    const input = el.querySelector('#w');
    input.value = '10';
    expect(readWeightLbs(input, 'kg')).toBe(22);
    expect(readWeightLbs(input, 'lbs')).toBe(10);
  });

  it('rejects a value outside 1 to 999 and marks the input', () => {
    const input = mount(weightFieldHTML('w', 'lbs', null)).querySelector('#w');
    for (const bad of ['', '0', '1000', 'abc']) {
      input.value = bad;
      input.style.outline = '';
      expect(readWeightLbs(input, 'lbs')).toBeNull();
      expect(input.style.outline).not.toBe('');
    }
  });
});

describe('readTrimmed', () => {
  it('trims the input value', () => {
    const el = mount(noteFieldHTML('n'));
    el.querySelector('#n').value = '  hi  ';
    expect(readTrimmed(el, '#n')).toBe('hi');
  });
});
