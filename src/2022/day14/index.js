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

function markMapFromTo(map, from, to) {
  const yBegin = Math.min(from.x, to.x);
  const yEnd = Math.max(from.x, to.x);
  const xBegin = Math.min(from.y, to.y);
  const xEnd = Math.max(from.y, to.y);

  for (let x = xBegin; x <= xEnd; x++) {
    for (let y = yBegin; y <= yEnd; y++) {
      map.add(`${y},${x}`);
    }
  }

  return map;
}

const isEmpty = (map, coordinates, floorDepth) => {
  if (typeof floorDepth === "number" && coordinates.y === floorDepth) {
    return false;
  }

  return !map.has(`${coordinates.x},${coordinates.y}`);
};

const sandCanGoDown = (map, sandUnitCoordinates, floorDepth) => {
  const nextCoordinate = {
    x: sandUnitCoordinates.x,
    y: sandUnitCoordinates.y + 1,
  };
  return isEmpty(map, nextCoordinate, floorDepth);
};

const sandCanGoDownLeft = (map, sandUnitCoordinates, floorDepth) => {
  const nextCoordinate = {
    x: sandUnitCoordinates.x - 1,
    y: sandUnitCoordinates.y + 1,
  };
  return isEmpty(map, nextCoordinate, floorDepth);
};

const sandCanGoDownRight = (map, sandUnitCoordinates, floorDepth) => {
  const nextCoordinate = {
    x: sandUnitCoordinates.x + 1,
    y: sandUnitCoordinates.y + 1,
  };
  return isEmpty(map, nextCoordinate, floorDepth);
};

const dropAsManySandUnitsAsPossible = (
  map,
  initialCoordinates,
  maxDepth,
  hasFloor = false,
) => {
  let sandUnits = 0;
  const floorDepth = hasFloor ? maxDepth + 2 : undefined;

  while (true) {
    if (hasFloor && !isEmpty(map, initialCoordinates, floorDepth)) {
      return sandUnits;
    }

    const sandUnitCoordinates = { ...initialCoordinates };

    while (true) {
      if (!hasFloor && sandUnitCoordinates.y + 1 > maxDepth) {
        return sandUnits;
      }

      if (sandCanGoDown(map, sandUnitCoordinates, floorDepth)) {
        sandUnitCoordinates.y++;
      } else if (sandCanGoDownLeft(map, sandUnitCoordinates, floorDepth)) {
        sandUnitCoordinates.x--;
        sandUnitCoordinates.y++;
      } else if (sandCanGoDownRight(map, sandUnitCoordinates, floorDepth)) {
        sandUnitCoordinates.x++;
        sandUnitCoordinates.y++;
      } else {
        map.add(`${sandUnitCoordinates.x},${sandUnitCoordinates.y}`);
        sandUnits++;

        if (
          hasFloor &&
          sandUnitCoordinates.x === initialCoordinates.x &&
          sandUnitCoordinates.y === initialCoordinates.y
        ) {
          return sandUnits;
        }

        break;
      }
    }
  }
};

const extractListOfPointsFromSegment = (segment) => {
  const points = [];
  const regex = /(\d+),(\d+)/g;
  let match;
  while ((match = regex.exec(segment)) !== null) {
    const x = parseInt(match[1], 10);
    const y = parseInt(match[2], 10);
    points.push({ x, y });
  }
  return points;
};

const drawPathsFromData = (data) => {
  let maxDepth = 0;
  const map = new Set();

  for (const segment of data) {
    const points = extractListOfPointsFromSegment(segment);
    for (let i = 0; i < points.length - 1; i++) {
      markMapFromTo(map, points[i], points[i + 1]);
      maxDepth = Math.max(maxDepth, points[i].y, points[i + 1].y);
    }
  }
  return { map, maxDepth };
};

function getInput(input) {
  const data = input.split("\n");
  return drawPathsFromData(data);
}

async function resolveFirstChallenge(input) {
  const INITIAL_SAND_COORDINATES = { x: 500, y: 0 };
  const { map, maxDepth } = getInput(input);
  const sandUnits = dropAsManySandUnitsAsPossible(
    map,
    INITIAL_SAND_COORDINATES,
    maxDepth,
  );
  // drawMap(map, maxDepth);
  // console.log(`${sandUnits} sand units could be dropped`);

  return sandUnits;
}

// eslint-disable-next-line no-unused-vars
function drawMap(map, maxDepth) {
  let mapString = "";
  for (let y = 0; y <= maxDepth; y++) {
    for (let x = 480; x < 520; x++) {
      if (map.has(`${x},${y}`)) {
        mapString += "#";
      } else {
        mapString += ".";
      }
    }
    mapString += "\n";
  }
  console.log(mapString);
}

async function resolveSecondChallenge(input) {
  const INITIAL_SAND_COORDINATES = { x: 500, y: 0 };
  const { map, maxDepth } = getInput(input);
  const sandUnits = dropAsManySandUnitsAsPossible(
    map,
    INITIAL_SAND_COORDINATES,
    maxDepth,
    true,
  );
  return sandUnits;
}
