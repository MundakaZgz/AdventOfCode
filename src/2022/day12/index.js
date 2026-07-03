import fs from "node:fs";

export async function run() {
  const input = fs
    .readFileSync(new URL(`./input.txt`, import.meta.url), "utf8")
    .trim();
  const result1 = await resolveFirstChallenge(input);
  if (result1) {
    console.log(`The result of part 1 is ${result1}`);
  }
  const result2 = await resolveSecondChallenge(input);
  if (result2) {
    console.log(`The result of part 2 is ${result2}`);
  }
}

function prepareMap(data) {
  const field = {
    start: {},
    end: {},
  };

  field.map = data.map((line, y) =>
    [...line].map((value, x) => {
      if (value === "S") {
        field.start = { y, x };
        return 0;
      }
      if (value === "E") {
        field.end = { y, x };
        return 25;
      }
      return value.charCodeAt(0) - "a".charCodeAt(0);
    }),
  );

  return field;
}

function pointToInt(x, y) {
  return y * 1e3 + x;
}

function intToPoint(int) {
  return {
    y: Math.floor(int / 1e3),
    x: int % 1e3,
  };
}

function getNeighborsPart1(x, y, map) {
  const res = [];
  const currentHeight = map[y][x] + 1;
  if (y + 1 < map.length && map[y + 1][x] <= currentHeight) {
    res.push(pointToInt(x, y + 1));
  }
  if (y - 1 >= 0 && map[y - 1][x] <= currentHeight) {
    res.push(pointToInt(x, y - 1));
  }
  if (x + 1 < map[y].length && map[y][x + 1] <= currentHeight) {
    res.push(pointToInt(x + 1, y));
  }
  if (x - 1 >= 0 && map[y][x - 1] <= currentHeight) {
    res.push(pointToInt(x - 1, y));
  }
  return res;
}

function getNeighborsPart2(x, y, map) {
  const res = [];
  const currentHeight = map[y][x] - 1;
  if (y + 1 < map.length && map[y + 1][x] >= currentHeight) {
    res.push(pointToInt(x, y + 1));
  }
  if (y - 1 >= 0 && map[y - 1][x] >= currentHeight) {
    res.push(pointToInt(x, y - 1));
  }
  if (x + 1 < map[y].length && map[y][x + 1] >= currentHeight) {
    res.push(pointToInt(x + 1, y));
  }
  if (x - 1 >= 0 && map[y][x - 1] >= currentHeight) {
    res.push(pointToInt(x - 1, y));
  }
  return res;
}

function dijkstraPart1(map, start, end) {
  const dist = {};
  const prev = {};
  let queue = [];
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      const id = pointToInt(x, y);
      dist[id] = Infinity;
      // prev[id] = undefined;
      queue.push(id);
    }
  }
  dist[pointToInt(start.x, start.y)] = 0;

  while (queue.length) {
    let u = null;
    for (const current of queue) {
      if (u === null || dist[current] < dist[u]) {
        u = current;
      }
    }

    const point = intToPoint(u);

    if (u === pointToInt(end.x, end.y)) {
      break;
    }

    queue = queue.filter((x) => x !== u);

    const neighbors = getNeighborsPart1(point.x, point.y, map);

    for (const v of neighbors) {
      if (queue.includes(v)) {
        const alt = dist[u] + 1;
        if (alt < dist[v]) {
          dist[v] = alt;
          prev[v] = u;
        }
      }
    }
  }
  return {
    dist,
    prev,
  };
}

function dijkstraPart2(map, start) {
  const dist = {};
  let queue = [];
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      const id = pointToInt(x, y);
      dist[id] = Infinity;
      queue.push(id);
    }
  }
  dist[pointToInt(start.x, start.y)] = 0;

  while (queue.length) {
    let u = null;
    for (const current of queue) {
      if (u === null || dist[current] < dist[u]) {
        u = current;
      }
    }

    const point = intToPoint(u);
    if (map[point.y][point.x] === 0) {
      return dist[u];
    }

    queue = queue.filter((x) => x !== u);

    const neighbors = getNeighborsPart2(point.x, point.y, map);

    for (const v of neighbors) {
      if (queue.includes(v)) {
        const alt = dist[u] + 1;
        if (alt < dist[v]) {
          dist[v] = alt;
        }
      }
    }
  }

  return Infinity;
}

async function resolveFirstChallenge(input) {
  const data = prepareMap(input.split(/\r?\n/));
  const dijkstraData = dijkstraPart1(data.map, data.start, data.end);
  const distance = dijkstraData.dist[pointToInt(data.end.x, data.end.y)];
  return distance;
}

async function resolveSecondChallenge(input) {
  const data = prepareMap(input.split(/\r?\n/));
  const distance = dijkstraPart2(data.map, data.end);
  return distance;
}
