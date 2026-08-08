import config from "../config/config.js";
import jwt from "jsonwebtoken";
import User from "../db/models/user.model.js";

const isAuthenticate = async (req, res, next) => {
  try {
    const excludedPaths = [
      "/api/v1/user/login",
      "/api/v1/user/register",
      "/public",
    ];
    if (excludedPaths.includes(req.path)) {
      return next();
    }
    const token =
      req.cookies?.token || req.headers?.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Access denied", success: false });
    }

    const decoded = jwt.verify(token, config.jwtSecret);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res
        .status(401)
        .json({ message: "Invalid Access Token", success: false });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid Access Token", success: false });
  }
};

export default isAuthenticate;
