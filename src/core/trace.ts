// Types for the JSON produced by python/tracer.py. Keep in sync with Encoder / Tracer there.

export interface RefValue { ref: number }
export interface FloatValue { float: string } // repr(): '3.5', 'inf', '-inf', 'nan'
export interface BigIntValue { int: string }
export interface FnValue { fn: string }
export interface ClsValue { cls: string }
export interface ModValue { mod: string }

export type Value =
  | null
  | boolean
  | number
  | string
  | RefValue
  | FloatValue
  | BigIntValue
  | FnValue
  | ClsValue
  | ModValue;

export type HeapObject =
  | { kind: 'list' | 'tuple' | 'set'; type: string; items: Value[]; len: number }
  | { kind: 'dict'; type: string; entries: [Value, Value][]; len: number }
  | { kind: 'obj'; type: string; fields: [string, Value][] }
  | { kind: 'opaque'; type: string; repr: string };

export type VarKind = 'param' | 'local' | 'free';
export type Var = [name: string, value: Value, kind: VarKind];

/** 1-based lines, 0-based character columns (end exclusive). */
export interface Span { line: number; col: number; endLine: number; endCol: number }

/** Where an argument came from in the caller, e.g. `node.left` -> parent = id of `node`, field = 'left'. */
export interface ArgSource { expr: string; parent?: number; field?: string }

export interface Frame {
  id: number; // 0 = the main (driver) frame, otherwise unique per call
  name: string;
  line: number | null;
  vars: Var[];
  callSite?: Span; // the call expression in the caller that created this frame
  argSources?: Record<string, ArgSource>;
}

export type StepEvent = 'start' | 'call' | 'line' | 'return' | 'resume' | 'exception' | 'unwind' | 'end';

export interface Step {
  event: StepEvent;
  line: number | null; // current line of the top frame
  frames: Frame[]; // bottom -> top; frames[0] is main
  heap: Record<string, HeapObject>;
  out: number; // length of stdout so far
  retval?: Value; // 'return' and 'resume'
  returned?: number; // 'resume': id of the frame that just returned
  exc?: string; // 'exception'
}

export interface TraceError {
  kind: 'syntax' | 'runtime' | 'input' | 'internal' | 'output';
  message: string;
  line?: number | null;
}

/** A small index/key expression from the solution's source, evaluated per step in values.ts. */
export type Expr =
  | { n: string } // name or dotted path
  | { c: number | string } // constant
  | { op: '+' | '-' | '*' | '//' | '%'; a: Expr; b: Expr }
  | { op: 'neg'; a: Expr }
  | { call: 'len' | 'ord'; a: Expr }
  | { sub: Expr; i: Expr }
  | { tup: Expr[] };

/** One container access in the source: `dp[i - 1]` (r), `dp[i] = ..` (w), `x in seen` (in), `seen.remove(x)` (del). */
export interface Access {
  line: number;
  target: string;
  mode: 'r' | 'w' | 'rw' | 'in' | 'del';
  keys?: Expr[];
  slice?: [Expr | null, Expr | null];
}

/** How the solution uses each name, from python/tracer.py analyze_source(). Drives view choice. */
export interface StaticInfo {
  access: Access[];
  iters: { line: number; target: string; index: string; dim: number }[];
  loops: { line: number; var: string; over: Expr }[];
  /** Every for loop; `over` names the container for `for x in nums`; `end` = last line of the body. */
  each?: { line: number; end: number; over: string | null; vars: string[] }[];
  methods: Record<string, string[]>;
  heaps: string[];
  bits: string[];
  recursive: string[];
  defs: Record<string, string[]>;
}

export interface Trace {
  ok: boolean;
  steps: Step[];
  output: string | null; // JSON text, LeetCode style
  error: TraceError | null;
  truncated: boolean;
  stdout: string;
  static?: StaticInfo | null;
}

export interface TraceRequest {
  code: string;
  driver: string;
  inputs: { name: string; kind: string; tree?: string; cycle?: string; text: string }[];
  output: string;
  maxSteps?: number;
  prelude?: string;
  /** Run the code itself traced, top to bottom, instead of `driver` (the playground's scripts). */
  script?: boolean;
}

/** Result of a count-only run (complexity charts). */
export interface Measure {
  ok: boolean;
  lines: number;
  calls: number;
  maxDepth: number;
  peakItems: number;
  error: string | null;
}
