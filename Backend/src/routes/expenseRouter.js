import { Router } from "express";
import {
  createExpense,
  deleteExpense,
  readAllMyExpenses,
  readGroupExpenses,
  readRecentExpenses,
  readSpecificExpense,
  updateExpense,
} from "../controller/expenseController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const expenseRouter = Router();
//    "/" = localhost:8000/expense

expenseRouter.use(authMiddleware);

expenseRouter.route("/").post(createExpense);
expenseRouter.route("/group/:groupId").get(readGroupExpenses);
// "/recent" must be written BEFORE "/:id", otherwise express thinks "recent" is an id
expenseRouter.route("/recent").get(readRecentExpenses);
expenseRouter.route("/all").get(readAllMyExpenses); // also before "/:id"
expenseRouter
  .route("/:id")
  .get(readSpecificExpense)
  .patch(updateExpense)
  .delete(deleteExpense);

export default expenseRouter;
