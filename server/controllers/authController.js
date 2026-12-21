const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const COOKIE_NAME = "token";

const setAuthCookie = (res, user) => {
  const token = jwt.sign(
    { userId: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });
};

const getPublicUser = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};

const isObjectBody = (body) =>
  Boolean(body && typeof body === "object" && !Array.isArray(body));

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const register = async (req, res) => {
  try {
    if (!isObjectBody(req.body)) {
      return res.status(400).json({ message: "A registration request body is required." });
    }

    const { name, email, password, role = "user" } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !normalizedEmail ||
      !isValidEmail(normalizedEmail) ||
      typeof password !== "string" ||
      password.length < 12 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        message:
          "Provide a name, valid email, and password of at least 12 characters (maximum 72 UTF-8 bytes).",
      });
    }

    if (!["user", "provider"].includes(role)) {
      return res.status(400).json({
        message: "Only user and provider registration is allowed.",
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "Email already registered." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
    });

    setAuthCookie(res, user);
    return res.status(201).json({
      message: "Registration successful.",
      user: getPublicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already registered." });
    }

    console.error("Registration error:", error.message);
    return res.status(500).json({ message: "Server error." });
  }
};

const login = async (req, res) => {
  try {
    if (!isObjectBody(req.body)) {
      return res.status(400).json({ message: "A login request body is required." });
    }

    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+passwordHash");

    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    setAuthCookie(res, user);
    return res.status(200).json({
      message: "Login successful.",
      user: getPublicUser(user),
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Server error." });
  }
};

const logout = (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });

  return res.status(200).json({ message: "Logout successful." });
};

const getCurrentUser = (req, res) => {
  return res.status(200).json({ user: getPublicUser(req.user) });
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
};
