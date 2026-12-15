import { funFacts } from "../data/portfolio";

export type FunFact = (typeof funFacts)[number];

let order: number[] = [];
let last = -1;

/** A random fun fact, without repeats until every fact has been told. */
export function nextFunFact(): FunFact {
  if (!order.length) {
    order = funFacts.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    // Never the same fact twice in a row, also across rounds.
    if (order.length > 1 && order[order.length - 1] === last) [order[0], order[order.length - 1]] = [order[order.length - 1], order[0]];
  }
  last = order.pop()!;
  return funFacts[last];
}
