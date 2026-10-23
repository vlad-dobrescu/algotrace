class Solution:
    def combinationSum(self, candidates: list[int], target: int) -> list[list[int]]:
        res = []

        def bk(i, cur, total):
            if total == target:
                res.append(cur.copy())
                return
            
            if total > target or i >= len(candidates):
                return
            
            cur.append(candidates[i])
            bk(i, cur, total + candidates[i])
            cur.pop()
            bk(i + 1, cur, total)
        
        bk(0, [], 0)
        return res
