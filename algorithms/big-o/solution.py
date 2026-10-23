class Solution:
    def hasDuplicate(self, nums: List[int]) -> List[bool]:
        return [self.allPairs(nums), self.withSet(nums)]

    def allPairs(self, nums):
        n = len(nums)
        for i in range(n):
            for j in range(i + 1, n):
                if nums[i] == nums[j]:
                    return True
        return False

    def withSet(self, nums):
        seen = set()
        for x in nums:
            if x in seen:
                return True
            seen.add(x)
        return False
