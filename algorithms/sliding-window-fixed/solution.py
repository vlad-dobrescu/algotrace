class Solution:
    def maxWindowSum(self, nums: List[int], k: int) -> int:
        window = sum(nums[:k])
        best = window
        for r in range(k, len(nums)):
            l = r - k
            window += nums[r] - nums[l]
            best = max(best, window)
        return best
