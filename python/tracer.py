"""
Execution tracer for the LeetCode visualizer.

Runs a solution under sys.settrace and records one *step* per event:

  start    inputs are built, nothing has run yet
  call     a solution function was entered (new frame, arguments bound)
  line     a line is ABOUT to run (the state shown is the state before it)
  return   a function is about to return `retval` (its frame is still on the stack)
  resume   synthetic: the frame was popped, control is back in the caller
  exception / unwind   an exception was raised / is unwinding a frame
  end      the driver finished; `result` is in the main frame

Every step carries the whole visible state: the stack of traced frames with
their variables, and a heap snapshot of every object reachable from them.
Objects get stable ids, so the front end can animate the same node across steps.

Only frames whose code was compiled from SOLUTION_FILE are traced. The prelude
(TreeNode, builders) and the driver run untraced.

The same file runs in Pyodide (browser and Node) and in plain CPython:
    python3 tracer.py < request.json > trace.json
The request/response format is documented in AGENTS.md.
"""

import ast
import builtins
import functools
import io
import itertools
import json
import math
import sys
import types
from collections import deque

SOLUTION_FILE = "solution.py"
# Generator expressions and lambdas (sort keys) would add a call per item; their effect shows anyway.
SKIP_FRAMES = {"<genexpr>", "<lambda>", "<listcomp>", "<dictcomp>", "<setcomp>"}
DRIVER_FILE = "<driver>"
MAX_ITEMS = 64  # items encoded per container
MAX_OBJECTS = 400  # heap objects encoded per step
MAX_STR = 300  # characters kept per string


# --------------------------------------------------------------------------
# LeetCode data structures and builders (the solution's global environment)
# --------------------------------------------------------------------------


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

    def __repr__(self):
        return f"TreeNode({self.val!r})"


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

    def __repr__(self):
        return f"ListNode({self.val!r})"


def build_tree(values, cls=TreeNode):
    """LeetCode level-order list ([1,null,2]) -> root node."""
    if not values or values[0] is None:
        return None
    it = iter(values)
    root = cls(next(it))
    queue = deque([root])
    while queue:
        node = queue.popleft()
        for side in ("left", "right"):
            try:
                v = next(it)
            except StopIteration:
                return root
            if v is not None:
                child = cls(v)
                setattr(node, side, child)
                queue.append(child)
    return root


def tree_to_list(root, limit=10000):
    """Root node -> LeetCode level-order list, trailing nulls trimmed."""
    out, queue, seen = [], deque([root]), set()
    while queue and len(out) < limit:
        node = queue.popleft()
        if node is None or id(node) in seen:
            out.append(None)
            continue
        seen.add(id(node))
        out.append(node.val)
        queue.append(getattr(node, "left", None))
        queue.append(getattr(node, "right", None))
    while out and out[-1] is None:
        out.pop()
    return out


def build_linked(values, cls=ListNode):
    head = None
    for v in reversed(values or []):
        head = cls(v, head)
    return head


def linked_to_list(head, limit=10000):
    out, seen = [], set()
    while head is not None and id(head) not in seen and len(out) < limit:
        seen.add(id(head))
        out.append(head.val)
        head = head.next
    return out


class GraphNode:
    """LeetCode's `Node` for graph problems (Clone Graph): val + neighbors."""

    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []

    def __repr__(self):
        return f"Node({self.val!r})"


class RandomNode:
    """LeetCode's `Node` for Copy List with Random Pointer: val + next + random."""

    def __init__(self, x=0, next=None, random=None):
        self.val = int(x)
        self.next = next
        self.random = random

    def __repr__(self):
        return f"Node({self.val!r})"


GraphNode.__name__ = GraphNode.__qualname__ = "Node"
RandomNode.__name__ = RandomNode.__qualname__ = "Node"


def build_graph(adj, cls=GraphNode):
    """LeetCode adjacency list (1-indexed: adj[0] lists node 1's neighbors) -> node 1."""
    if not adj:
        return None
    nodes = [cls(i + 1) for i in range(len(adj))]
    for i, nbrs in enumerate(adj):
        nodes[i].neighbors = [nodes[j - 1] for j in nbrs]
    return nodes[0]


def graph_to_adj(start):
    if start is None:
        return []
    seen, queue = {id(start): start}, deque([start])
    while queue:
        node = queue.popleft()
        for n in getattr(node, "neighbors", []):
            if id(n) not in seen:
                seen[id(n)] = n
                queue.append(n)
    nodes = sorted(seen.values(), key=lambda n: n.val)
    return [[n.val for n in node.neighbors] for node in nodes]


def build_random_list(pairs, cls=RandomNode):
    """[[val, random_index or null], ...] -> head."""
    nodes = [cls(v) for v, _ in pairs]
    for i, (_, r) in enumerate(pairs):
        nodes[i].next = nodes[i + 1] if i + 1 < len(nodes) else None
        nodes[i].random = nodes[r] if r is not None else None
    return nodes[0] if nodes else None


def random_list_to_pairs(head, limit=10000):
    nodes, seen = [], {}
    while head is not None and id(head) not in seen and len(nodes) < limit:
        seen[id(head)] = len(nodes)
        nodes.append(head)
        head = head.next
    return [[n.val, seen.get(id(n.random)) if n.random is not None else None] for n in nodes]


def find_node(root, val):
    """First node (BFS) whose val == val, for inputs like LCA's p and q."""
    queue = deque([root])
    while queue:
        node = queue.popleft()
        if node is None:
            continue
        if node.val == val:
            return node
        queue.append(node.left)
        queue.append(node.right)
    return None


ENV_PRELUDE = """
from typing import *
import collections, heapq, math, bisect, itertools, functools, string, re
from collections import deque, defaultdict, Counter, OrderedDict
from heapq import heappush, heappop, heapify, heappushpop, heapreplace, nlargest, nsmallest
from bisect import bisect_left, bisect_right, insort
from functools import cache, lru_cache, reduce
from math import inf
"""


def make_env(kinds=()):
    """Globals the solution runs in: roughly what LeetCode pre-imports.

    `Node` means different things in different problems, so it is picked from the input kinds.
    """
    env = {"__name__": "solution", "__builtins__": builtins}
    exec(ENV_PRELUDE, env)
    env["TreeNode"] = TreeNode
    env["ListNode"] = ListNode
    if "graph" in kinds:
        env["Node"] = GraphNode
    elif "randomList" in kinds:
        env["Node"] = RandomNode
    return env


# --------------------------------------------------------------------------
# Value / heap encoding
# --------------------------------------------------------------------------

NOVALUE = object()
CALLABLE_TYPES = (
    types.FunctionType,
    types.BuiltinFunctionType,
    types.MethodType,
    types.BuiltinMethodType,
    functools.partial,
)


class Encoder:
    """Encodes values for one step. Heap objects are queued and encoded iteratively."""

    def __init__(self, tracer):
        self.tracer = tracer
        self.heap = {}
        self.queue = deque()

    def value(self, v):
        if v is None or v is True or v is False:
            return v
        t = type(v)
        if t is int:
            return v if -(2**53) < v < 2**53 else {"int": str(v)}
        if t is float:
            return {"float": repr(v)}
        if t is str:
            return v if len(v) <= MAX_STR else v[:MAX_STR] + "…"
        if isinstance(v, bool):
            return bool(v)
        if isinstance(v, CALLABLE_TYPES):
            return {"fn": getattr(v, "__name__", type(v).__name__)}
        if isinstance(v, type):
            return {"cls": v.__name__}
        if isinstance(v, types.ModuleType):
            return {"mod": v.__name__}
        oid = self.tracer.sid(v)
        key = str(oid)
        if key not in self.heap:
            self.heap[key] = None
            self.queue.append((key, v))
        return {"ref": oid}

    def finish(self):
        count = 0
        while self.queue:
            key, v = self.queue.popleft()
            count += 1
            if count > MAX_OBJECTS:
                self.heap[key] = {"kind": "opaque", "type": type(v).__name__, "repr": "…"}
            else:
                self.heap[key] = self.obj(v)
        return self.heap

    def obj(self, v):
        tn = type(v).__name__
        if isinstance(v, (list, deque)):
            items = list(itertools.islice(v, MAX_ITEMS))
            return {"kind": "list", "type": tn, "items": [self.value(x) for x in items], "len": len(v)}
        if isinstance(v, tuple):
            items = v[:MAX_ITEMS]
            return {"kind": "tuple", "type": tn, "items": [self.value(x) for x in items], "len": len(v)}
        if isinstance(v, (set, frozenset)):
            items = _sorted(v)[:MAX_ITEMS]
            return {"kind": "set", "type": tn, "items": [self.value(x) for x in items], "len": len(v)}
        if isinstance(v, dict):
            entries = list(itertools.islice(v.items(), MAX_ITEMS))
            return {
                "kind": "dict",
                "type": tn,
                "entries": [[self.value(k), self.value(x)] for k, x in entries],
                "len": len(v),
            }
        d = getattr(v, "__dict__", None)
        if isinstance(d, dict):
            fields = [[k, self.value(x)] for k, x in d.items() if not k.startswith("__")]
            return {"kind": "obj", "type": tn, "fields": fields}
        slots = getattr(type(v), "__slots__", None)
        if slots:
            names = [slots] if isinstance(slots, str) else list(slots)
            fields = [[k, self.value(getattr(v, k))] for k in names if hasattr(v, k)]
            return {"kind": "obj", "type": tn, "fields": fields}
        return {"kind": "opaque", "type": tn, "repr": _safe_repr(v)}


def _sort_key(x):
    return (type(x).__name__, _safe_repr(x))


def _sorted(items):
    """Natural order when the items compare (numbers, tuples of numbers), else by repr."""
    try:
        return sorted(items)
    except TypeError:
        return sorted(items, key=_sort_key)


def _safe_repr(v):
    try:
        r = repr(v)
    except Exception:
        r = f"<{type(v).__name__}>"
    return r if len(r) <= MAX_STR else r[:MAX_STR] + "…"


def to_jsonable(v, depth=0):
    if depth > 50:
        return "…"
    if v is None or isinstance(v, (bool, int, str)):
        return v
    if isinstance(v, float):
        return v if math.isfinite(v) else repr(v)
    if isinstance(v, (list, tuple, deque)):
        return [to_jsonable(x, depth + 1) for x in v]
    if isinstance(v, (set, frozenset)):
        return [to_jsonable(x, depth + 1) for x in _sorted(v)]
    if isinstance(v, dict):
        return {str(k): to_jsonable(x, depth + 1) for k, x in v.items()}
    if isinstance(v, TreeNode):
        return tree_to_list(v)
    if isinstance(v, ListNode):
        return linked_to_list(v)
    return _safe_repr(v)


# --------------------------------------------------------------------------
# Tracer
# --------------------------------------------------------------------------


class StepLimit(BaseException):
    """Raised inside the trace function to stop runaway programs."""


class TracerBug(BaseException):
    """An error inside the tracer itself (not the user's code)."""


class FrameInfo:
    __slots__ = ("frame", "uid", "call_site", "arg_sources", "unwinding")

    def __init__(self, frame, uid):
        self.frame = frame
        self.uid = uid
        self.call_site = None
        self.arg_sources = None
        self.unwinding = False


class Tracer:
    def __init__(self, env, source, base_names, max_steps, stdout, script=False):
        self.env = env
        self.script = script  # the solution file itself runs traced: its module frame is main
        self.lines = source.split("\n")
        self.base_names = base_names
        self.max_steps = max_steps
        self.stdout = stdout
        self.steps = []
        self.stack = []  # FrameInfo for traced frames, bottom -> top
        self.ids = {}  # id(obj) -> stable id
        self.keep = []  # strong refs so ids are never reused
        self.next_uid = 1
        self.last_exc = None

    # ---- identity -------------------------------------------------------

    def sid(self, obj):
        k = id(obj)
        s = self.ids.get(k)
        if s is None:
            s = len(self.ids) + 1
            self.ids[k] = s
            self.keep.append(obj)
        return s

    # ---- snapshots ------------------------------------------------------

    def snapshot(self, event, retval=NOVALUE, force=False, **extra):
        if not force and len(self.steps) >= self.max_steps:
            raise StepLimit()
        try:
            enc = Encoder(self)
            stack = self.stack
            if self.script and stack and stack[0].frame.f_code.co_name == "<module>":
                frames = [self.main_frame(enc, stack[0].frame.f_lineno)]
                stack = stack[1:]
            else:
                frames = [self.main_frame(enc)]
            frames.extend(self.encode_frame(fi, enc) for fi in stack)
            step = {"event": event, "line": frames[-1]["line"] if self.stack else None, "frames": frames}
            if retval is not NOVALUE:
                step["retval"] = enc.value(retval)
            step.update(extra)
            step["heap"] = enc.finish()
            step["out"] = self.stdout.tell()
        except Exception as e:  # never let a tracer bug look like a user bug
            import traceback

            raise TracerBug(traceback.format_exc()) from e
        self.steps.append(step)

    def main_frame(self, enc, line=None):
        names = [n for n in self.env if n not in self.base_names and not n.startswith("__")]
        if self.script:  # a script's own functions, classes and imports are not data
            names = [n for n in names if not isinstance(self.env[n], (types.FunctionType, type, types.ModuleType))]
        return {
            "id": 0,
            "name": "main",
            "line": line,
            "vars": [[n, enc.value(self.env[n]), "local"] for n in names],
        }

    def encode_frame(self, fi, enc):
        f = fi.frame
        code = f.f_code
        nparams = code.co_argcount + code.co_kwonlyargcount
        nparams += bool(code.co_flags & 0x04) + bool(code.co_flags & 0x08)  # *args, **kwargs
        params = set(code.co_varnames[:nparams])
        free = set(code.co_freevars)
        names = dict.fromkeys(code.co_varnames + code.co_cellvars + code.co_freevars)
        loc = f.f_locals
        out = []
        for name in names:
            try:
                if name not in loc:
                    continue
                val = loc[name]
            except Exception:
                continue
            kind = "param" if name in params else ("free" if name in free else "local")
            out.append([name, enc.value(val), kind])
        frame = {"id": fi.uid, "name": code.co_name, "line": f.f_lineno, "vars": out}
        if fi.call_site:
            frame["callSite"] = fi.call_site
        if fi.arg_sources:
            frame["argSources"] = fi.arg_sources
        return frame

    # ---- sys.settrace callbacks -----------------------------------------

    def global_trace(self, frame, event, arg):
        if event != "call" or frame.f_code.co_filename != SOLUTION_FILE or frame.f_code.co_name in SKIP_FRAMES:
            return None
        # `Node(key, val)` inside a method: run the constructor untraced (its result shows next step).
        # Constructors called by the driver (`obj = LRUCache(2)`) are traced: they set things up.
        if frame.f_code.co_name == "__init__" and self.stack and frame.f_back is self.stack[-1].frame:
            return None
        fi = FrameInfo(frame, self.next_uid)
        self.next_uid += 1
        caller = frame.f_back
        if self.stack and caller is self.stack[-1].frame:
            fi.call_site, fi.arg_sources = self.describe_call(caller, frame)
        self.stack.append(fi)
        if not self.is_script_main(frame):  # a script's module frame is main: no call of its own
            self.snapshot("call")
        return self.local_trace

    def is_script_main(self, frame):
        return self.script and frame.f_code.co_name == "<module>" and frame.f_code.co_filename == SOLUTION_FILE

    def local_trace(self, frame, event, arg):
        fi = self.stack[-1] if self.stack else None
        if fi is None or fi.frame is not frame:
            fi = next((x for x in reversed(self.stack) if x.frame is frame), None)
            if fi is None:
                return self.local_trace
        if event == "line":
            fi.unwinding = False
            self.snapshot("line")
        elif event == "exception":
            exc_type, exc, _tb = arg
            fi.unwinding = True
            if exc is not self.last_exc:  # record where it was raised, not every frame it passes
                self.last_exc = exc
                self.snapshot("exception", exc=f"{exc_type.__name__}: {exc}")
        elif event == "return":
            if self.is_script_main(frame):
                self.stack.remove(fi)
            elif fi.unwinding:
                self.snapshot("unwind")
                self.stack.remove(fi)
            else:
                self.snapshot("return", retval=arg)
                self.stack.remove(fi)
                if self.stack and self.stack[-1].frame is frame.f_back:
                    self.snapshot("resume", retval=arg, returned=fi.uid)
        return self.local_trace

    # ---- call-site analysis ---------------------------------------------

    def describe_call(self, caller, callee):
        """Where in the caller's source this call happened, and where each argument came from.

        Python 3.11+ maps each bytecode instruction to (line, end_line, col, end_col);
        the caller's current instruction is the CALL, whose span is the call expression.
        """
        try:
            pos = next(itertools.islice(caller.f_code.co_positions(), caller.f_lasti // 2, None), None)
        except Exception:
            return None, None
        if not pos or None in pos:
            return None, None
        line, end_line, col, end_col = pos
        col, end_col = self.char_col(line, col), self.char_col(end_line, end_col)
        site = {"line": line, "col": col, "endLine": end_line, "endCol": end_col}
        return site, self.arg_sources(self.segment(line, col, end_line, end_col), caller, callee)

    def arg_sources(self, text, caller, callee):
        try:
            node = ast.parse("(" + text + "\n)", mode="eval").body
        except SyntaxError:
            return None
        if not isinstance(node, ast.Call):
            return None
        code = callee.f_code
        params = code.co_varnames[: code.co_argcount + code.co_kwonlyargcount]
        offset = 1 if isinstance(node.func, ast.Attribute) and params and params[0] in ("self", "cls") else 0
        pairs = []
        for i, a in enumerate(node.args):
            if isinstance(a, ast.Starred):
                break
            if i + offset < len(params):
                pairs.append((params[i + offset], a))
        pairs.extend((kw.arg, kw.value) for kw in node.keywords if kw.arg)
        out = {}
        for name, expr in pairs:
            src = {"expr": ast.unparse(expr)}
            # `node.left` -> remember the parent object and field, so a None argument
            # can be drawn as the empty child slot it came from.
            if isinstance(expr, ast.Attribute) and isinstance(expr.value, ast.Name):
                parent = self.lookup(caller, expr.value.id)
                if parent is not NOVALUE and isinstance(getattr(parent, "__dict__", None), dict):
                    src["parent"] = self.sid(parent)
                    src["field"] = expr.attr
            out[name] = src
        return out

    def lookup(self, frame, name):
        try:
            loc = frame.f_locals
            if name in loc:
                return loc[name]
        except Exception:
            pass
        if name in frame.f_globals:
            return frame.f_globals[name]
        return getattr(builtins, name, NOVALUE)

    def char_col(self, line, col):
        """co_positions columns are UTF-8 byte offsets; the editor wants characters."""
        text = self.lines[line - 1] if 0 < line <= len(self.lines) else ""
        return len(text.encode("utf-8")[:col].decode("utf-8", "ignore"))

    def segment(self, l1, c1, l2, c2):
        if l1 == l2:
            return self.lines[l1 - 1][c1:c2]
        parts = [self.lines[l1 - 1][c1:], *self.lines[l1 : l2 - 1], self.lines[l2 - 1][:c2]]
        return "\n".join(parts)


# --------------------------------------------------------------------------
# Static analysis: how the solution uses each name. The UI picks views from it
# (`nums[l]` makes `l` a pointer into `nums`, heappush makes a heap, ...).
# --------------------------------------------------------------------------

BIT_OPS = (ast.BitAnd, ast.BitOr, ast.BitXor, ast.LShift, ast.RShift)
HEAP_FUNCS = {"heappush", "heappop", "heapify", "heapreplace", "heappushpop", "heappush_max", "heappop_max", "heapify_max"}
ARITH = {ast.Add: "+", ast.Sub: "-", ast.Mult: "*", ast.FloorDiv: "//", ast.Mod: "%"}
KEY_METHODS = {"add": "w", "remove": "del", "discard": "del", "get": "r", "setdefault": "rw", "pop": "del"}


def dotted(node):
    """'x' or 'self.x' for a Name or a chain of attributes on a Name, else None."""
    parts = []
    while isinstance(node, ast.Attribute):
        parts.append(node.attr)
        node = node.value
    if isinstance(node, ast.Name):
        parts.append(node.id)
        return ".".join(reversed(parts))
    return None


def simple_expr(node):
    """A small JSON form of an index or key expression the UI can evaluate, or None.

    {"n": "i"} name or dotted path · {"c": 3} constant · {"op": "+", "a": .., "b": ..}
    {"op": "neg", "a": ..} · {"call": "len"|"ord", "a": ..} · {"sub": .., "i": ..} · {"tup": [..]}
    """
    if node is None:
        return None
    d = dotted(node)
    if d is not None:
        return {"n": d}
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, str)) and not isinstance(node.value, bool):
        return {"c": node.value}
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        a = simple_expr(node.operand)
        return {"op": "neg", "a": a} if a else None
    if isinstance(node, ast.BinOp) and type(node.op) in ARITH:
        a, b = simple_expr(node.left), simple_expr(node.right)
        return {"op": ARITH[type(node.op)], "a": a, "b": b} if a and b else None
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in ("len", "ord") and len(node.args) == 1:
        a = simple_expr(node.args[0])
        return {"call": node.func.id, "a": a} if a else None
    if isinstance(node, ast.Subscript) and not isinstance(node.slice, ast.Slice):
        t, i = simple_expr(node.value), simple_expr(node.slice)
        return {"sub": t, "i": i} if t and i else None
    if isinstance(node, ast.Tuple):
        items = [simple_expr(e) for e in node.elts]
        return {"tup": items} if items and None not in items else None
    return None


class UsageVisitor(ast.NodeVisitor):
    def __init__(self):
        self.access = []  # {line, target, keys | slice, mode}
        self.iters = []  # {line, target, index, dim}: `for i in range(len(nums))`, `for i, x in enumerate(nums)`
        self.loops = []  # {line, var, over}: `for nei in adj[node]` (over is a simple expression)
        self.each = []  # {line, end, over, vars}: every for loop; over = the container's name, if it is one
        self.methods = {}  # name -> methods called on it
        self.heaps = set()
        self.bits = set()
        self.recursive = set()
        self.defs = {}  # function name -> parameter names
        self.funcs = []

    def add(self, line, target, mode, keys=None, slice_=None):
        item = {"line": line, "target": target, "mode": mode}
        if slice_ is not None:
            item["slice"] = slice_
        else:
            item["keys"] = keys
        self.access.append(item)

    def visit_FunctionDef(self, node):
        a = node.args
        self.defs[node.name] = [x.arg for x in a.posonlyargs + a.args + a.kwonlyargs]
        for x in node.decorator_list + a.defaults + [d for d in a.kw_defaults if d is not None]:
            self.visit(x)
        self.funcs.append(node.name)
        for stmt in node.body:  # annotations are skipped: `TreeNode | None` is not a bit operation
            self.visit(stmt)
        self.funcs.pop()

    visit_AsyncFunctionDef = visit_FunctionDef

    def visit_AnnAssign(self, node):
        self.visit(node.target)
        if node.value is not None:
            self.visit(node.value)

    def visit_Subscript(self, node, mode=None):
        keys, cur = [], node
        while isinstance(cur, ast.Subscript):
            keys.append(cur.slice)
            cur = cur.value
        keys.reverse()
        target = dotted(cur)
        if mode is None:
            mode = "w" if isinstance(node.ctx, ast.Store) else "del" if isinstance(node.ctx, ast.Del) else "r"
        if target is not None:
            last = keys[-1]
            if isinstance(last, ast.Slice) and len(keys) == 1:
                lo = simple_expr(last.lower) if last.lower else None
                hi = simple_expr(last.upper) if last.upper else None
                if (last.lower is None or lo) and (last.upper is None or hi):
                    self.add(node.lineno, target, mode, slice_=[lo, hi])
            elif not any(isinstance(k, ast.Slice) for k in keys):
                enc = [simple_expr(k) for k in keys]
                if None not in enc:
                    self.add(node.lineno, target, mode, keys=enc)
        else:
            self.visit(cur)
        for k in keys:
            self.visit(k)

    def visit_AugAssign(self, node):
        if isinstance(node.target, ast.Subscript):
            self.visit_Subscript(node.target, mode="rw")
        elif isinstance(node.op, BIT_OPS):
            for side in (node.target, node.value):
                d = dotted(side)
                if d:
                    self.bits.add(d)
        self.visit(node.value)

    def visit_Assign(self, node):
        # `low = n & -n`: the result of a bit expression is worth showing in binary too.
        v = node.value
        if (isinstance(v, ast.BinOp) and isinstance(v.op, BIT_OPS)) or (isinstance(v, ast.UnaryOp) and isinstance(v.op, ast.Invert)):
            for t in node.targets:
                d = dotted(t)
                if d:
                    self.bits.add(d)
        self.generic_visit(node)

    def visit_BinOp(self, node):
        if isinstance(node.op, BIT_OPS):
            for side in (node.left, node.right):
                d = dotted(side)
                if d:
                    self.bits.add(d)
        self.generic_visit(node)

    def visit_UnaryOp(self, node):
        if isinstance(node.op, ast.Invert):
            d = dotted(node.operand)
            if d:
                self.bits.add(d)
        self.generic_visit(node)

    def visit_Compare(self, node):
        left = node.left
        for op, right in zip(node.ops, node.comparators):
            if isinstance(op, (ast.In, ast.NotIn)):
                target, key = dotted(right), simple_expr(left)
                if target and key:
                    self.add(node.lineno, target, "in", keys=[key])
            left = right
        self.generic_visit(node)

    def visit_Call(self, node):
        f = node.func
        name = f.id if isinstance(f, ast.Name) else f.attr if isinstance(f, ast.Attribute) else None
        if name in HEAP_FUNCS and node.args:
            d = dotted(node.args[0])
            if d:
                self.heaps.add(d)
        if isinstance(f, ast.Attribute):
            owner = dotted(f.value)
            if owner:
                self.methods.setdefault(owner, set()).add(f.attr)
                if f.attr in KEY_METHODS and node.args:
                    key = simple_expr(node.args[0])
                    if key:
                        self.add(node.lineno, owner, KEY_METHODS[f.attr], keys=[key])
        if self.funcs and name == self.funcs[-1]:
            if isinstance(f, ast.Name) or (isinstance(f, ast.Attribute) and dotted(f.value) in ("self", "cls")):
                self.recursive.add(name)
        self.generic_visit(node)

    def visit_For(self, node):
        it = node.iter
        if isinstance(it, ast.Call) and isinstance(it.func, ast.Name):
            fn = it.func.id
            index = node.target.elts[0] if fn == "enumerate" and isinstance(node.target, ast.Tuple) and node.target.elts else node.target
            idx = dotted(index)
            if fn == "enumerate" and it.args:
                target = dotted(it.args[0])
                if target and idx:
                    self.iters.append({"line": node.lineno, "target": target, "index": idx, "dim": 0})
            elif fn == "range" and idx:
                for arg in it.args:
                    for sub in ast.walk(arg):
                        if isinstance(sub, ast.Call) and isinstance(sub.func, ast.Name) and sub.func.id == "len" and sub.args:
                            target, dim = dotted(sub.args[0]), 0
                            if target is None and isinstance(sub.args[0], ast.Subscript):
                                target, dim = dotted(sub.args[0].value), 1  # range(len(grid[0])): a column
                            if target:
                                self.iters.append({"line": node.lineno, "target": target, "index": idx, "dim": dim})
        var, over = dotted(node.target), simple_expr(node.iter)
        if var and over:
            self.loops.append({"line": node.lineno, "var": var, "over": over})
        names = [dotted(e) for e in node.target.elts] if isinstance(node.target, ast.Tuple) else [dotted(node.target)]
        if all(names):
            self.each.append({"line": node.lineno, "end": node.end_lineno, "over": dotted(it), "vars": names})
        self.generic_visit(node)


def analyze_source(source):
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return None
    v = UsageVisitor()
    v.visit(tree)
    return {
        "access": v.access,
        "iters": v.iters,
        "loops": v.loops,
        "each": v.each,
        "methods": {k: sorted(m) for k, m in v.methods.items()},
        "heaps": sorted(v.heaps),
        "bits": sorted(v.bits),
        "recursive": sorted(v.recursive),
        "defs": v.defs,
    }


# --------------------------------------------------------------------------
# Count-only runs, for the complexity charts: no snapshots, just counters
# --------------------------------------------------------------------------


class Meter:
    """Counts executed lines and calls, the deepest recursion, and the most items held at once
    in lists/dicts/sets created by the solution (shallow lengths, inputs excluded)."""

    def __init__(self, max_lines, exclude):
        self.max_lines = max_lines
        self.exclude = exclude  # ids of input containers
        self.lines = self.calls = self.depth = self.max_depth = self.peak = 0
        self.frames = []

    def global_trace(self, frame, event, arg):
        if event != "call" or frame.f_code.co_filename != SOLUTION_FILE or frame.f_code.co_name in SKIP_FRAMES:
            return None
        self.calls += 1
        self.frames.append(frame)
        self.max_depth = max(self.max_depth, len(self.frames))
        return self.local_trace

    def local_trace(self, frame, event, arg):
        if event == "line":
            self.lines += 1
            if self.lines > self.max_lines:
                raise StepLimit()
            if self.lines % 4 == 0 or len(self.frames) < 3:
                self.sample()
        elif event == "return":
            if self.frames and self.frames[-1] is frame:
                self.frames.pop()
        return self.local_trace

    def sample(self):
        seen, total = set(), 0
        for f in self.frames:
            try:
                values = list(f.f_locals.values())
            except Exception:
                continue
            for v in values:
                d = getattr(v, "__dict__", None)
                for x in [v, *(d.values() if isinstance(d, dict) and not isinstance(v, type) else ())]:
                    if isinstance(x, (list, dict, set, deque)) and id(x) not in seen and id(x) not in self.exclude:
                        seen.add(id(x))
                        total += len(x)
        self.peak = max(self.peak, total)


def measure(request):
    """Run without snapshots; returns counts for one input size."""
    source = request["code"].replace("\r\n", "\n")
    env = make_env([i.get("kind") for i in request.get("inputs", [])])
    out = {"ok": False, "lines": 0, "calls": 0, "maxDepth": 0, "peakItems": 0, "error": None}
    stdout, real_stdout = io.StringIO(), sys.stdout
    sys.stdout = stdout
    try:
        if request.get("prelude"):
            exec(request["prelude"], env)
        exec(compile(source, SOLUTION_FILE, "exec"), env)
        parse_inputs(request.get("inputs", []), env)
    except Exception as e:
        sys.stdout = real_stdout
        out["error"] = f"{type(e).__name__}: {e}"
        return out
    exclude = set()
    for spec in request.get("inputs", []):
        v = env.get(spec["name"])
        if isinstance(v, (list, dict, set, deque)):
            exclude.add(id(v))
            for x in (v.values() if isinstance(v, dict) else v):
                if isinstance(x, (list, dict, set, deque)):
                    exclude.add(id(x))
    meter = Meter(int(request.get("maxLines", 2_000_000)), exclude)
    old_limit = sys.getrecursionlimit()
    sys.setrecursionlimit(max(old_limit, 12000))
    sys.settrace(meter.global_trace)
    try:
        exec(compile(request.get("driver") or "result = None", DRIVER_FILE, "exec"), env)
        out["ok"] = True
    except StepLimit:
        out["error"] = "too many steps"
    except Exception as e:
        out["error"] = f"{type(e).__name__}: {e}"
    finally:
        sys.settrace(None)
        sys.setrecursionlimit(old_limit)
        sys.stdout = real_stdout
    out.update(lines=meter.lines, calls=meter.calls, maxDepth=meter.max_depth, peakItems=meter.peak)
    return out


def measure_json(requests_json):
    return json.dumps([measure(r) for r in json.loads(requests_json)], separators=(",", ":"))


# --------------------------------------------------------------------------
# Entry point
# --------------------------------------------------------------------------


class InputError(Exception):
    pass


def parse_literal(text):
    try:
        return json.loads(text)
    except ValueError:
        return ast.literal_eval(text)


def parse_input(spec, env):
    name, kind = spec["name"], spec.get("kind", "value")
    text = (spec.get("text") or "").strip()
    try:
        data = parse_literal(text)
    except Exception:
        raise InputError(f"{name}: could not parse {text!r}")
    if kind == "tree":
        if not isinstance(data, list):
            raise InputError(f"{name}: expected a level-order list like [1,2,null,3]")
        return build_tree(data, env.get("TreeNode", TreeNode))
    if kind == "treeNode":
        tree = spec.get("tree")
        node = find_node(env.get(tree), data)
        if node is None:
            raise InputError(f"{name}: no node with value {data!r} in {tree}")
        return node
    if kind == "linkedList":
        if not isinstance(data, list):
            raise InputError(f"{name}: expected a list like [1,2,3]")
        return build_linked(data, env.get("ListNode", ListNode))
    if kind == "linkedLists":
        if not isinstance(data, list) or not all(isinstance(x, list) for x in data):
            raise InputError(f"{name}: expected a list of lists like [[1,4,5],[1,3,4]]")
        return [build_linked(x, env.get("ListNode", ListNode)) for x in data]
    if kind == "graph":
        if not isinstance(data, list):
            raise InputError(f"{name}: expected an adjacency list like [[2,4],[1,3],[2,4],[1,3]]")
        return build_graph(data, env.get("Node", GraphNode))
    if kind == "randomList":
        if not isinstance(data, list) or not all(isinstance(x, list) and len(x) == 2 for x in data):
            raise InputError(f"{name}: expected [[val, randomIndex or null], ...]")
        return build_random_list(data, env.get("Node", RandomNode))
    return data


def parse_inputs(specs, env):
    for spec in specs:
        env[spec["name"]] = parse_input(spec, env)
    # A linked list input with `cycle: "pos"` links its tail to node #pos (Linked List Cycle).
    for spec in specs:
        pos_name = spec.get("cycle")
        if spec.get("kind") != "linkedList" or not pos_name:
            continue
        pos = env.get(pos_name)
        head = env.get(spec["name"])
        if not isinstance(pos, int) or pos < 0 or head is None:
            continue
        nodes = []
        while head is not None:
            nodes.append(head)
            head = head.next
        if pos >= len(nodes):
            raise InputError(f"{pos_name}: {pos} is past the end of {spec['name']}")
        nodes[-1].next = nodes[pos]


def format_output(value, kind):
    if kind == "tree":
        return tree_to_list(value)
    if kind == "treeNode":
        return None if value is None else to_jsonable(value.val)
    if kind == "linkedList":
        return linked_to_list(value)
    if kind == "linkedLists":
        return [linked_to_list(x) for x in value]
    if kind == "graph":
        return graph_to_adj(value)
    if kind == "randomList":
        return random_list_to_pairs(value)
    return to_jsonable(value)


def _error_line(exc):
    tb, line = exc.__traceback__, None
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == SOLUTION_FILE:
            line = tb.tb_lineno
        tb = tb.tb_next
    return line


def run(request):
    source = request["code"].replace("\r\n", "\n")
    driver = request.get("driver") or "result = None"
    max_steps = int(request.get("maxSteps", 3000))
    resp = {"ok": False, "steps": [], "output": None, "error": None, "truncated": False, "stdout": ""}

    env = make_env([i.get("kind") for i in request.get("inputs", [])])
    try:
        compiled = compile(source, SOLUTION_FILE, "exec")
    except SyntaxError as e:
        resp["error"] = {"kind": "syntax", "message": f"SyntaxError: {e.msg}", "line": e.lineno}
        return resp

    stdout, real_stdout = io.StringIO(), sys.stdout
    sys.stdout = stdout
    try:
        if request.get("prelude"):
            exec(request["prelude"], env)  # problem-specific helper classes (e.g. Interval)
        if not request.get("script"):
            exec(compiled, env)  # defines the classes; untraced
    except Exception as e:
        resp["error"] = {"kind": "runtime", "message": f"{type(e).__name__}: {e}", "line": _error_line(e)}
        return resp
    finally:
        sys.stdout = real_stdout

    base_names = set(env)
    resp["static"] = analyze_source(source)
    try:
        parse_inputs(request.get("inputs", []), env)
    except InputError as e:
        resp["error"] = {"kind": "input", "message": str(e)}
        return resp

    script = bool(request.get("script"))
    if script:
        env["__name__"] = "__main__"  # `if __name__ == "__main__":` blocks run, as from a terminal
    tracer = Tracer(env, source, base_names, max_steps, stdout, script)
    tracer.snapshot("start", force=True)
    driver_code = compiled if script else compile(driver, DRIVER_FILE, "exec")
    sys.stdout = stdout
    sys.settrace(tracer.global_trace)
    try:
        exec(driver_code, env)
    except StepLimit:
        resp["truncated"] = True
    except TracerBug as e:
        resp["error"] = {"kind": "internal", "message": e.args[0]}
    except RecursionError as e:
        resp["error"] = {"kind": "runtime", "message": f"RecursionError: {e}", "line": _error_line(e)}
    except Exception as e:
        resp["error"] = {"kind": "runtime", "message": f"{type(e).__name__}: {e}", "line": _error_line(e)}
    finally:
        sys.settrace(None)
        sys.stdout = real_stdout

    if not resp["truncated"]:
        tracer.stack.clear()
        tracer.snapshot("end", force=True)
        if resp["error"] is None:
            try:
                resp["output"] = json.dumps(format_output(env.get("result"), request.get("output", "value")), separators=(",", ":"))
            except Exception as e:
                resp["error"] = {"kind": "output", "message": f"could not format result: {e}"}
    resp["steps"] = tracer.steps
    resp["stdout"] = stdout.getvalue()
    resp["ok"] = resp["error"] is None and not resp["truncated"]
    return resp


def run_json(request_json):
    """Pyodide entry point: JSON string in, JSON string out."""
    return json.dumps(run(json.loads(request_json)), separators=(",", ":"), allow_nan=False)


if __name__ == "__main__":
    sys.stdout.write(run_json(sys.stdin.read()))
