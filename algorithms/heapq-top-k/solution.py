class Solution:
    def kLargest(self, nums: List[int], k: int) -> List[int]:
        heap = []
        for n in nums:
            heappush(heap, n)
            if len(heap) > k:
                heappop(heap)
        return sorted(heap, reverse=True)
