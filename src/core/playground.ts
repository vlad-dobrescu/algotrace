// The playground: any pasted code becomes a Problem the visualizer can run. The code is read for
// what to call (a Solution method, a design class, a plain function) and the parameters that call
// needs; a file with top-level statements runs as a script instead.

import type { InputKind, InputSpec, OutputKind, Problem } from './problem.ts';

export interface Param { name: string; type: string }

/** Something the driver can call. */
export type Entry =
  | { kind: 'method'; cls: string; name: string; params: Param[]; returns: string }
  | { kind: 'function'; name: string; params: Param[]; returns: string }
  | { kind: 'design'; cls: string; init: Param[]; methods: { name: string; params: Param[] }[] }
  /** encode/decode, serialize/deserialize: LeetCode checks that one undoes the other. */
  | { kind: 'roundtrip'; cls: string; enc: string; dec: string; params: Param[] };

export interface Detected {
  /** Top-level statements besides definitions: run the file as it is. */
  script: boolean;
  entries: Entry[];
}

export function entryLabel(e: Entry): string {
  if (e.kind === 'method') return `${e.cls}().${e.name}`;
  if (e.kind === 'design') return `${e.cls} (operations)`;
  if (e.kind === 'roundtrip') return `${e.cls}: ${e.dec}(${e.enc}(…))`;
  return e.name;
}

const PAIRS: [string, string][] = [
  ['serialize', 'deserialize'],
  ['encode', 'decode'],
];

/** Split on commas outside brackets. */
function splitTop(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if ('[({'.includes(ch)) depth++;
    if ('])}'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

function parseParams(text: string): Param[] {
  return splitTop(text)
    .filter((p) => !p.startsWith('*') && p !== '/')
    .map((p) => {
      const [head] = p.split('=');
      const [name, type = ''] = head.split(':').map((x) => x.trim());
      return { name, type: type.replace(/['"]/g, '') };
    })
    .filter((p) => p.name && p.name !== 'self' && p.name !== 'cls');
}

const DEF = /^([ \t]*)(?:async\s+)?def\s+(\w+)\s*\(([\s\S]*?)\)\s*(?:->\s*([^:]+?))?\s*:/gm;
const CLASS = /^([ \t]*)class\s+(\w+)/gm;

/** Statements that only define things (functions, classes, imports, CONSTANTS). */
const DEFINITION = /^(def|async\s+def|class|import|from|@|[A-Z_][A-Z0-9_]*\s*(:[^=]+)?=|["']|#|[)\]}])/;

export function detect(code: string): Detected {
  const lines = code.split('\n');
  // Top-level statements other than definitions mean "run me as written".
  let inString = false;
  let script = false;
  for (const raw of lines) {
    const quotes = (raw.match(/"""|'''/g) ?? []).length;
    if (inString) {
      if (quotes % 2 === 1) inString = false;
      continue;
    }
    if (quotes % 2 === 1) inString = true;
    if (!raw.trim() || /^\s/.test(raw)) continue;
    if (!DEFINITION.test(raw)) script = true;
  }

  const classes: { indent: number; name: string; start: number }[] = [];
  for (const m of code.matchAll(CLASS)) classes.push({ indent: m[1].length, name: m[2], start: m.index! });
  const defs = [...code.matchAll(DEF)].map((m) => ({ indent: m[1].length, name: m[2], params: m[3], returns: (m[4] ?? '').trim(), at: m.index! }));
  // The class a def belongs to: the last top-level class above it, if the def sits right in its body.
  const ownerOf = (at: number, indent: number) => {
    const c = [...classes].reverse().find((k) => k.start < at && k.indent === 0);
    if (!c || indent === 0) return null;
    const between = code.slice(c.start, at);
    const top = between.split('\n').slice(1).some((l) => l.trim() && !/^\s/.test(l)); // the class ended
    return top ? null : c.name;
  };
  // Methods sit one level in (the class body's indent); deeper defs are helpers inside a method.
  const bodyIndent = new Map<string, number>();
  const methods = new Map<string, typeof defs>();
  const functions: typeof defs = [];
  for (const d of defs) {
    const owner = ownerOf(d.at, d.indent);
    if (d.indent === 0) functions.push(d);
    if (!owner) continue;
    if (!bodyIndent.has(owner)) bodyIndent.set(owner, d.indent);
    if (d.indent !== bodyIndent.get(owner)) continue;
    methods.set(owner, [...(methods.get(owner) ?? []), d]);
  }

  const entries: Entry[] = [];
  for (const [cls, ms] of methods) {
    const init = ms.find((m) => m.name === '__init__');
    const pub = ms.filter((m) => !m.name.startsWith('_'));
    if (!pub.length) continue; // a data class (TreeNode, a list node): built by the code, not called
    if (init && cls !== 'Solution') {
      entries.push({ kind: 'design', cls, init: parseParams(init.params), methods: pub.map((m) => ({ name: m.name, params: parseParams(m.params) })) });
    } else {
      for (const [enc, dec] of PAIRS) {
        const e = pub.find((m) => m.name === enc);
        if (e && pub.some((m) => m.name === dec)) entries.push({ kind: 'roundtrip', cls, enc, dec, params: parseParams(e.params) });
      }
      for (const m of pub) entries.push({ kind: 'method', cls, name: m.name, params: parseParams(m.params), returns: m.returns });
    }
  }
  // Solution's methods first (that is what LeetCode calls), then design classes, then functions.
  entries.sort((a, b) => Number(b.kind === 'roundtrip') - Number(a.kind === 'roundtrip') || Number(b.kind === 'method' && b.cls === 'Solution') - Number(a.kind === 'method' && a.cls === 'Solution') || Number(b.kind === 'design') - Number(a.kind === 'design'));
  for (const f of [...functions].reverse()) entries.push({ kind: 'function', name: f.name, params: parseParams(f.params), returns: f.returns });
  return { script, entries };
}

/** How a parameter's text is turned into a value, from its type hint (or its name). */
function kindOf(type: string, name: string, code: string): InputKind {
  if (/List\[\s*(Optional\[)?\s*ListNode/.test(type) || /^list\[/.test(type) && type.includes('ListNode')) return 'linkedLists';
  if (type.includes('TreeNode')) return 'tree';
  if (type.includes('ListNode')) return 'linkedList';
  if (/\bNode\b/.test(type)) return /\.random\b/.test(code) ? 'randomList' : 'graph';
  if (!type && /^(root|tree)$/.test(name)) return 'tree';
  if (!type && /^(head|l1|l2|list1|list2)$/.test(name)) return 'linkedList';
  return 'value';
}

const outputOf = (type: string, code: string): OutputKind => {
  const k = kindOf(type, '', code);
  return k === 'tree' || k === 'linkedList' || k === 'linkedLists' || k === 'graph' || k === 'randomList' ? k : 'value';
};

/** A first input for a parameter, so Run works straight away. */
export function sample(kind: InputKind, type: string, name: string): string {
  const t = type.replace(/\s/g, '').replace(/typing\./g, '').toLowerCase();
  switch (kind) {
    case 'tree':
      return '[4,2,7,1,3,6,9]';
    case 'treeNode':
      return name === 'q' ? '3' : '1';
    case 'linkedList':
      return '[1,2,3,4,5]';
    case 'linkedLists':
      return '[[1,4,5],[1,3,4],[2,6]]';
    case 'graph':
      return '[[2,4],[1,3],[2,4],[1,3]]';
    case 'randomList':
      return '[[7,null],[13,0],[11,4],[10,2],[1,0]]';
  }
  if (/list\[list\[str/.test(t)) return '[["1","1","0"],["1","0","0"],["0","0","1"]]';
  if (/list\[list\[/.test(t)) return /interval/.test(name) ? '[[1,3],[2,6],[8,10]]' : '[[1,2,3],[4,5,6],[7,8,9]]';
  if (/list\[str/.test(t)) return '["eat","tea","tan","ate","nat","bat"]';
  if (/list\[/.test(t)) return '[2,7,11,15]';
  if (t === 'str') return name === 't' ? '"abc"' : '"abcabcbb"';
  if (t === 'int') return name === 'target' ? '9' : '3';
  if (t === 'float') return '2.5';
  if (t === 'bool') return 'true';
  // No type hint: go by the usual names.
  if (/^(nums|arr|a|b|heights|prices|piles|stones|coins|temperatures|cost|candidates)\d*$/.test(name)) return '[2,7,11,15]';
  if (/^(grid|board|matrix|mat)$/.test(name)) return '[[1,2,3],[4,5,6],[7,8,9]]';
  if (/^(intervals|edges|points|prerequisites|times)$/.test(name)) return '[[1,3],[2,6],[8,10]]';
  if (/^(words|strs|tokens)$/.test(name)) return '["eat","tea","tan","ate","nat","bat"]';
  if (/^(s|t|word|text|p)\d*$/.test(name)) return '"abcabcbb"';
  return '3';
}

/** Literal Python text for an operation's placeholder arguments. */
const argSample = (p: Param) => {
  const s = sample('value', p.type, p.name);
  return s === 'true' ? 'true' : s;
};

export interface Playground {
  problem: Problem;
  script: boolean;
  /** The first value for each input, used when the box is still empty. */
  defaults: Record<string, string>;
  /** What runs, in words: `Solution().twoSum(nums, target)`. */
  call: string;
}

/** The problem that runs `entry` (or the whole file, for a script). */
export function playgroundProblem(code: string, entry: Entry | null, script: boolean): Playground {
  let inputs: InputSpec[] = [];
  let driver = 'result = None';
  let output: OutputKind = 'value';
  let call = 'Runs the file top to bottom';
  const defaults: Record<string, string> = {};
  let hide: string[] | undefined;

  if (!script && entry) {
    if (entry.kind === 'design') {
      inputs = [
        { name: 'ops', kind: 'value' },
        { name: 'args', kind: 'value' },
      ];
      // Methods that take values run twice first (push, push), so the ones that read have data.
      const order = [...entry.methods.filter((m) => m.params.length).flatMap((m) => [m, m]), ...entry.methods.filter((m) => !m.params.length)];
      const ops = [entry.cls, ...order.map((m) => m.name)];
      const args = [entry.init, ...order.map((m) => m.params)].map((ps) => `[${ps.map(argSample).join(',')}]`);
      defaults.ops = JSON.stringify(ops);
      defaults.args = `[${args.join(',')}]`;
      driver = `obj = ${entry.cls}(*args[0])\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]`;
      call = `${entry.cls}(...) then each operation`;
      hide = ['ops', 'args'];
    } else {
      const trees = entry.params.filter((p) => kindOf(p.type, p.name, code) === 'tree');
      // `p`, `q` beside a `root` are nodes in that tree (Lowest Common Ancestor); `subRoot` is a tree.
      const root = trees.length > 1 ? (trees.find((p) => p.name === 'root') ?? null) : null;
      inputs = entry.params.map((p) => {
        const kind = kindOf(p.type, p.name, code);
        if (root && kind === 'tree' && p !== root && /^(p|q|node|target|x|y|a|b)$/.test(p.name)) return { name: p.name, kind: 'treeNode', tree: root.name };
        return { name: p.name, kind };
      });
      for (const [i, inp] of inputs.entries()) defaults[inp.name] = sample(inp.kind, entry.params[i].type, inp.name);
      const names = entry.params.map((p) => p.name).join(', ');
      if (entry.kind === 'roundtrip') {
        call = `${entry.cls}().${entry.dec}(${entry.cls}().${entry.enc}(${names}))`;
        driver = `codec = ${entry.cls}()\nresult = codec.${entry.dec}(codec.${entry.enc}(${names}))`;
        output = inputs.length === 1 && inputs[0].kind !== 'value' ? (inputs[0].kind as OutputKind) : 'value';
      } else {
        const fn = entry.kind === 'method' ? `${entry.cls}().${entry.name}` : entry.name;
        call = `${fn}(${names})`;
        driver = `result = ${call}`;
        output = outputOf(entry.returns, code);
        // A node handed back from the input tree is reported by its value, as LeetCode does.
        if (output === 'tree' && inputs.some((i) => i.kind === 'treeNode')) output = 'treeNode';
      }
    }
  }

  const problem = {
    kind: 'problem',
    id: 0,
    slug: '',
    difficulty: 'Medium',
    title: 'Playground',
    category: 'Playground',
    key: 'playground',
    code,
    driver,
    inputs,
    output,
    examples: [],
    explain: { summary: '', steps: [], time: '', space: '' },
    view: hide ? { hide } : undefined,
  } as unknown as Problem;
  return { problem, script, defaults, call };
}

/** Starting points for the code box. */
export const TEMPLATES: { name: string; code: string }[] = [
  {
    name: 'Array',
    code: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, n in enumerate(nums):
            if target - n in seen:
                return [seen[target - n], i]
            seen[n] = i
        return []
`,
  },
  {
    name: 'Tree',
    code: `class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))
`,
  },
  {
    name: 'Linked list',
    code: `class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev, cur = None, head
        while cur:
            cur.next, prev, cur = prev, cur, cur.next
        return prev
`,
  },
  {
    name: 'Class design',
    code: `class MinStack:
    def __init__(self):
        self.stack = []
        self.mins = []

    def push(self, val: int) -> None:
        self.stack.append(val)
        self.mins.append(min(val, self.mins[-1] if self.mins else val))

    def pop(self) -> None:
        self.stack.pop()
        self.mins.pop()

    def getMin(self) -> int:
        return self.mins[-1]
`,
  },
  {
    name: 'Script',
    code: `# Plain Python runs top to bottom.
graph = {0: [1, 2], 1: [3], 2: [3], 3: []}
seen = set()
order = []

def dfs(node):
    if node in seen:
        return
    seen.add(node)
    order.append(node)
    for nxt in graph[node]:
        dfs(nxt)

dfs(0)
print(order)
`,
  },
];
