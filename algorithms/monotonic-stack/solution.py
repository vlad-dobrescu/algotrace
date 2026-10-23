class Solution:
    def nextGreater(self, nums: List[int]) -> List[int]:
        res = [-1] * len(nums)
        stack = []
        for i, n in enumerate(nums):
            while stack and nums[stack[-1]] < n:
                j = stack.pop()
                res[j] = n
            stack.append(i)
        return res
