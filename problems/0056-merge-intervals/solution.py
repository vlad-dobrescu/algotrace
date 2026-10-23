class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        # idea: keep a running interval until it cannot be merged, then append
        res = []
        srt = sorted(intervals, key=lambda x: x[0])

        running = srt[0]

        for i in range(1, len(srt)):
            if srt[i][0] <= running[1]:
                running[1] = max(running[1], srt[i][1])
            else:
                res.append(running)
                running = srt[i]
        
        res.append(running)
        return res
