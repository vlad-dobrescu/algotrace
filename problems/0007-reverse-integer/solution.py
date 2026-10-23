class Solution:
    def reverse(self, x: int) -> int:
        MIN = -2147483648  # -2^31
        MAX = 2147483647  #  2^31 - 1

        res = 0
        while x:
            digit = int(math.fmod(x, 10))  # (Python: -1 % 10 = 9) fmod keeps the sign
            x = int(x / 10)  # (Python: -1 // 10 = -1) int() truncates toward 0

            if res > MAX // 10 or (res == MAX // 10 and digit > MAX % 10):
                return 0
            if res < int(MIN / 10) or (res == int(MIN / 10) and digit < int(math.fmod(MIN, 10))):
                return 0
            res = (res * 10) + digit

        return res
