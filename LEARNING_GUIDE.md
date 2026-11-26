# SplitMate learning guide (for your viva / interview)

## 1. Your existing project (Mernstack.zip)
```
Backend/index.js                -> express app, cors, json, routers, port 8000
Backend/src/connectToDb         -> mongoose.connect
Backend/src/schema/*Schema.js   -> Schema({...}) with required messages
Backend/src/schema/model.js     -> model("books", bookSchema) exports
Backend/src/controller          -> expressAsyncHandler(async (req,res)=>{ ... res.status().json({success,message,result}) })
Backend/src/routes              -> Router().route("/").post().get(), route("/:id").get().patch().delete()
frontend/main.jsx -> BrowserRouter -> App.jsx -> Navbar.jsx + NavRoute.jsx (<Routes>)
frontend/src/component          -> CreateForm (useState + axios POST), ReadAll (useEffect + GET), ReadSpecific (useParams), UpdateForm (PATCH)
```
## 2. SplitMate reuses the same patterns
Same folders, same `{success, message, result}` JSON, same axios `axios({url, method, data})`, same Navbar/NavRoute at the frontend root.
New things (and why): `authMiddleware` (JWT), `errorMiddleware` (one place for errors), `utils/balanceCalc.js` (all money maths),
`utils/groupHelper.js` (member check used by every controller), `utils/throwError.js`, `config.js` (API url, token header, money formatting), `ProtectedRoute.jsx`.

## 3. Database relationships
```
User 1---* Group.members (array of user ids)      Group.createdBy -> User
Group 1---* Expense (groupId)   Expense.paidBy -> User   Expense.splitBetween -> [User]
Group 1---* Settlement (groupId)   Settlement.paidBy / paidTo -> User
```
Balances are NOT stored. They are calculated from expenses + settlements each time, so edit/delete always stay correct.

## 4. Flow
Signup/Login -> token in localStorage -> Dashboard -> open Group -> add Expense -> Balance updates -> Record Settlement -> Balance updates.
Every request: axios (token in header) -> authMiddleware (req.userId) -> controller -> getGroupForMember (403 if not member) -> Mongoose -> JSON.

## 5. The maths (explain this in the viva)
Money is stored in **paisa** (whole numbers). `0.1 + 0.2` is `0.30000000000000004` in JS, but `10 + 20` is exactly `30`.

**Equal split.** 1000 paisa between 3 people: base = floor(1000/3) = 333, leftover = 1000 % 3 = 1.
The first person gets 334, others 333. Total is exactly 1000, nothing is lost.

**Balance** = paid - share + sent - received
- A pays NPR 3000 dinner, A/B/C share: A = 3000-1000 = **+2000**, B = **-1000**, C = **-1000**.
- B pays A NPR 1000 (settlement): B = -1000 + 1000 = **0**, A = 2000 - 1000 = **+1000**.
- All balances always add up to 0 (the test checks this).

**Settlement limit.** Amount must be <= min(what payer owes, what receiver is owed). Using each person's net balance keeps it simple.
**Expense edit/delete** just changes the expense; since balances are recalculated from ALL expenses, they update by themselves.

## 6. File purposes (short)
- `userController`: signup (validate, duplicate email, bcrypt.hash, JWT), login (bcrypt.compare, JWT)
- `authMiddleware`: reads `req.headers.authorization`, jwt.verify, sets `req.userId`
- `groupController`: create / list / read / addMember / leave / balances
- `expenseController`: `checkExpenseData` validates once for create + update
- `settlementController`: validates members, amount, and the limit
- Frontend: `Login/Signup` (useState + axios + localStorage), `Dashboard` + `ReadGroup` (props), `GroupDetails` (holds `refresh` state), `Balance`, `ReadExpense`, `Settlement` (useEffect re-runs when `refresh` changes), `CreateExpense` (checkbox list + live split preview)

## 7. Exercises
1. Change the extra-paisa rule so the leftover goes to the payer first. Which function changes? Update the test.
2. Add a "Total I paid" line on the Dashboard. Which file and which data do you need?
3. Add a `GET /group/:id/summary` route with the expense count. List the files you must touch (schema? controller? router? index?).
4. What happens if you remove `authMiddleware` from `groupRouter`? Try it and read the error.
5. Why do we check `splitBetween` members on the backend when the form already only shows members?

## 8. Viva questions
- Why bcrypt instead of storing passwords? What does the 10 mean? Why the same error for wrong email and wrong password?
- What is in a JWT? Where is it stored here and what is the risk of localStorage?
- Why store paisa as integers? Why not store balances in the database?
- `req.body` vs `req.params` vs `req.headers`: one example of each from this project.
- Why must `/expense/recent` come before `/expense/:id`?
- What does `populate` do? What does `expressAsyncHandler` do? What does `next()` do in a middleware?
- Why does the backend validate even though the frontend validates?
- Why is there no delete for settlements?

## 9. Common mistakes
- Forgetting `app.use(json())` -> `req.body` is undefined.
- Sending rupees but reading paisa (responses are in paisa, forms send rupees).
- `.env` not created -> "secretOrPrivateKey must have a value" / mongoose connect error.
- Forgetting `headers: authHeader()` -> 401 "Please login first".
- Missing dependency array `[]` in `useEffect` -> endless requests (your ReadAll calls `getData()` in render, don't copy that).

## 10. Your 10-day plan, mapped to the finished code
Day 1 this guide / schemas | Day 2 index.js, connectToDb, userSchema, signup | Day 3 login, bcrypt, JWT, authMiddleware |
Day 4 groupController + groupRouter | Day 5 expenseSchema + expenseController | Day 6 balanceCalc.js (+ `npm test`) |
Day 7 settlementController | Day 8 Login/Signup/Dashboard/Group/Expense components | Day 9 axios wiring, category filter, testing |
Day 10 bug fixes, README, deploy. Read one day's files at a time and re-type them yourself.
