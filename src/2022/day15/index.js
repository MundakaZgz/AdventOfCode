import fs from "node:fs";

export async function run() {
  const input = fs
    .readFileSync(new URL(`./input.txt`, import.meta.url), "utf8")
    .trim();
  const result1 = await resolveFirstChallenge(input);
  if (result1 !== undefined) {
    console.log(`The result of part 1 is ${result1}`);
  }
  const result2 = await resolveSecondChallenge(input);
  if (result2 !== undefined) {
    console.log(`The result of part 2 is ${result2}`);
  }
}

const DATA_STRUCTURE =
  /Sensor at x=(?<sensorX>-?\d+), y=(?<sensorY>-?\d+): closest beacon is at x=(?<beaconX>-?\d+), y=(?<beaconY>-?\d+)/;

function getSensorsAndBeacons(input) {
  const data = input.split("\n").filter(Boolean);
  const sensorsAndBeacons = data.map((line) => {
    const match = line.match(DATA_STRUCTURE);
    if (!match) {
      throw new Error(`Invalid input line: ${line}`);
    }

    const sensorX = Number.parseInt(match.groups.sensorX, 10);
    const sensorY = Number.parseInt(match.groups.sensorY, 10);
    const beaconX = Number.parseInt(match.groups.beaconX, 10);
    const beaconY = Number.parseInt(match.groups.beaconY, 10);

    return {
      sensorX,
      sensorY,
      beaconX,
      beaconY,
      distance: getManhattanDistance(sensorX, sensorY, beaconX, beaconY),
    };
  });

  return sensorsAndBeacons;
}

function getManhattanDistance(x1, y1, x2, y2) {
  return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

function getCoveredSegmentInRow(instance, rowY) {
  const verticalDistance = Math.abs(instance.sensorY - rowY);
  if (verticalDistance > instance.distance) {
    return null;
  }

  const horizontalReach = instance.distance - verticalDistance;
  return {
    begin: instance.sensorX - horizontalReach,
    end: instance.sensorX + horizontalReach,
  };
}

function mergeSegments(segments) {
  if (segments.length === 0) {
    return [];
  }

  const sorted = [...segments].sort((a, b) => a.begin - b.begin);
  const merged = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = merged[merged.length - 1];

    if (current.begin <= last.end + 1) {
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push(current);
    }
  }

  return merged;
}

async function resolveFirstChallenge(input) {
  const TARGET_ROW_Y = 2_000_000;
  const sensorsAndBeacons = getSensorsAndBeacons(input);

  const coveredSegments = sensorsAndBeacons
    .map((instance) => getCoveredSegmentInRow(instance, TARGET_ROW_Y))
    .filter(Boolean);

  const mergedSegments = mergeSegments(coveredSegments);
  let solution = mergedSegments.reduce(
    (total, segment) => total + (segment.end - segment.begin + 1),
    0,
  );

  const beaconsInTargetRow = new Set(
    sensorsAndBeacons
      .filter((instance) => instance.beaconY === TARGET_ROW_Y)
      .map((instance) => instance.beaconX),
  );

  for (const beaconX of beaconsInTargetRow) {
    const isInsideCoveredSegment = mergedSegments.some(
      (segment) => beaconX >= segment.begin && beaconX <= segment.end,
    );
    if (isInsideCoveredSegment) {
      solution -= 1;
    }
  }

  return solution;
}

async function resolveSecondChallenge(input) {
  const sensorsAndBeacons = getSensorsAndBeacons(input);
  const MIN_COORDINATE = 0;
  const MAX_COORDINATE = 4_000_000;

  for (let rowY = MIN_COORDINATE; rowY <= MAX_COORDINATE; rowY++) {
    const coveredSegments = sensorsAndBeacons
      .map((instance) => getCoveredSegmentInRow(instance, rowY))
      .filter(Boolean)
      .map((segment) => ({
        begin: Math.max(segment.begin, MIN_COORDINATE),
        end: Math.min(segment.end, MAX_COORDINATE),
      }))
      .filter((segment) => segment.begin <= segment.end);

    const mergedSegments = mergeSegments(coveredSegments);
    if (mergedSegments.length === 0) {
      return rowY;
    }

    if (mergedSegments[0].begin > MIN_COORDINATE) {
      return rowY;
    }

    for (let i = 0; i < mergedSegments.length - 1; i++) {
      const current = mergedSegments[i];
      const next = mergedSegments[i + 1];

      if (next.begin > current.end + 1) {
        const beaconX = current.end + 1;
        return beaconX * 4_000_000 + rowY;
      }
    }

    const lastSegment = mergedSegments[mergedSegments.length - 1];
    if (lastSegment.end < MAX_COORDINATE) {
      const beaconX = lastSegment.end + 1;
      return beaconX * 4_000_000 + rowY;
    }
  }

  throw new Error("No distress beacon found in the search space");
}
