class Solution:
    def traversals(self, root: Optional[TreeNode]) -> List[List[int]]:
        pre, ino, post = [], [], []

        def dfs(node):
            if not node:
                return
            pre.append(node.val)
            dfs(node.left)
            ino.append(node.val)
            dfs(node.right)
            post.append(node.val)

        dfs(root)
        return [pre, ino, post]
