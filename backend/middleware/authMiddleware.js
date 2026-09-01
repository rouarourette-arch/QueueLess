import jwt from "jsonwebtoken";
import { User } from "../models/index.js";

export const authMiddleware = async (req, res, next) => {
  try {
    console.log("=== AUTH MIDDLEWARE ===");
    console.log("Cookies:", req.cookies);

    const token = req.cookies?.token;

    if (!token) {
      console.log("❌ No token");
      return res.status(401).json({
        success: false,
        message: "Authentication required. No token provided.",
      });
    }

    console.log("✅ Token exists");

    if (!process.env.JWT_SECRET) {
      console.log("❌ JWT_SECRET is missing");
      return res.status(500).json({
        success: false,
        message: "JWT_SECRET is not configured",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("✅ JWT valid:", decoded);
    } catch (jwtError) {
      console.log("❌ JWT verification failed:", jwtError.message);

      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    const user = await User.findByPk(decoded.id);

    if (!user) {
      console.log("❌ User not found:", decoded.id);

      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    console.log("✅ User found:", user.email);

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      branchId: user.branchId,
    };

    next();
  } catch (error) {
    console.error("❌ Auth middleware error:", error);

    return res.status(401).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};