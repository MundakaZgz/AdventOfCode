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

const prepareMonkeys = (data, monkeys, rounds) => {
  let foundItems;
  let foundOperation;
  let foundDivisibleBy;
  let foundMonkeyToIfTrue;
  let foundmonkeyToIfFalse;
  let id = 0;

  data.forEach((line) => {
    if (line.startsWith("  Starting items:")) {
      foundItems = line
        .substring(line.indexOf(":") + 1)
        .split(",")
        .map((x) => Number(x));
    }
    if (line.startsWith("  Operation:")) {
      foundOperation = new Function(
        "old",
        `return ${line.substring(line.indexOf("=") + 1)}`,
      );
    }
    if (line.startsWith("  Test:")) {
      foundDivisibleBy = Number(line.split(" ").at(-1));
    }
    if (line.startsWith("    If true:")) {
      foundMonkeyToIfTrue = Number(line.split(" ").at(-1));
    }
    if (line.startsWith("    If false:")) {
      foundmonkeyToIfFalse = Number(line.split(" ").at(-1));
      monkeys.push(
        new Monkey(
          id,
          foundItems,
          foundOperation,
          foundDivisibleBy,
          foundMonkeyToIfTrue,
          foundmonkeyToIfFalse,
        ),
      );
      id++;
    }
  });

  for (let round = 0; round < rounds; round++) {
    monkeys.map((x) => x.play(monkeys));
  }

  // const times = monkeys.map((x) => x.itemsInspected).sort((a, b) => b - a);

  // console.log(`The product of the most inspected is ${times[0] * times[1]}`);
};

class Monkey {
  constructor(
    id,
    list,
    operation,
    divisibleBy,
    monkeyToIFTrue,
    monkeyToIfFalse,
  ) {
    this.id = id;
    this.list = list;
    this.operation = operation;
    this.divisibleBy = divisibleBy;
    this.monkeyToIFTrue = monkeyToIFTrue;
    this.monkeyToIfFalse = monkeyToIfFalse;
    this.itemsInspected = 0;
  }

  sendTo = (item) =>
    item % this.divisibleBy === 0 ? this.monkeyToIFTrue : this.monkeyToIfFalse;

  play = (monkeys) => {
    const numberOfItems = this.list.length;
    for (let index = 0; index < numberOfItems; index++) {
      let item = this.list.shift();
      item = this.operation(item);
      item = Math.floor(item / 3);
      monkeys[this.sendTo(item)].list.push(item);
      this.itemsInspected++;
    }
  };
}

async function resolveFirstChallenge(input) {
  const data = input.split(/\r?\n/);
  const monkeys = [];
  const rounds = 20;

  prepareMonkeys(data, monkeys);

  for (let round = 0; round < rounds; round++) {
    monkeys.forEach((monkey) => {
      monkey.play(monkeys);
    });
  }

  const times = monkeys.map((x) => x.itemsInspected).sort((a, b) => b - a);

  return times[0] * times[1];
}

const getLCM = (divisors) => {
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  let lcm = 1;

  for (const divisor of divisors) {
    lcm = (lcm * divisor) / gcd(lcm, divisor);
  }

  return lcm;
};

class UpgradedMonkey {
  constructor(
    id,
    list,
    operation,
    divisibleBy,
    monkeyToIFTrue,
    monkeyToIfFalse,
  ) {
    this.id = id;
    this.list = list;
    this.operation = operation;
    this.divisibleBy = divisibleBy;
    this.monkeyToIFTrue = monkeyToIFTrue;
    this.monkeyToIfFalse = monkeyToIfFalse;
    this.itemsInspected = 0;
  }

  sendTo = (item) =>
    item % this.divisibleBy === 0 ? this.monkeyToIFTrue : this.monkeyToIfFalse;

  play = (monkeys) => {
    const numberOfItems = this.list.length;
    const lcm = getLCM(monkeys.map((x) => x.divisibleBy));
    for (let index = 0; index < numberOfItems; index++) {
      let item = this.list.shift();
      item = this.operation(item);
      item %= lcm;
      monkeys[this.sendTo(item)].list.push(item);
      this.itemsInspected++;
    }
  };
}

const prepareUpgradedMonkeys = (data, monkeys, rounds) => {
  let foundItems;
  let foundOperation;
  let foundDivisibleBy;
  let foundMonkeyToIfTrue;
  let foundmonkeyToIfFalse;
  let id = 0;

  data.forEach((line) => {
    if (line.startsWith("  Starting items:")) {
      foundItems = line
        .substring(line.indexOf(":") + 1)
        .split(",")
        .map((x) => Number(x));
    }
    if (line.startsWith("  Operation:")) {
      foundOperation = new Function(
        "old",
        `return ${line.substring(line.indexOf("=") + 1)}`,
      );
    }
    if (line.startsWith("  Test:")) {
      foundDivisibleBy = Number(line.match(/ {2}Test: divisible by (\d+)/)[1]);
    }
    if (line.startsWith("    If true:")) {
      foundMonkeyToIfTrue = Number(
        line.match(/ {4}If true: throw to monkey (\d+)/)[1],
      );
    }
    if (line.startsWith("    If false:")) {
      foundmonkeyToIfFalse = Number(
        line.match(/ {4}If false: throw to monkey (\d+)/)[1],
      );
      monkeys.push(
        new UpgradedMonkey(
          id,
          foundItems,
          foundOperation,
          foundDivisibleBy,
          foundMonkeyToIfTrue,
          foundmonkeyToIfFalse,
        ),
      );
      id++;
    }
  });

  for (let round = 0; round < rounds; round++) {
    monkeys.map((x) => x.play(monkeys));
  }

  // const times = monkeys.map((x) => x.itemsInspected).sort((a, b) => b - a);

  // console.log(`The product of the most inspected is ${times[0] * times[1]}`);
};

async function resolveSecondChallenge(input) {
  const data = input.split(/\r?\n/);
  const monkeys = [];
  const rounds = 10_000;

  prepareUpgradedMonkeys(data, monkeys, rounds);

  const times = monkeys.map((x) => x.itemsInspected).sort((a, b) => b - a);

  return times[0] * times[1];
}
