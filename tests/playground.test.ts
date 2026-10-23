import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detect, entryLabel, playgroundProblem } from '../src/core/playground.ts';

const solution = `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        def helper(x):
            return x
        return []
`;

test('a Solution method becomes the call, with typed inputs', () => {
  const d = detect(solution);
  assert.equal(d.script, false);
  assert.deepEqual(d.entries.map(entryLabel), ['Solution().twoSum']); // the nested helper is not an entry
  const pg = playgroundProblem(solution, d.entries[0], false);
  assert.equal(pg.problem.driver, 'result = Solution().twoSum(nums, target)');
  assert.deepEqual(pg.problem.inputs.map((i) => i.kind), ['value', 'value']);
  assert.equal(pg.defaults.target, '9');
});

test('trees, nodes in a tree, and returning a node', () => {
  const code = `class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        return root
`;
  const d = detect(code);
  const pg = playgroundProblem(code, d.entries[0], false);
  assert.deepEqual(pg.problem.inputs.map((i) => i.kind), ['tree', 'treeNode', 'treeNode']);
  assert.equal(pg.problem.output, 'treeNode');
  const sub = `class Solution:
    def isSubtree(self, root: Optional[TreeNode], subRoot: Optional[TreeNode]) -> bool:
        return True
`;
  const ps = playgroundProblem(sub, detect(sub).entries[0], false);
  assert.deepEqual(ps.problem.inputs.map((i) => i.kind), ['tree', 'tree']);
});

test('linked lists and lists of them', () => {
  const code = `class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
        return None
`;
  const pg = playgroundProblem(code, detect(code).entries[0], false);
  assert.equal(pg.problem.inputs[0].kind, 'linkedLists');
  assert.equal(pg.problem.output, 'linkedList');
});

test('a design class runs as an operation list', () => {
  const code = `class MinStack:
    def __init__(self):
        self.s = []
    def push(self, val: int) -> None:
        self.s.append(val)
    def top(self) -> int:
        return self.s[-1]
`;
  const d = detect(code);
  assert.equal(d.entries[0].kind, 'design');
  const pg = playgroundProblem(code, d.entries[0], false);
  assert.deepEqual(JSON.parse(pg.defaults.ops), ['MinStack', 'push', 'push', 'top']);
  assert.ok(pg.problem.driver.startsWith('obj = MinStack(*args[0])'));
});

test('encode/decode pairs run as a round trip', () => {
  const code = `class Codec:
    def serialize(self, root):
        return ''
    def deserialize(self, data):
        return None
`;
  const d = detect(code);
  assert.equal(d.entries[0].kind, 'roundtrip');
  const pg = playgroundProblem(code, d.entries[0], false);
  assert.equal(pg.problem.output, 'tree');
});

test('top-level statements make a script; constants and docstrings do not', () => {
  assert.equal(detect('x = [1, 2]\nprint(x)\n').script, true);
  assert.equal(detect('MOD = 10**9 + 7\n"""doc\nstring"""\ndef f(n):\n    return n % MOD\n').script, false);
  assert.deepEqual(detect('def f(n):\n    return n\n').entries.map(entryLabel), ['f']);
});
