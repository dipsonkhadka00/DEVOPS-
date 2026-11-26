// run with:  npm test
// Simple checks of the money maths, no database and no test library needed.
import assert from "node:assert";
import { toPaisa, splitEqually, calculateBalances, suggestPayments } from "./balanceCalc.js";

// 1. rupees -> paisa
assert.strictEqual(toPaisa("3000"), 300000);
assert.strictEqual(toPaisa("10.07"), 1007); // 10.07 * 100 is 1007.0000000000001 in plain JS
assert.strictEqual(toPaisa("10.123"), null); // 3 decimals not allowed
assert.strictEqual(toPaisa("-5"), null);
assert.strictEqual(toPaisa("abc"), null);

// 2. equal split, leftover paisa
assert.deepStrictEqual(splitEqually(1000, ["a", "b", "c"]).map((s) => s.share), [334, 333, 333]);
assert.strictEqual(splitEqually(1000, ["a", "b", "c"]).reduce((t, s) => t + s.share, 0), 1000);

// 3. the example from the project brief: A pays 3000, shared by A, B, C
const dinner = { amount: 300000, paidBy: "A", splitBetween: ["A", "B", "C"] };
let people = calculateBalances([dinner], []);
assert.strictEqual(people.A.balance, 200000); // +2000
assert.strictEqual(people.B.balance, -100000); // -1000
assert.strictEqual(people.C.balance, -100000); // -1000

// 4. B pays A 1000 -> B is clear, A still waits for 1000 from C
people = calculateBalances([dinner], [{ paidBy: "B", paidTo: "A", amount: 100000 }]);
assert.strictEqual(people.B.balance, 0);
assert.strictEqual(people.A.balance, 100000);

// 5. a member who is NOT part of an expense
const taxi = { amount: 20000, paidBy: "B", splitBetween: ["A", "B"] }; // C not included
people = calculateBalances([dinner, taxi], []);
assert.strictEqual(people.C.balance, -100000); // unchanged
assert.strictEqual(people.B.balance, -100000 + 20000 - 10000);

// 6. the total of all balances is always 0
let sum = 0;
for (const id in people) sum += people[id].balance;
assert.strictEqual(sum, 0);

// 7. suggested payments
const payments = suggestPayments(calculateBalances([dinner], []));
assert.deepStrictEqual(payments.map((p) => [p.from, p.to, p.amount]), [
  ["B", "A", 100000],
  ["C", "A", 100000],
]);

console.log("All balance tests passed");
