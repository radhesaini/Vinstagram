import bcrypt from "bcryptjs";
import config from "../config/config.js";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import Cloudinary from "../utils/cloudinary.js";
import cloudinary from "../utils/cloudinary.js";
import User from "../db/models/user.model.js";

export const registerUser = async (req, res) => {
  try {
    const { username, email, password, ...rest } = req.body;
    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "All fields are required", success: false });
    }
    const user = await User.findOne({ email });
    if (user) {
      return res
        .status(400)
        .json({ message: "User already exists", success: false });
    }
    await User.create({
      username,
      email,
      password: await bcrypt.hash(password, 12),
      ...rest,
    });
    res
      .status(201)
      .json({ message: "User registered successfully", success: true });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "All fields are required", success: false });
    }
    let user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ message: "Invalid credentials", success: false });
    }
    const isPasswordMatched = await bcrypt.compare(password, user.password);
    if (!isPasswordMatched) {
      return res
        .status(401)
        .json({ message: "Invalid credentials", success: false });
    }

    const token = createToken({ id: user._id, email: user.email });
    user = {
      _id: user._id,
      username: user.username,
      email: user.email,
      jwt_token: token,
    };

    return res
      .cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 24 * 60 * 60 * 1000, // 1 day
      })
      .json({
        message: "User logged in successfully",
        success: true,
        user: user,
      });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

const createToken = (userData) => {
  return jwt.sign({ ...userData }, config.jwtSecret, {
    expiresIn: "1d",
  });
};

export const logoutUser = (req, res) => {
  try {
    return res.cookie("token", "", { maxAge: 0 }).json({
      message: "User logged out successfully",
      success: true,
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found", success: false });
    }
    return res.json({
      message: "Profile fetched successfully",
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

export const editProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { bio, gender } = req.body;
    const profilePicture = req.file ? req.file.path : undefined;

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found", success: false });
    }
    let cloudResponse;
    if (profilePicture) {
      const fileUri = getDataUri(req.file);
      cloudResponse = await cloudinary.uploader.upload(fileUri);
    }

    if (bio) user.bio = bio;
    if (gender) user.gender = rest.gender;
    if (profilePicture) user.profilePicture = cloudResponse.secure_url;
    await User.save();
    return res.json({
      message: "Profile updated successfully",
      success: true,
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

export const getUserSuggestions = async (req, res) => {
  try {
    const suggestedUsers = await User.find({ _id: { $ne: req.id } }).select(
      "-password",
    );
    if (!suggestedUsers) {
      return res.status(400).json({
        message: "Currently do not have any users",
      });
    }
    return res.status(200).json({
      success: true,
      users: suggestedUsers,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      status: false,
    });
  }
};

export const followOrUnfollow = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const targetUserId = req.body.id;
    if (currentUserId === targetUserId) {
      return res.status(400).json({
        message: "You can not follow/unfollow yourself.",
        success: false,
      });
    } else if (!targetUserId || !currentUserId) {
      return res.status(400).json({
        message: "invalid data",
        success: false,
      });
    }

    const user = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);
    if (!user || !targetUser) {
      return res.status(400).json({
        message: "User not found",
        success: false,
      });
    }

    const isFollowing = user.following.includes(targetUserId);

    // if(isFollowing){
    //   // unfollow
    //   await Promise.all([
    //     User.updateOne({_id: currentUserId}, {$pull: {following: targetUserId}}),
    //     User.updateOne({_id: targetUserId}, {$pull: {followers: currentUserId}})
    //   ])
    // }
    // else{
    //   // follow
    //   await Promise.all([
    //     User.updateOne({_id: currentUserId}, {$push: {following: targetUserId}}),
    //     User.updateOne({_id: targetUserId}, {$push: {followers: currentUserId}})
    //   ])
    const updateOp = isFollowing ? "$pull" : "$addToSet";
    await User.bulkWrite([
      {
        updateOne: {
          filter: { _id: currentUserId },
          update: { [updateOp]: { following: targetUserId } },
        },
      },
      {
        updateOne: {
          filter: { _id: targetUserId },
          update: { [updateOp]: { followers: currentUserId } },
        },
      },
    ]);
    return res.status(200).json({
      message: `You have ${isFollowing ? "followed" : "unfollowed"} to ${user.name} Successfully.`,
      status: true,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      status: false,
    });
  }
};
