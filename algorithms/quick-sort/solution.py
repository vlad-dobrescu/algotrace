class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        def quicksort(lo, hi):
            if lo >= hi:
                return
            pivot = nums[hi]
            i = lo
            for j in range(lo, hi):
                if nums[j] < pivot:
                    nums[i], nums[j] = nums[j], nums[i]
                    i += 1
            nums[i], nums[hi] = nums[hi], nums[i]
            quicksort(lo, i - 1)
            quicksort(i + 1, hi)

        quicksort(0, len(nums) - 1)
        return nums
