class Solution:
    def topoSort(self, n: int, edges: List[List[int]]) -> List[int]:
        adj = defaultdict(list)
        indegree = [0] * n
        for u, v in edges:
            adj[u].append(v)
            indegree[v] += 1
        q = deque(i for i in range(n) if indegree[i] == 0)
        order = []
        while q:
            node = q.popleft()
            order.append(node)
            for nei in adj[node]:
                indegree[nei] -= 1
                if indegree[nei] == 0:
                    q.append(nei)
        return order if len(order) == n else []
