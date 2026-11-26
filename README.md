# SplitMate

Shared expense app (MERN): groups, equal-split expenses, balances, settlements.

## Run it

Backend
```
cd Backend
npm install
copy .env.example to .env  (then put your own MONGO_URI and JWT_SECRET)
npm start            # http://localhost:8000
npm test             # checks the money maths (no database needed)
```
Frontend
```
cd Frontend
npm install
npm run dev          # http://localhost:5173
```
Optional: Frontend/.env with `VITE_API_URL=http://localhost:8000` (default already).

## API

| Method | URL | What it does |
|---|---|---|
| POST | /user/signup, /user/login | register / login, returns token |
| POST | /group | create group (you become owner + member) |
| GET | /group | my groups (with total expense) |
| GET | /group/:id | one group with members |
| POST | /group/:id/members | owner adds a registered user by email |
| POST | /group/:id/leave | leave group (not owner, balance must be 0) |
| GET | /group/:id/balances | paid / share / balance of every member + suggested payments |
| POST | /expense | add expense |
| GET | /expense/group/:groupId | expenses of a group |
| GET | /expense/recent | latest 5 expenses of my groups (dashboard) |
| GET | /expense/:id | one expense + each person's share |
| PATCH | /expense/:id | edit (creator or group owner) |
| DELETE | /expense/:id | delete (creator or group owner) |
| POST | /settlement | record a payment between two members |
| GET | /settlement/group/:groupId | settlement history |
| GET | /expense/all | every expense of all my groups (Activity page) |
| GET | /settlement/mine | settlements I sent or received (Payments page) |
| GET, PATCH | /user/me | read / update my profile (name) |
| PATCH | /user/password | change my password |
| GET | /user/summary | my balance in every group + payments I should make or get |
| POST | /contact | send a message from the Contact page (public) |

Everything except signup/login needs `Authorization: Bearer <token>`.

### Differences from the brief (and why)
- Added `POST /group/:id/leave` (brief asked for "leave a group").
- Added `GET /expense/recent` (dashboard recent activity).
- Expense has one extra field, `createdBy`, to decide who may edit/delete it.
- No update/delete for settlements on purpose (history is preserved).
- Add and Edit expense share one form component (`CreateExpense.jsx`).

## Pages

| URL | Page | Login needed? |
|---|---|---|
| / | Home (landing page) | no |
| /about | About | no |
| /help | Help and FAQ | no |
| /contact | Contact form (saved in the `contacts` collection) | no |
| /login, /signup | Login, Signup | no |
| /dashboard | Dashboard (groups + recent activity) | yes |
| /activity | All expenses with group / category / search filters | yes |
| /my-balances | What I owe and what I am owed, across all groups | yes |
| /payments | Settlements I sent and received | yes |
| /profile | Change name and password | yes |
| /create-group, /group/:id, /group/:groupId/add-expense, /expense/:id, /expense/:id/edit | Group and expense pages | yes |
| anything else | 404 Not Found | no |
