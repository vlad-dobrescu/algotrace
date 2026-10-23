class Solution:
    def countComponents(self, n: int, edges: List[List[int]]) -> int:
        par = list(range(n))
        rank = [1] * n

        def find(x):
            while x != par[x]:
                par[x] = par[par[x]]
                x = par[x]
            return x

        def union(a, b):
            ra, rb = find(a), find(b)
            if ra == rb:
                return 0
            if rank[ra] < rank[rb]:
                ra, rb = rb, ra
            par[rb] = ra
            rank[ra] += rank[rb]
            return 1

        components = n
        for a, b in edges:
            components -= union(a, b)
        return components
