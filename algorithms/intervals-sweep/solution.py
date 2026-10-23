class Solution:
    def maxOverlap(self, intervals: List[List[int]]) -> int:
        intervals.sort(key=lambda x: x[0])
        ends = []
        best = 0
        for start, end in intervals:
            while ends and ends[0] <= start:
                heappop(ends)
            heappush(ends, end)
            best = max(best, len(ends))
        return best
