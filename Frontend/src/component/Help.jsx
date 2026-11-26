import { useState } from "react";
import { Link } from "react-router-dom";

// every question and answer is one object, so adding a new FAQ is just adding one more line
const faqs = [
  {
    question: "How do I add a friend to my group?",
    answer:
      "Open the group and use the add member box. Type the email your friend used to sign up. Your friend must have a SplitMate account first, and only the group owner can add members.",
  },
  {
    question: "How is an expense split?",
    answer:
      "Equally between the members you tick. If the amount does not divide exactly, the extra paisa are given one by one to the first people in the list, so the total is always exact. Example: NPR 10.00 between 3 people = 3.34, 3.33 and 3.33.",
  },
  {
    question: "What does a positive or negative balance mean?",
    answer:
      "Balance = paid - your share + payments you sent - payments you received. A positive (green) balance means the group owes you money. A negative (red) balance means you owe money.",
  },
  {
    question: "How do I settle up?",
    answer:
      "Pay your friend outside the app (cash, bank, wallet), then open the group and record that payment in the Settlement section. The balances update straight away.",
  },
  {
    question: "Can I edit or delete an expense?",
    answer:
      "Yes. The person who added the expense and the group owner can edit or delete it. Balances are recalculated automatically. Settlements cannot be deleted, so the payment history stays safe.",
  },
  {
    question: "Can I leave a group?",
    answer: "Yes, if you are not the owner and your balance in that group is zero.",
  },
  {
    question: "I forgot to record a payment, what now?",
    answer: "Just record it later. Each settlement has its own date, and the balance only depends on the totals.",
  },
];

const Help = () => {
  const [openIndex, setOpenIndex] = useState(null); // which question is open (null = none)

  const toggle = (index) => {
    if (openIndex === index) {
      setOpenIndex(null); // clicking the open one closes it
    } else {
      setOpenIndex(index);
    }
  };

  return (
    <div>
      <h2>Help and FAQ</h2>
      <p className="muted">Click a question to see the answer.</p>

      <div className="card">
        {faqs.map((faq, index) => {
          return (
            <div key={index} className="faq-item">
              <div className="faq-question" onClick={() => toggle(index)}>
                <span>{faq.question}</span>
                <span>{openIndex === index ? "−" : "+"}</span>
              </div>
              {openIndex === index && <p className="faq-answer">{faq.answer}</p>}
            </div>
          );
        })}
      </div>

      <p className="center">
        Still stuck? <Link to="/contact">Send us a message</Link>.
      </p>
    </div>
  );
};

export default Help;
