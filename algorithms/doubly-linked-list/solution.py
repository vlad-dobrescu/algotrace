class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val = key, val
        self.prev = self.next = None


class LinkedDeque:
    def __init__(self):
        self.left, self.right = Node(), Node()
        self.left.next, self.right.prev = self.right, self.left

    def insert(self, node):
        prev, nxt = self.right.prev, self.right
        prev.next = nxt.prev = node
        node.prev, node.next = prev, nxt

    def remove(self, node):
        prev, nxt = node.prev, node.next
        prev.next, nxt.prev = nxt, prev

    def pushBack(self, key: int) -> None:
        self.insert(Node(key, key * 10))

    def moveToBack(self, key: int) -> None:
        cur = self.left.next
        while cur is not self.right and cur.key != key:
            cur = cur.next
        if cur is not self.right:
            self.remove(cur)
            self.insert(cur)

    def popFront(self) -> int:
        node = self.left.next
        self.remove(node)
        return node.key
