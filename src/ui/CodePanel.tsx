import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { python } from '@codemirror/lang-python';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { Compartment, EditorState, RangeSet, StateEffect, StateField, type Range } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  GutterMarker,
  WidgetType,
  gutter,
  gutterLineClass,
  keymap,
  layer,
  lineNumbers,
  type DecorationSet,
  type LayerMarker,
} from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { useEffect, useRef } from 'react';
import type { CodeScene } from '../core/scene.ts';

interface Highlight { scene: CodeScene | null; errorLine: number | null; waitLines: number[] }

/** Colors a line's number in every gutter: amber for the line about to run, blue where a call waits. */
class LineClass extends GutterMarker {
  readonly elementClass: string;
  constructor(cls: string) {
    super();
    this.elementClass = cls;
  }
  eq(other: LineClass) {
    return other.elementClass === this.elementClass;
  }
}
const curMark = new LineClass('cm-gutter-cur');
const waitMark = new LineClass('cm-gutter-wait');

function buildGutterClasses(state: EditorState, hl: Highlight): RangeSet<GutterMarker> {
  const doc = state.doc;
  const marks = new Map<number, GutterMarker>();
  for (const l of hl.waitLines) if (l >= 1 && l <= doc.lines) marks.set(l, waitMark);
  const cur = hl.scene?.current?.line;
  if (cur && cur >= 1 && cur <= doc.lines) marks.set(cur, curMark);
  return RangeSet.of([...marks].sort((a, b) => a[0] - b[0]).map(([l, m]) => m.range(doc.line(l).from)));
}

const setHighlight = StateEffect.define<Highlight>();

class ValueWidget extends WidgetType {
  readonly text: string;
  readonly cls: string;
  constructor(text: string, cls: string) {
    super();
    this.text = text;
    this.cls = cls;
  }
  eq(other: ValueWidget) {
    return other.text === this.text && other.cls === this.cls;
  }
  toDOM() {
    const el = document.createElement('span');
    el.className = this.cls;
    el.textContent = this.text;
    return el;
  }
}

function buildDecorations(state: EditorState, hl: Highlight): DecorationSet {
  const doc = state.doc;
  const out: Range<Decoration>[] = [];
  const hasLine = (n: number | null | undefined): n is number => !!n && n >= 1 && n <= doc.lines;
  const pos = (line: number, col: number) => {
    const l = doc.line(Math.min(Math.max(line, 1), doc.lines));
    return Math.min(l.from + col, l.to);
  };
  const s = hl.scene;
  if (s?.current && hasLine(s.current.line)) {
    const line = doc.line(s.current.line);
    out.push(Decoration.line({ class: `cm-step-cur cm-step-${s.current.kind}` }).range(line.from));
    if (s.returnText !== null) {
      out.push(Decoration.widget({ widget: new ValueWidget(`⟵ returns ${s.returnText}`, 'cm-step-retval'), side: 1 }).range(line.to));
    }
  }
  if (s && hasLine(s.prev) && s.prev !== s.current?.line) {
    out.push(Decoration.line({ class: 'cm-step-prev' }).range(doc.line(s.prev).from));
  }
  if (s?.callSite) {
    const from = pos(s.callSite.line, s.callSite.col);
    const to = pos(s.callSite.endLine, s.callSite.endCol);
    if (from < to) out.push(Decoration.mark({ class: 'cm-step-callsite' }).range(from, to));
  }
  if (s?.resultSite) {
    const from = pos(s.resultSite.span.line, s.resultSite.span.col);
    const to = pos(s.resultSite.span.endLine, s.resultSite.span.endCol);
    if (from < to) {
      out.push(Decoration.mark({ class: 'cm-step-resultsite' }).range(from, to));
      out.push(Decoration.widget({ widget: new ValueWidget(`→ ${s.resultSite.text}`, 'cm-step-result'), side: 1 }).range(to));
    }
  }
  if (hasLine(hl.errorLine)) out.push(Decoration.line({ class: 'cm-step-errline' }).range(doc.line(hl.errorLine).from));
  return Decoration.set(out, true);
}

/**
 * Wrapped lines continue under their own text (one indent level deeper), not at the left edge.
 * Read-only, the leading spaces are drawn as padding instead of text: otherwise the browser may
 * break a long line right after its indentation and leave an empty first row.
 */
function hangDecorations(state: EditorState, readOnly: boolean): DecorationSet {
  const out: Range<Decoration>[] = [];
  for (let i = 1; i <= state.doc.lines; i++) {
    const line = state.doc.line(i);
    const indent = /^\s*/.exec(line.text)?.[0].length ?? 0;
    if (readOnly && indent > 0 && indent < line.length) {
      out.push(Decoration.line({ attributes: { style: `padding-left: calc(${indent + 4}ch + 6px); text-indent: -4ch` } }).range(line.from));
      out.push(Decoration.mark({ class: 'cm-indent-hidden' }).range(line.from, line.from + indent)); // not .replace: its widget buffers are break points too
    } else {
      const n = indent + 4;
      out.push(Decoration.line({ attributes: { style: `padding-left: calc(${n}ch + 6px); text-indent: -${n}ch` } }).range(line.from));
    }
  }
  return Decoration.set(out, true);
}
const hangingIndent = (readOnly: boolean) =>
  StateField.define<DecorationSet>({
    create: (state) => hangDecorations(state, readOnly),
    update: (deco, tr) => (tr.docChanged ? hangDecorations(tr.state, readOnly) : deco),
    provide: (f) => EditorView.decorations.from(f),
  });

const highlightField = StateField.define<{ hl: Highlight | null; deco: DecorationSet; gutter: RangeSet<GutterMarker> }>({
  create: () => ({ hl: null, deco: Decoration.none, gutter: RangeSet.empty }),
  update(value, tr) {
    for (const e of tr.effects) if (e.is(setHighlight)) return { hl: e.value, deco: buildDecorations(tr.state, e.value), gutter: buildGutterClasses(tr.state, e.value) };
    if (tr.docChanged) return { hl: null, deco: Decoration.none, gutter: RangeSet.empty }; // edited code: old highlights are meaningless
    return value;
  },
  provide: (f) => [EditorView.decorations.from(f, (v) => v.deco), gutterLineClass.from(f, (v) => v.gutter)],
});

class ArrowMarker extends GutterMarker {
  readonly kind: string;
  constructor(kind: string) {
    super();
    this.kind = kind;
  }
  eq(other: ArrowMarker) {
    return other.kind === this.kind;
  }
  toDOM() {
    const el = document.createElement('span');
    el.className = `cm-step-arrow cm-step-arrow-${this.kind}`;
    return el;
  }
}

const setBreakpoints = StateEffect.define<Set<number>>();
const breakpointField = StateField.define<Set<number>>({
  create: () => new Set(),
  update(value, tr) {
    for (const e of tr.effects) if (e.is(setBreakpoints)) return e.value;
    return value;
  },
});

class DotMarker extends GutterMarker {
  toDOM() {
    const el = document.createElement('span');
    el.className = 'cm-bp-dot';
    el.title = 'Breakpoint: ▶▶ stops here';
    return el;
  }
}
const dot = new DotMarker();

/** An empty column the step bar's dot sits in. */
const stepGutter = gutter({
  class: 'cm-step-gutter',
  initialSpacer: () => new ArrowMarker('next'),
});

/**
 * The bar behind the line about to run. It is one element that is moved (not redrawn), so a CSS
 * transition makes it glide from line to line in step with the canvas.
 */
class StepBar implements LayerMarker {
  readonly top: number;
  readonly height: number;
  readonly left: number;
  readonly width: number;
  readonly kind: string;
  readonly dotX: number;
  constructor(top: number, height: number, left: number, width: number, kind: string, dotX: number) {
    this.top = top;
    this.height = height;
    this.left = left;
    this.width = width;
    this.kind = kind;
    this.dotX = dotX;
  }
  eq(o: StepBar) {
    return o.top === this.top && o.height === this.height && o.left === this.left && o.width === this.width && o.kind === this.kind && o.dotX === this.dotX;
  }
  draw() {
    const el = document.createElement('div');
    el.appendChild(document.createElement('span')).className = 'cm-stepbar-dot';
    this.apply(el);
    return el;
  }
  update(el: HTMLElement) {
    this.apply(el);
    return true;
  }
  private apply(el: HTMLElement) {
    el.className = `cm-stepbar cm-stepbar-${this.kind}`;
    el.style.left = `${this.left}px`;
    el.style.width = `${this.width}px`;
    el.style.height = `${this.height}px`;
    el.style.transform = `translateY(${this.top}px)`;
    el.style.setProperty('--dot-x', `${this.dotX}px`);
  }
}

const stepLayer = layer({
  above: false,
  class: 'cm-steplayer',
  update: (u) => u.docChanged || u.geometryChanged || u.viewportChanged || u.transactions.some((tr) => tr.effects.some((e) => e.is(setHighlight))),
  markers(view) {
    const cur = view.state.field(highlightField).hl?.scene?.current;
    if (!cur || cur.line > view.state.doc.lines) return [];
    const block = view.lineBlockAt(view.state.doc.line(cur.line).from);
    const scroller = view.scrollDOM.getBoundingClientRect();
    const top = view.documentTop + block.top - (scroller.top - view.scrollDOM.scrollTop);
    const g = view.dom.querySelector('.cm-step-gutter')?.getBoundingClientRect();
    const left = g ? g.left - scroller.left : 0;
    return [new StepBar(top, block.height, left, view.scrollDOM.clientWidth - left - 6, cur.kind, g ? g.width / 2 : 7)];
  },
});

function breakpointGutter(toggle: (line: number) => void) {
  return gutter({
    class: 'cm-bp-gutter',
    lineMarker(view, block) {
      return view.state.field(breakpointField).has(view.state.doc.lineAt(block.from).number) ? dot : null;
    },
    lineMarkerChange: (u) => u.transactions.some((tr) => tr.effects.some((e) => e.is(setBreakpoints))),
    initialSpacer: () => dot,
    domEventHandlers: {
      mousedown(view, block) {
        toggle(view.state.doc.lineAt(block.from).number);
        return true;
      },
    },
  });
}

const highlightStyle = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword], color: 'var(--syn-keyword)' },
  { tag: [t.function(t.definition(t.variableName)), t.function(t.variableName)], color: 'var(--syn-func)' },
  { tag: [t.definition(t.className), t.className], color: 'var(--syn-class)' },
  { tag: [t.string, t.special(t.string)], color: 'var(--syn-string)' },
  { tag: [t.number, t.bool, t.null], color: 'var(--syn-number)' },
  { tag: t.comment, color: 'var(--syn-comment)', fontStyle: 'italic' },
  { tag: t.self, color: 'var(--syn-self)' },
  { tag: t.propertyName, color: 'var(--syn-prop)' },
  { tag: [t.operator, t.punctuation, t.bracket], color: 'var(--syn-punct)' },
]);

const theme = EditorView.theme({
  '&': { height: '100%', fontSize: '15px', backgroundColor: 'transparent', color: 'var(--text)' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '26px' },
  '.cm-content': { caretColor: 'var(--accent)', padding: '14px 0' },
  '&.cm-focused': { outline: 'none' },
  '.cm-gutters': { backgroundColor: 'transparent', border: 'none', color: 'var(--subtle)' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 4px', minWidth: '30px' },
  '.cm-step-gutter .cm-gutterElement': { width: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  '.cm-bp-gutter .cm-gutterElement': { width: '18px', paddingLeft: '6px', display: 'flex', alignItems: 'center', cursor: 'pointer' },
  '.cm-lineNumbers .cm-gutterElement:hover': { color: 'var(--error)', cursor: 'pointer' },
  '.cm-line': { padding: '0 16px 0 6px' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { backgroundColor: 'var(--selection) !important' },
});

interface Props {
  code: string;
  editable: boolean;
  onChange: (code: string) => void;
  scene: CodeScene | null;
  errorLine: number | null;
  breakpoints: Set<number>;
  onToggleBreakpoint: (line: number) => void;
  /** Lines where calls are waiting for the call they made (blue line numbers). */
  waitLines?: number[];
}

export function CodePanel({ code, editable, onChange, scene, errorLine, breakpoints, onToggleBreakpoint, waitLines = [] }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const editableConf = useRef(new Compartment());
  const hangConf = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const toggleRef = useRef(onToggleBreakpoint);
  toggleRef.current = onToggleBreakpoint;

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: code,
        extensions: [
          breakpointField,
          breakpointGutter((line) => toggleRef.current(line)),
          lineNumbers({ domEventHandlers: { mousedown: (v, block) => (toggleRef.current(v.state.doc.lineAt(block.from).number), true) } }),
          stepGutter,
          stepLayer,
          history(),
          keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
          indentUnit.of('    '),
          python(),
          syntaxHighlighting(highlightStyle),
          EditorView.lineWrapping,
          hangConf.current.of(hangingIndent(true)),
          theme,
          highlightField,
          editableConf.current.of([EditorView.editable.of(false), EditorState.readOnly.of(true)]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) onChangeRef.current(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = view.current!;
    if (v.state.doc.toString() !== code) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: code } });
  }, [code]);

  useEffect(() => {
    view.current!.dispatch({
      effects: [editableConf.current.reconfigure([EditorView.editable.of(editable), EditorState.readOnly.of(!editable)]), hangConf.current.reconfigure(hangingIndent(!editable))],
    });
    if (editable) view.current!.focus();
  }, [editable]);

  useEffect(() => {
    view.current!.dispatch({ effects: setBreakpoints.of(breakpoints) });
  }, [breakpoints]);

  useEffect(() => {
    const v = view.current!;
    const effects: StateEffect<unknown>[] = [setHighlight.of({ scene: editable ? null : scene, errorLine: editable ? null : errorLine, waitLines: editable ? [] : waitLines })];
    const line = scene?.current?.line ?? errorLine;
    if (!editable && line && line <= v.state.doc.lines) {
      // Aim at the first character after the indentation: read-only, the indentation is hidden
      // (hangDecorations), so the line's start has no coordinates and scrolling to it does nothing.
      const l = v.state.doc.line(line);
      const at = l.from + (/^\s*/.exec(l.text)?.[0].length ?? 0);
      effects.push(EditorView.scrollIntoView(Math.min(at, l.to), { y: 'nearest', yMargin: 40 }));
    }
    v.dispatch({ effects });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, errorLine, editable, waitLines.join(',')]);

  return <div className={`code-host ${editable ? 'is-editing' : ''}`} ref={host} />;
}
