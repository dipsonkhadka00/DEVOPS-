// All money maths of SplitMate lives in this file.
// There is NO database code here, so every function is easy to test.
//
// RULE: money is always a whole number of PAISA (1 NPR = 100 paisa).
// Whole numbers do not have the 0.1 + 0.2 = 0.30000000000000004 problem.

// "1000.50" (rupees) -> 100050 (paisa). Returns null when the text is not valid money.
export const toPaisa = (value) => {
  const text = String(value).trim();
  // digits only, optionally a dot followed by 1 or 2 digits
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return null;
  }
  return Math.round(Number(text) * 100);
};

// Equal split. Example: 1000 paisa between 3 people -> 334, 333, 333
// (the leftover paisa is given one by one to the first people in the list)
export const splitEqually = (amount, memberIds) => {
  const count = memberIds.length;
  const baseShare = Math.floor(amount / count); // 1000 / 3 = 333
  const leftover = amount % count; // 1000 % 3 = 1

  return memberIds.map((id, index) => {
    return {
      userId: String(id),
      share: index < leftover ? baseShare + 1 : baseShare,
    };
  });
};

// gives us the record of one person, creates it if it does not exist yet
const getPerson = (people, id) => {
  const key = String(id);
  if (!people[key]) {
    people[key] = { paid: 0, share: 0, sent: 0, received: 0, balance: 0 };
  }
  return people[key];
};

// balance = paid - share + sent - received
//   paid      : total of the expenses this person paid
//   share     : total of this person's equal shares in all expenses
//   sent      : settlements this person paid to someone
//   received  : settlements this person got from someone
// positive balance -> should receive money, negative -> owes money
export const calculateBalances = (expenses, settlements, memberIds = []) => {
  const people = {};

  // make sure every current member appears, even with no expenses
  memberIds.forEach((id) => getPerson(people, id));

  // we always loop over ALL expenses, never only the latest one
  for (const expense of expenses) {
    getPerson(people, expense.paidBy).paid += expense.amount;

    const shares = splitEqually(expense.amount, expense.splitBetween);
    for (const item of shares) {
      getPerson(people, item.userId).share += item.share;
    }
  }

  for (const settlement of settlements) {
    getPerson(people, settlement.paidBy).sent += settlement.amount;
    getPerson(people, settlement.paidTo).received += settlement.amount;
  }

  for (const id in people) {
    const p = people[id];
    p.balance = p.paid - p.share + p.sent - p.received;
  }

  return people;
};

// "Who should pay whom?" Simple greedy matching of debtors with creditors.
export const suggestPayments = (people) => {
  const debtors = []; // balance below zero
  const creditors = []; // balance above zero

  for (const id in people) {
    if (people[id].balance < 0) debtors.push({ id: id, amount: -people[id].balance });
    if (people[id].balance > 0) creditors.push({ id: id, amount: people[id].balance });
  }

  const payments = [];
  let d = 0;
  let c = 0;
  while (d < debtors.length && c < creditors.length) {
    const amount = Math.min(debtors[d].amount, creditors[c].amount);
    payments.push({ from: debtors[d].id, to: creditors[c].id, amount: amount });

    debtors[d].amount -= amount;
    creditors[c].amount -= amount;
    if (debtors[d].amount === 0) d++;
    if (creditors[c].amount === 0) c++;
  }
  return payments;
};
