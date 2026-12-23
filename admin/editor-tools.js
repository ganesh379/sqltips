// Custom Editor.js blocks for SQL Tips: a code block with a language picker
// and a callout (note / tip / warning / important). Output is rendered by
// admin/lib/render.mjs.

import { CODE_LANGUAGES, CALLOUTS } from './lib/render.mjs';

const ICON_CODE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
const ICON_CALLOUT = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

export class SqlCode {
  static get toolbox() { return { title: 'Code', icon: ICON_CODE }; }
  static get enableLineBreaks() { return true; }
  static get isReadOnlySupported() { return true; }
  static get sanitize() { return { code: true, language: false, caption: { b: true, i: true, a: { href: true } } }; }

  constructor({ data, readOnly }) {
    this.readOnly = readOnly;
    this.data = { code: data.code || '', language: CODE_LANGUAGES[data.language] ? data.language : 'sql', caption: data.caption || '' };
  }

  render() {
    const wrap = el('div', 'st-tool-code');
    const bar = el('div', 'st-tool-code-bar');
    this.select = el('select', 'st-tool-select', { 'aria-label': 'Code language' });
    for (const [value, label] of Object.entries(CODE_LANGUAGES)) {
      const o = el('option'); o.value = value; o.textContent = label;
      if (value === this.data.language) o.selected = true;
      this.select.append(o);
    }
    bar.append(this.select, Object.assign(el('span', 'st-tool-hint'), { textContent: 'Tab indents · Shift+Tab outdents' }));
    this.code = el('textarea', 'st-tool-code-area', { spellcheck: 'false', rows: '6', placeholder: 'SELECT * FROM employees;' });
    this.code.value = this.data.code;
    const fit = () => { this.code.style.height = 'auto'; this.code.style.height = this.code.scrollHeight + 2 + 'px'; };
    this.code.addEventListener('input', fit);
    requestAnimationFrame(fit);
    this.code.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      e.preventDefault();
      e.stopPropagation();
      const { selectionStart: s, selectionEnd: t, value } = this.code;
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', s - 1) + 1;
        if (value.slice(lineStart, lineStart + 4) === '    ') {
          this.code.value = value.slice(0, lineStart) + value.slice(lineStart + 4);
          this.code.selectionStart = this.code.selectionEnd = Math.max(lineStart, s - 4);
        }
      } else {
        this.code.value = value.slice(0, s) + '    ' + value.slice(t);
        this.code.selectionStart = this.code.selectionEnd = s + 4;
      }
      // a real InputEvent: Editor.js treats any other 'input' event as a mutation list
      this.code.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: '    ' }));
    });
    this.caption = el('input', 'st-tool-caption', { type: 'text', placeholder: 'Caption (optional)' });
    this.caption.value = this.data.caption;
    if (this.readOnly) { this.select.disabled = true; this.code.readOnly = true; this.caption.readOnly = true; }
    wrap.append(bar, this.code, this.caption);
    return wrap;
  }

  save() {
    return { code: this.code.value.replace(/\s+$/, ''), language: this.select.value, caption: this.caption.value.trim() };
  }

  validate(data) { return data.code.trim() !== ''; }

  static get pasteConfig() { return { tags: ['PRE'] }; }
  onPaste(event) {
    this.data.code = event.detail.data.textContent;
    if (this.code) this.code.value = this.data.code;
  }
}

export class Callout {
  static get toolbox() { return { title: 'Callout', icon: ICON_CALLOUT }; }
  static get isReadOnlySupported() { return true; }
  static get enableLineBreaks() { return true; }
  static get sanitize() {
    return { type: false, title: false, text: { b: true, strong: true, i: true, em: true, a: { href: true }, code: { class: true }, mark: { class: true }, br: true } };
  }

  constructor({ data, readOnly, config }) {
    this.readOnly = readOnly;
    this.placeholder = (config && config.placeholder) || 'Write the note…';
    this.data = { type: CALLOUTS[data.type] ? data.type : 'note', title: data.title || '', text: data.text || '' };
  }

  render() {
    const wrap = el('div', `st-tool-callout st-tool-callout--${this.data.type}`);
    const bar = el('div', 'st-tool-callout-bar');
    this.select = el('select', 'st-tool-select', { 'aria-label': 'Callout type' });
    for (const [value, label] of Object.entries(CALLOUTS)) {
      const o = el('option'); o.value = value; o.textContent = label;
      if (value === this.data.type) o.selected = true;
      this.select.append(o);
    }
    this.select.addEventListener('change', () => { wrap.className = `st-tool-callout st-tool-callout--${this.select.value}`; });
    this.title = el('input', 'st-tool-callout-title', { type: 'text', placeholder: 'Title (optional)' });
    this.title.value = this.data.title;
    bar.append(this.select, this.title);
    // contenteditable so the inline toolbar (bold, link, code…) works here too
    this.text = el('div', 'st-tool-callout-text', { contenteditable: this.readOnly ? 'false' : 'true', 'data-placeholder': this.placeholder });
    this.text.innerHTML = this.data.text.replace(/\n/g, '<br>');
    if (this.readOnly) { this.select.disabled = true; this.title.readOnly = true; }
    wrap.append(bar, this.text);
    return wrap;
  }

  save() {
    const html = this.text.innerHTML
      .replace(/<div>(.*?)<\/div>/g, '\n$1').replace(/<br\s*\/?>/g, '\n').replace(/&nbsp;/g, ' ').trim();
    return { type: this.select.value, title: this.title.value.trim(), text: html };
  }

  validate(data) { return data.text.replace(/<[^>]*>/g, '').trim() !== ''; }
}
