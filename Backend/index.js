// make express app
// attach port to it
import "dotenv/config"; // reads the .env file and fills process.env
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]); // same as my previous project (helps MongoDB Atlas links)
import express, { json } from "express";
import cors from "cors";
import connectToDb from "./src/connectToDb/connectToDb.js";
import userRouter from "./src/routes/userRouter.js";
import groupRouter from "./src/routes/groupRouter.js";
import expenseRouter from "./src/routes/expenseRouter.js";
import settlementRouter from "./src/routes/settlementRouter.js";
import contactRouter from "./src/routes/contactRouter.js";
import { errorMiddleware } from "./src/middleware/errorMiddleware.js";

let app = express();
const port = process.env.PORT || 8000;

app.listen(port, () => {
  console.log(`<---- Application is listening at ${port} ---->`);
  connectToDb();
});

app.use(cors());
app.use(json()); //make our system capable to take json data , always place it at top

app.use("/user", userRouter);
app.use("/group", groupRouter);
app.use("/expense", expenseRouter);
app.use("/settlement", settlementRouter);
app.use("/contact", contactRouter);

// error middleware must be placed AFTER all routes
app.use(errorMiddleware);
