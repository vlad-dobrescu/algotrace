class Solution:
    def traverse(self, n: int, edges: List[List[int]]) -> List[List[int]]:
        adj = {i: [] for i in range(n)}
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        bfs_order = []
        seen = {0}
        q = deque([0])
        while q:
            node = q.popleft()
            bfs_order.append(node)
            for nei in adj[node]:
                if nei not in seen:
                    seen.add(nei)
                    q.append(nei)

        dfs_order = []
        visit = set()

        def dfs(node):
            visit.add(node)
            dfs_order.append(node)
            for nei in adj[node]:
                if nei not in visit:
                    dfs(nei)

        dfs(0)
        return [bfs_order, dfs_order]
