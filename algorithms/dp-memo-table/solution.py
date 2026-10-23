class Solution:
    def climbStairsMemo(self, n: int) -> int:
        memo = {}

        def ways(i):
            if i <= 1:
                return 1
            if i in memo:
                return memo[i]
            memo[i] = ways(i - 1) + ways(i - 2)
            return memo[i]

        return ways(n)

    def climbStairsTable(self, n: int) -> int:
        dp = [0] * (n + 1)
        dp[0] = dp[1] = 1
        for i in range(2, n + 1):
            dp[i] = dp[i - 1] + dp[i - 2]
        return dp[n]
