/**
 * Local Graph-Based Evacuation Route Planner (Dijkstra's Algorithm)
 *
 * Operates completely offline on a local node/edge graph.
 * Avoids blocked edges and computes both primary shortest path
 * and an optional alternative path for comparison.
 */

export function findShortestPath(nodes, edges, startId, endId, blockedEdgeIds = []) {
  if (!startId || !endId) {
    return { found: false, path: [], edgeIds: [], distance: 0, reason: 'Select both start and destination.' };
  }
  if (startId === endId) {
    return { found: true, path: [startId], edgeIds: [], distance: 0 };
  }

  const blockedSet = new Set(blockedEdgeIds);
  const adj = {};
  nodes.forEach((n) => {
    adj[n.id] = [];
  });

  edges.forEach((e) => {
    if (blockedSet.has(e.id)) return;
    if (adj[e.from] && adj[e.to]) {
      adj[e.from].push({ to: e.to, weight: e.distance, edgeId: e.id });
      adj[e.to].push({ to: e.from, weight: e.distance, edgeId: e.id });
    }
  });

  const dist = {};
  const prev = {};
  const prevEdge = {};
  const visited = new Set();

  nodes.forEach((n) => {
    dist[n.id] = Infinity;
  });
  dist[startId] = 0;

  while (true) {
    let u = null;
    let best = Infinity;
    for (const n of nodes) {
      if (!visited.has(n.id) && dist[n.id] < best) {
        best = dist[n.id];
        u = n.id;
      }
    }

    if (u === null || u === endId) break;
    visited.add(u);

    for (const neighbor of adj[u] || []) {
      if (visited.has(neighbor.to)) continue;
      const alt = dist[u] + neighbor.weight;
      if (alt < dist[neighbor.to]) {
        dist[neighbor.to] = alt;
        prev[neighbor.to] = u;
        prevEdge[neighbor.to] = neighbor.edgeId;
      }
    }
  }

  if (dist[endId] === Infinity) {
    return {
      found: false,
      path: [],
      edgeIds: [],
      distance: 0,
      reason: 'No open route exists between the selected points with current road blocks.',
    };
  }

  const path = [];
  const edgeIds = [];
  let curr = endId;
  while (curr !== undefined) {
    path.unshift(curr);
    if (prevEdge[curr]) edgeIds.unshift(prevEdge[curr]);
    curr = prev[curr];
  }

  return {
    found: true,
    path,
    edgeIds,
    distance: Math.round(dist[endId] * 10) / 10,
  };
}

export function findPrimaryAndAlternativeRoutes(nodes, edges, startId, endId, blockedEdgeIds = []) {
  const primary = findShortestPath(nodes, edges, startId, endId, blockedEdgeIds);
  if (!primary.found || primary.edgeIds.length === 0) {
    return { primary, alternative: null };
  }

  // Try blocking each edge of the primary route to find the best alternative
  let bestAlt = null;
  for (const edgeId of primary.edgeIds) {
    const candidate = findShortestPath(nodes, edges, startId, endId, [...blockedEdgeIds, edgeId]);
    if (candidate.found) {
      if (!bestAlt || candidate.distance < bestAlt.distance) {
        bestAlt = candidate;
      }
    }
  }

  return {
    primary,
    alternative: bestAlt,
  };
}
