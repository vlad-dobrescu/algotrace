class MedianFinder:

    def __init__(self):
        self.larger = []
        self.smaller = []

    def addNum(self, num: int) -> None:
        heapq.heappush(self.smaller, -num)
        if self.smaller and self.larger and -self.smaller[0] > self.larger[0]:
            val = -heapq.heappop(self.smaller)
            heapq.heappush(self.larger, val)
        
        if len(self.smaller) > len(self.larger) + 1:
            val = -heapq.heappop(self.smaller)
            heapq.heappush(self.larger, val)
        
        if len(self.larger) > len(self.smaller) + 1:
            val = heapq.heappop(self.larger)
            heapq.heappush(self.smaller, -val)

    def findMedian(self) -> float:
        if len(self.smaller) > len(self.larger):
            return -self.smaller[0]
        if len(self.larger) > len(self.smaller):
            return self.larger[0]
        
        return ((-self.smaller[0]) + self.larger[0]) / 2

# Your MedianFinder object will be instantiated and called as such:
# obj = MedianFinder()
# obj.addNum(num)
# param_2 = obj.findMedian()
