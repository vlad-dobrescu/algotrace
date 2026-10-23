class Solution:
    def buildAndSearch(self, values: List[int], target: int) -> bool:
        root = None
        for v in values:
            root = self.insert(root, v)
        node = root
        while node:
            if target == node.val:
                return True
            node = node.left if target < node.val else node.right
        return False

    def insert(self, node, val):
        if not node:
            return TreeNode(val)
        if val < node.val:
            node.left = self.insert(node.left, val)
        else:
            node.right = self.insert(node.right, val)
        return node
