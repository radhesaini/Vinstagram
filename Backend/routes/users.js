import { Router } from "express";
import {
  loginUser,
  getProfile,
  editProfile,
  getUserSuggestions,
  followOrUnfollow,
  logoutUser,
  registerUser,
} from "../controllers/user.controller.js";
import upload from "../middlewares/multer.js";

const userRouter = Router();

userRouter.route("/register").post(registerUser);
userRouter.route("/login").post(loginUser);
userRouter.route("/logout").post(logoutUser);
userRouter.route("/:id/profile").get(getProfile);
userRouter
  .route("/profile/edit")
  .post(upload.single("profilePicture"), editProfile);
userRouter.route("/suggested").get(getUserSuggestions);
userRouter.route("/follow-or-unfollow").post(followOrUnfollow);

export default userRouter;
