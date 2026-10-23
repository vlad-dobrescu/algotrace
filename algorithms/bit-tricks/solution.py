class Solution:
    def popcount(self, n: int) -> int:
        count = 0
        while n:
            low = n & -n
            n ^= low
            count += 1
        return count
