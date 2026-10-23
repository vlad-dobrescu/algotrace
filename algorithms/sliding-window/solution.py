class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        best = inf
        total = 0
        l = 0
        for r in range(len(nums)):
            total += nums[r]
            while total >= target:
                best = min(best, r - l + 1)
                total -= nums[l]
                l += 1
        return 0 if best == inf else best
