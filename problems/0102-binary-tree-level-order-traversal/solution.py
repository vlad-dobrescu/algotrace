class Solution:
    def levelOrder(self, root: TreeNode | None) -> list[list[int]]:
        out = []
        def dfs(node, depth):
            if node is None:
                return
            
            if depth == len(out):
                out.append([])
            
            out[depth].append(node.val)
            dfs(node.left, depth + 1)
            dfs(node.right, depth + 1)

        dfs(root, 0)
        return out
