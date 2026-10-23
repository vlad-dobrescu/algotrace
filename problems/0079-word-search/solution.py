class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        # directions: E, W, S, N
        dirs = [(0,1), (0,-1), (1,0), (-1,0)]
        n, m = len(board), len(board[0])

        def dfs(i, j, index, seen):
            # If current cell doesn't match the needed character, stop.
            if board[i][j] != word[index]:
                return False

            # If we've matched the last character, success.
            if index == len(word) - 1:
                return True

            # Choose: mark visited
            seen.add((i, j))

            # Explore neighbors
            for di, dj in dirs:
                ni, nj = i + di, j + dj
                if 0 <= ni < n and 0 <= nj < m and (ni, nj) not in seen:
                    if dfs(ni, nj, index + 1, seen):
                        return True

            # Backtrack: unmark
            seen.remove((i, j))
            return False

        # Try starting from every cell that matches the first letter
        for i in range(n):
            for j in range(m):
                if board[i][j] == word[0]:
                    if dfs(i, j, 0, set()):
                        return True
        return False
