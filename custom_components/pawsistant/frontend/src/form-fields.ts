/**
 * Pawsistant Card — shared form fields
 *
 * The main card (forms.ts) and the button card (standalone-forms.ts) show the same
 * fields. Build each field here, once, so a change reaches every form. The caller gives
 * the element id, because the two cards use different id prefixes.
 */

import { T } from './i18n';
import { _escapeHTML } from './utils';

/** Pounds per kilogram. The store always keeps weight in pounds. */
const LBS_PER_KG = 2.20462;

/** The note input. Every event type has one, weight included. */
export function noteFieldHTML(id: string, note = ''): string {
  return `
      <div class="form-field">
        <label class="form-label" for="${id}">${T('form.note_optional')}</label>
        <input type="text" id="${id}" placeholder="${_escapeHTML(T('form.note_placeholder'))}" value="${_escapeHTML(note)}" />
      </div>`;
}

/** The weight input with its unit. `value` is in the display unit. */
export function weightFieldHTML(id: string, unit: string, value: number | string | null): string {
  return `
      <div class="form-field">
        <label class="form-label" for="${id}">${T('form.weight_label', { unit: _escapeHTML(unit) })}</label>
        <div class="weight-input-row">
          <input type="number" id="${id}" min="1" max="999" step="0.1"
            inputmode="decimal"
            value="${value !== null && value !== undefined ? _escapeHTML(String(value)) : ''}"
            placeholder="0.0" />
          <span class="weight-unit">${_escapeHTML(unit)}</span>
        </div>
      </div>`;
}

/** Convert a stored weight in pounds to the display unit. Empty input gives ''. */
export function lbsToDisplay(lbs: string | number | null | undefined, unit: string): number | string {
  if (lbs === null || lbs === undefined || lbs === '') return '';
  return unit === 'kg' ? Math.round((Number(lbs) / LBS_PER_KG) * 10) / 10 : lbs;
}

/**
 * Read a weight input and give the value in pounds for storage.
 * Returns null and marks the input when the value is not from 1 to 999.
 */
export function readWeightLbs(input: HTMLInputElement, unit: string): number | null {
  const value = parseFloat(input.value);
  if (isNaN(value) || value < 1 || value > 999) {
    input.style.outline = '2px solid var(--error-color, #ef5350)';
    input.focus();
    return null;
  }
  return unit === 'kg' ? Math.round(value * LBS_PER_KG * 10) / 10 : value;
}

/** Read a text input and trim it. */
export function readTrimmed(root: ParentNode, selector: string): string {
  return root.querySelector<HTMLInputElement>(selector)!.value.trim();
}
