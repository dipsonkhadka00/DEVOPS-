import mongoose from "mongoose";

// the database link is secret, so it lives in .env (never inside the code)
const connectToDb = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to db");
};

export default connectToDb;
