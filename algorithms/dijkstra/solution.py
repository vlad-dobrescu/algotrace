class Solution:
    def shortestPaths(self, n: int, edges: List[List[int]], src: int) -> List[int]:
        adj = defaultdict(list)
        for u, v, w in edges:
            adj[u].append((v, w))
        dist = {}
        heap = [(0, src)]
        while heap:
            d, node = heappop(heap)
            if node in dist:
                continue
            dist[node] = d
            for nei, w in adj[node]:
                if nei not in dist:
                    heappush(heap, (d + w, nei))
        return [dist.get(i, -1) for i in range(n)]
