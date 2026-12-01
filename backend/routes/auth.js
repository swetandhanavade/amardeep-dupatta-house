
import { Router } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();

// ================= TOKEN =================

const makeToken = (user) =>
  jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

// ================= SAFE USER =================

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role
});

// ================= REGISTER =================

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      phone
    });

    return res.status(201).json({
      token: makeToken(user),
      user: safeUser(user)
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      message: "Could not create account."
    });
  }
});

// ================= LOGIN =================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: String(email || "").trim().toLowerCase()
    });

    if (
      !user ||
      !(await user.comparePassword(password || ""))
    ) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    return res.json({
      token: makeToken(user),
      user: safeUser(user)
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Login failed."
    });
  }
});

// ================= GET CURRENT USER =================

router.get("/me", protect, (req, res) => {
  return res.json({
    user: safeUser(req.user)
  });
});

// ================= UPDATE PROFILE =================

router.patch("/profile", protect, async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        message: "Name and email are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const duplicate = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id }
    });

    if (duplicate) {
      return res.status(409).json({
        message: "This email is already used by another account."
      });
    }

    const updates = {
      name: name.trim(),
      email: normalizedEmail,
      phone: phone || ""
    };

    if (req.user.email !== normalizedEmail) {
      updates.$addToSet = {
        previousEmails: req.user.email
      };
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    return res.json({
      message: "Profile updated successfully.",
      user: safeUser(user)
    });

  } catch (error) {
    console.error("PROFILE ERROR:", error);

    return res.status(400).json({
      message: "Could not update profile."
    });
  }
});

// ================= CHANGE PASSWORD =================

router.patch("/change-password", protect, async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Please enter your current and new password."
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters."
      });
    }

    if (
      confirmPassword !== undefined &&
      newPassword !== confirmPassword
    ) {
      return res.status(400).json({
        message: "New passwords do not match."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const passwordMatch = await user.comparePassword(
      currentPassword
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Your current password is incorrect."
      });
    }

    const samePassword = await user.comparePassword(
      newPassword
    );

    if (samePassword) {
      return res.status(400).json({
        message: "New password must be different from current password."
      });
    }

    user.password = newPassword;

    await user.save();

    return res.json({
      success: true,
      message: "Password changed successfully."
    });

  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    return res.status(500).json({
      message: "Unable to change password. Please try again."
    });
  }
});

// ================= GET ALL CUSTOMERS (ADMIN) =================

router.get("/customers", protect, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin access required."
      });
    }

    const customers = await User.find({
      role: "customer"
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.json({ customers });

  } catch (error) {
    console.error("CUSTOMERS ERROR:", error);

    return res.status(500).json({
      message: "Could not load customers."
    });
  }
});

// ================= CUSTOMER DETAILS (ADMIN) =================

router.get("/customers/:id", protect, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin access required."
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid customer ID."
      });
    }

    const customer = await User.findOne({
      _id: req.params.id,
      role: "customer"
    }).select("-password");

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found."
      });
    }

    const Order = (await import("../models/Order.js")).default;

    const orders = await Order.find({
      email: {
        $in: [
          customer.email,
          ...(customer.previousEmails || [])
        ]
      }
    }).sort({ createdAt: -1 });

    return res.json({
      customer,
      orders
    });

  } catch (error) {
    console.error("CUSTOMER DETAILS ERROR:", error);

    return res.status(500).json({
      message: "Could not load customer details."
    });
  }
});

// ================= DELETE CUSTOMER (ADMIN) =================

router.delete("/customers/:id", protect, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin access required."
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid customer ID."
      });
    }

    const customer = await User.findOne({
      _id: req.params.id,
      role: "customer"
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found."
      });
    }

    await User.findByIdAndDelete(customer._id);

    return res.json({
      success: true,
      message: "Customer deleted successfully."
    });

  } catch (error) {
    console.error("DELETE CUSTOMER ERROR:", error);

    return res.status(500).json({
      message: "Could not delete customer."
    });
  }
});

export default router;
