/**
 * Pawsistant Card — Standalone form dialogs
 *
 * Promise-based form dialogs that work with any container element.
 * NOT tied to PawsistantCard instance — used by PawsistantButtonCard.
 */

import type { HomeAssistant, EventMeta, BackdateFormResult, WeightFormResult, EditFormResult } from './types';
import { logEvent, logEventWithId, updateEvent } from './services';
import { addStockLine, stockOf } from './supply';
import { mountTimeChooser } from './time-chooser';
import { noteFieldHTML, weightFieldHTML, lbsToDisplay, readWeightLbs, readTrimmed } from './form-fields';
import { _escapeHTML, toDisplayWeight } from './utils';
import { T } from './i18n';

/* ── Form CSS (injected once per shadow root) ───────────────────────── */

const FORM_STYLES = `
  .inline-form {
    margin: 8px 16px 0;
    padding: 14px;
    background: var(--secondary-background-color, #f5f5f5);
    border-radius: 10px;
    border: 1px solid var(--divider-color, #e0e0e0);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .form-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .form-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .form-label {
    font-size: 12px;
    color: var(--secondary-text-color);
    font-weight: 500;
  }
  .form-label-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .slider-value {
    font-size: 13px;
    font-weight: 700;
    color: var(--primary-color, #2196f3);
  }
  input[type="range"] {
    width: 100%;
    height: 36px;
    accent-color: var(--primary-color, #2196f3);
    cursor: pointer;
  }
  input[type="text"], input[type="number"], input[type="datetime-local"] {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
    border: 1px solid var(--divider-color, #e0e0e0);
    border-radius: 8px;
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color);
    font-size: 15px;
    font-family: inherit;
    min-height: 44px;
  }
  input[type="text"]:focus, input[type="number"]:focus, input[type="datetime-local"]:focus {
    outline: 2px solid var(--primary-color, #2196f3);
    border-color: transparent;
  }
  .time-mode-toggle {
    align-self: flex-start;
    margin-top: 6px;
    padding: 2px 0;
    border: none;
    background: none;
    color: var(--primary-color, #2196f3);
    font-size: 12px;
    font-family: inherit;
    font-weight: 600;
    cursor: pointer;
    text-decoration: underline;
  }
  .form-actions {
    display: flex;
    gap: 8px;
  }
  .btn-submit {
    flex: 1;
    padding: 12px;
    border: none;
    border-radius: 8px;
    background: var(--primary-color, #2196f3);
    color: var(--text-primary-color, #fff);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    min-height: 44px;
    transition: opacity 0.15s;
  }
  .btn-submit:active { opacity: 0.8; }
  .btn-cancel {
    padding: 12px 18px;
    border: 1px solid var(--divider-color, #e0e0e0);
    border-radius: 8px;
    background: transparent;
    color: var(--secondary-text-color);
    font-size: 14px;
    cursor: pointer;
    min-height: 44px;
    transition: background 0.15s;
  }
  .btn-cancel:active { background: var(--divider-color, #e0e0e0); }
  .form-error {
    color: var(--error-color, #EF5350);
    font-size: 12px;
    padding: 6px 10px;
    border-radius: 6px;
    background: color-mix(in srgb, var(--error-color, #EF5350) 10%, transparent);
    display: none;
  }
  .form-error.visible { display: block; }
  .weight-input-row {
    display: flex;
    align-items: center;
    gap: 0;
  }
  .weight-input-row input {
    flex: 1;
  }
  .weight-unit {
    font-size: 13px;
    color: var(--secondary-text-color);
    align-self: center;
    margin-left: 6px;
    flex-shrink: 0;
  }
`;

/** Inject form CSS into a root (ShadowRoot or document.head), deduplicated. */
export function _ensureFormStyles(root: ShadowRoot | HTMLElement): void {
  if (root.querySelector('[data-pawsistant-forms]')) return;
  const style = document.createElement('style');
  style.setAttribute('data-pawsistant-forms', '');
  style.textContent = FORM_STYLES;
  if (root instanceof ShadowRoot) {
    root.appendChild(style);
  } else {
    root.appendChild(style);
  }
}

/* ── Backdate form ─────────────────────────────────────────────────── */

interface BackdateFormOptions {
  container: HTMLElement;
  meta: EventMeta;
  hass: HomeAssistant;
  dog: string;
  eventType: string;
}

export function openBackdateForm(opts: BackdateFormOptions): Promise<BackdateFormResult | null> {
  const { container, meta, hass, dog, eventType } = opts;
  const root = container.shadowRoot || container;

  _ensureFormStyles(root as ShadowRoot);

  const formWrap = document.createElement('div');
  formWrap.className = 'inline-form';
  formWrap.innerHTML = `
    <div class="form-title">${meta.emoji} ${T('form.log_title', { label: _escapeHTML(meta.label) })}</div>
    <div id="pbc-time-chooser-slot"></div>${noteFieldHTML('pbc-backdate-note')}
    <div class="form-error" id="pbc-form-error" role="alert"></div>
    <div class="form-actions">
      <button class="btn-cancel" id="pbc-form-cancel">${T('form.cancel')}</button>
      <button class="btn-submit" id="pbc-form-submit">${T('form.log_event')}</button>
    </div>
  `;
  root.appendChild(formWrap);
  addStockLine(formWrap, stockOf(hass, meta.supply), meta.supply?.amount);

  const chooser = mountTimeChooser(formWrap.querySelector<HTMLElement>('#pbc-time-chooser-slot')!, {
    idPrefix: 'pbc-bd',
  });

  const cleanup = (): void => {
    formWrap.remove();
  };

  return new Promise<BackdateFormResult | null>((resolve) => {
    formWrap.querySelector('#pbc-form-cancel')!.addEventListener('click', () => {
      cleanup();
      resolve(null);
    });

    formWrap.querySelector('#pbc-form-submit')!.addEventListener('click', () => {
      const note = readTrimmed(formWrap, '#pbc-backdate-note');
      const timestamp = chooser.getTimestamp();

      const extra: Record<string, unknown> = { timestamp };
      if (note) extra['note'] = note;

      logEventWithId(hass, dog, eventType, extra)
        .then((eventId) => {
          resolve({ timestamp, note: note || undefined, cleanup, eventId });
        })
        .catch((err) => {
          const errEl = formWrap.querySelector<HTMLElement>('#pbc-form-error');
          if (errEl) {
            errEl.textContent = T('form.error.log_event');
            errEl.classList.add('visible');
          }
          console.error('[pawsistant-button-card] backdate failed:', err);
        });
    });

    // Focus first input after brief delay
    setTimeout(() => {
      const first = formWrap.querySelector<HTMLElement>('input');
      if (first) first.focus();
    }, 100);
  });
}

/* ── Weight form ───────────────────────────────────────────────────── */

interface WeightFormOptions {
  container: HTMLElement;
  meta: EventMeta;
  hass: HomeAssistant;
  dog: string;
  currentWeight?: number | null;
  displayUnit?: string;
}

export function openWeightForm(opts: WeightFormOptions): Promise<WeightFormResult | null> {
  const { container, meta, hass, dog } = opts;
  const displayUnit = opts.displayUnit || 'lbs';
  const currentWeight = opts.currentWeight ?? null;
  const root = container.shadowRoot || container;

  _ensureFormStyles(root as ShadowRoot);

  const formWrap = document.createElement('div');
  formWrap.className = 'inline-form';
  formWrap.innerHTML = `
    <div class="form-title">\u2696\uFE0F ${T('form.log_weight_title')}</div>
    ${weightFieldHTML('pbc-weight-input', displayUnit, currentWeight)}${noteFieldHTML('pbc-weight-note')}
    <div class="form-error" id="pbc-form-error" role="alert"></div>
    <div class="form-actions">
      <button class="btn-cancel" id="pbc-form-cancel">${T('form.cancel')}</button>
      <button class="btn-submit" id="pbc-form-submit">${T('form.log_weight_title')}</button>
    </div>
  `;
  root.appendChild(formWrap);

  const cleanup = (): void => {
    formWrap.remove();
  };

  return new Promise<WeightFormResult | null>((resolve) => {
    formWrap.querySelector('#pbc-form-cancel')!.addEventListener('click', () => {
      cleanup();
      resolve(null);
    });

    formWrap.querySelector('#pbc-form-submit')!.addEventListener('click', () => {
      // The store keeps pounds, so the value comes back converted from kg
      const valueLbs = readWeightLbs(formWrap.querySelector<HTMLInputElement>('#pbc-weight-input')!, displayUnit);
      if (valueLbs === null) return;
      const note = readTrimmed(formWrap, '#pbc-weight-note');
      const extra: Record<string, unknown> = { value: valueLbs };
      if (note) extra['note'] = note;

      logEvent(hass, dog, 'weight', extra)
        .then(() => {
          resolve({ value: valueLbs, cleanup });
        })
        .catch((err) => {
          const errEl = formWrap.querySelector<HTMLElement>('#pbc-form-error');
          if (errEl) {
            errEl.textContent = T('form.error.log_weight');
            errEl.classList.add('visible');
          }
          console.error('[pawsistant-button-card] weight failed:', err);
        });
    });

    setTimeout(() => {
      const first = formWrap.querySelector<HTMLElement>('input');
      if (first) first.focus();
    }, 100);
  });
}

/* ── Edit form ─────────────────────────────────────────────────────── */

interface EditFormOptions {
  container: HTMLElement;
  hass: HomeAssistant;
  meta: EventMeta;
  eventType: string;
  eventId: string;
  timestamp?: string;
  note?: string;
  value?: string;
  displayUnit?: string;
}

export function openEditForm(opts: EditFormOptions): Promise<EditFormResult | null> {
  const { container, hass, meta, eventType, eventId } = opts;
  const displayUnit = opts.displayUnit || 'lbs';
  const isWeight = eventType === 'weight';
  const root = container.shadowRoot || container;

  _ensureFormStyles(root as ShadowRoot);

  const formWrap = document.createElement('div');
  formWrap.className = 'inline-form';

  if (isWeight) {
    formWrap.innerHTML = `
      <div class="form-title">⚖️ ${T('form.edit_weight_title')}</div>
      ${weightFieldHTML('pbc-edit-weight-input', displayUnit, lbsToDisplay(opts.value, displayUnit))}${noteFieldHTML('pbc-edit-note', opts.note)}
      <div class="form-error" id="pbc-edit-form-error" role="alert"></div>
      <div class="form-actions">
        <button class="btn-cancel" id="pbc-edit-form-cancel">${T('form.cancel')}</button>
        <button class="btn-submit" id="pbc-edit-form-submit">${T('form.update_weight')}</button>
      </div>
    `;
  } else {
    formWrap.innerHTML = `
      <div class="form-title">${meta.emoji} ${T('form.edit_title', { label: _escapeHTML(meta.label) })}</div>
      <div id="pbc-edit-time-chooser-slot"></div>
${noteFieldHTML('pbc-edit-note', opts.note)}
      <div class="form-error" id="pbc-edit-form-error" role="alert"></div>
      <div class="form-actions">
        <button class="btn-cancel" id="pbc-edit-form-cancel">${T('form.cancel')}</button>
        <button class="btn-submit" id="pbc-edit-form-submit">${T('form.update_event')}</button>
      </div>
    `;
  }
  root.appendChild(formWrap);

  const cleanup = (): void => {
    formWrap.remove();
  };

  const showError = (): void => {
    const errEl = formWrap.querySelector<HTMLElement>('#pbc-edit-form-error');
    if (errEl) {
      errEl.textContent = T('form.error.update_event');
      errEl.classList.add('visible');
    }
  };

  const chooser = isWeight
    ? null
    : mountTimeChooser(formWrap.querySelector<HTMLElement>('#pbc-edit-time-chooser-slot')!, {
        idPrefix: 'pbc-ed',
        initialTimestamp: opts.timestamp,
      });

  return new Promise<EditFormResult | null>((resolve) => {
    formWrap.querySelector('#pbc-edit-form-cancel')!.addEventListener('click', () => {
      cleanup();
      resolve(null);
    });

    formWrap.querySelector('#pbc-edit-form-submit')!.addEventListener('click', () => {
      if (isWeight) {
        const valueLbs = readWeightLbs(formWrap.querySelector<HTMLInputElement>('#pbc-edit-weight-input')!, displayUnit);
        if (valueLbs === null) return;
        // note is always sent — empty string clears an existing note
        updateEvent(hass, eventId, { value: valueLbs, note: readTrimmed(formWrap, '#pbc-edit-note') })
          .then(() => resolve({ cleanup }))
          .catch((err) => {
            showError();
            console.error('[pawsistant-button-card] update weight failed:', err);
          });
      } else {
        const note = readTrimmed(formWrap, '#pbc-edit-note');
        const timestamp = chooser!.getTimestamp();
        // note is always sent — empty string clears an existing note
        updateEvent(hass, eventId, { timestamp, note })
          .then(() => resolve({ cleanup }))
          .catch((err) => {
            showError();
            console.error('[pawsistant-button-card] update event failed:', err);
          });
      }
    });

    setTimeout(() => {
      const first = formWrap.querySelector<HTMLElement>('input');
      if (first) first.focus();
    }, 100);
  });
}
