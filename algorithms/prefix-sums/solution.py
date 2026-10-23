class Solution:
    def rangeSums(self, nums: List[int], queries: List[List[int]]) -> List[int]:
        prefix = [0] * (len(nums) + 1)
        for i in range(len(nums)):
            prefix[i + 1] = prefix[i] + nums[i]
        res = []
        for l, r in queries:
            res.append(prefix[r + 1] - prefix[l])
        return res
