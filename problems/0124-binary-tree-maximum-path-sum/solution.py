class Solution:
    def maxPathSum(self, root: TreeNode | None) -> int:
        res = float('-inf')

        def dfs(node):
            nonlocal res
            if not node:
                return 0
            
            leftMax = dfs(node.left)
            rightMax = dfs(node.right)

            # compute max with splitting
            leftMax = max(leftMax, 0)
            rightMax = max(rightMax, 0)

            split = leftMax + rightMax + node.val
            res = max(res, split)
            return node.val + max(leftMax, rightMax)

        dfs(root)
        return res
