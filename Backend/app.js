// import express from "express";
// import path from "path";
// import cookieParser from "cookie-parser";
// import logger from "morgan";
// import expressSession from "express-session";
// import passport from "passport";

// var createError = require("http-errors");
// var userRouter = require("./routes/users");

// var app = express();

// app.set("views", path.join(__dirname, "views"));
// app.set("view engine", "ejs");

// app.use(
//   expressSession({
//     resave: false,
//     saveUninitialized: true,
//     secret: "hey hey hey",
//   }),
// );

// app.use(passport.initialize());
// app.use(passport.session());
// passport.serializeUser(userRouter.serializeUser());
// passport.deserializeUser(userRouter.deserializeUser());

// app.use(logger("dev"));
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));

import express, { urlencoded } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./config/config.js";
import connectDB from "./db/db.js";
import isAuthenticate from "./middlewares/authentication.middleware.js";
import userRouter from "./routes/users.js";
const app = express();

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Server is running",
    status: "success",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    message: "Server is running",
    status: "success",
  });
});

app.use(express.json());
app.use(urlencoded({ extended: true }));

app.use(cookieParser());

const corsOptions = {
  origin: process.env.ALLOWED_ORIGIN,
  credentials: true,
};

app.use(cors(corsOptions));
app.use(isAuthenticate);

app.use("/api/v1/user", userRouter);
app.listen(config.port, () => {
  connectDB(); // Connect to the database when the server starts
  console.log(`Server is running on port ${config.port}`);
});
