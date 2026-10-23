class Solution:
    def maxDepth(self, root: TreeNode | None) -> int:
        def helper(node):
            if node is None:
                return 0
            
            return 1 + max(helper(node.left), helper(node.right))
        
        return helper(root)
