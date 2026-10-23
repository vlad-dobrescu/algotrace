class Solution:
    def combine(self, n: int, k: int) -> List[List[int]]:
        res = []
        path = []

        def backtrack(start):
            if len(path) == k:
                res.append(path.copy())
                return
            for x in range(start, n + 1):
                path.append(x)
                backtrack(x + 1)
                path.pop()

        backtrack(1)
        return res
