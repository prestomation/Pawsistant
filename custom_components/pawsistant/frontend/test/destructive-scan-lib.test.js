import { describe, expect, it } from 'vitest';
import { blank, scan } from './destructive-scan-lib.js';

const file = (source, name = 'timeline-x.ts') => [{ name, source }];

describe('the destructive-action scanner', () => {
  it('flags a delete that runs at once', () => {
    const { violations } = scan(
      file(`
        async function deleteThing(c) { await api.deleteTask(p, 1); }
        function wire(c) { btn.addEventListener('click', () => void deleteThing(c)); }
      `),
    );
    expect(violations.map((v) => v.key)).toEqual(['timeline-x.ts::wire::deleteThing']);
  });

  it('accepts a delete inside confirmDestructive, and one inside mountConfirm', () => {
    const { violations } = scan(
      file(`
        async function deleteThing(c) { await api.deleteTask(p, 1); }
        function wire(c) {
          btn.addEventListener('click', () =>
            confirmDestructive(p, { title: 'x', onConfirm: () => void deleteThing(c) }));
          mountConfirm(c, { onCancel: close, onConfirm: () => { deleteThing(c); } });
        }
      `),
    );
    expect(violations).toEqual([]);
  });

  it('flags the service call of a handler with no function around it', () => {
    const { violations } = scan([
      { name: 'services.ts', source: 'export function deleteSkip(h, a, b) {}' },
      ...file(`function wire(c) { b.addEventListener('click', () => deleteSkip(h, 1, 2)); }`),
    ]);
    expect(violations).toHaveLength(1);
    expect(violations[0].callee).toBe('deleteSkip');
  });

  it('does not take a call before the confirmation for one inside it', () => {
    const { violations } = scan(
      file(`
        function deleteThing() {}
        function wire(c) {
          deleteThing(c);
          confirmDestructive(p, { title: 't', onConfirm: () => {} });
        }
      `),
    );
    expect(violations).toHaveLength(1);
  });

  it('lets a destructive function call another one: the outer call is checked', () => {
    const { violations } = scan(
      file(`
        function deleteInner() {}
        function deleteOuter() { deleteInner(); }
        function wire(c) { deleteOuter(); }
      `),
    );
    expect(violations.map((v) => v.callee)).toEqual(['deleteOuter']);
  });

  it('honours an allowlist entry, and reports one that nothing needs', () => {
    const src = file(`
      function removeDraft() {}
      function wire() { removeDraft(); }
    `);
    const key = 'timeline-x.ts::wire::removeDraft';
    expect(scan(src, { [key]: 'why' }).violations).toEqual([]);
    expect(scan(src, { [key]: 'why', 'timeline-x.ts::gone::removeDraft': 'x' }).stale).toEqual([
      'timeline-x.ts::gone::removeDraft',
    ]);
  });

  it('ignores the platform: a Set or a node with the same verb', () => {
    const { violations } = scan(
      file(`
        function removeThing() {}
        function wire(set, el) { set.delete(1); el.remove(); items.removeThing(); }
      `),
    );
    expect(violations).toEqual([]);
  });

  it('ignores a name in a comment or a string', () => {
    const { violations } = scan(
      file(`
        function deleteThing() {}
        // deleteThing() runs here
        const s = 'deleteThing()';
        /* deleteThing(1) */
      `),
    );
    expect(violations).toEqual([]);
  });

  it('flags a call on this or card, and not the asking function', () => {
    const { violations } = scan(
      file(`
        class A {
          _deleteEvent() {}
          _askDeleteEvent() { confirmDestructive({}, () => this._deleteEvent()); }
          wire(card) { card._deleteEvent(); card._askDeleteEvent(); }
        }
      `),
    );
    expect(violations.map((v) => v.callee)).toEqual(['_deleteEvent']);
  });

  it('scans the code in a template slot, and ignores the text around it', () => {
    const { violations } = scan(
      file(`
        function deleteThing() {}
        function wire() { const a = \`deleteThing() text \${deleteThing()} more\`; }
      `),
    );
    expect(violations.map((v) => v.callee)).toEqual(['deleteThing']);
  });

  it('keeps offsets when it blanks text', () => {
    const src = "const a = 'x(';\n// c )\nfoo();";
    expect(blank(src)).toHaveLength(src.length);
    expect(blank(src).split('\n')).toHaveLength(3);
  });

  it('flags a bare discard on pending, _pending and an optional chain', () => {
    const { violations } = scan(
      file(`
        class P { discard(id) {} }
        function a(card) { card._pending.discard(1); }
        function b(opts) { opts.pending?.discard(1); }
        function c(pending) { pending.discard(1); }
        function d(opts) { confirmDestructive({}, () => opts.pending?.discard(1)); }
        function e(set) { set.discard(1); }
      `),
    );
    expect(violations.map((v) => v.where)).toEqual(['a', 'b', 'c']);
  });
});
