"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePassword = exports.resetPassword = exports.forgotPassword = exports.getProfile = exports.loginUser = exports.registerUser = void 0;
const crypto_1 = __importDefault(require("crypto"));
const User_1 = __importDefault(require("../models/User"));
const jwt_1 = require("../utils/jwt");
const uuid_1 = require("uuid");
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const userExists = await User_1.default.findOne({ email });
        if (userExists) {
            res.status(400).json({ message: 'User already exists' });
            return;
        }
        const appKey = `sk_live_${(0, uuid_1.v4)().replace(/-/g, '')}`;
        const appSecret = `sec_${(0, uuid_1.v4)().replace(/-/g, '')}`;
        const user = await User_1.default.create({ name, email, password, appKey, appSecret });
        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                appKey: user.appKey,
                appSecret: user.appSecret,
                token: (0, jwt_1.generateToken)(user._id.toString()),
            });
        }
        else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.registerUser = registerUser;
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User_1.default.findOne({ email });
        // @ts-ignore
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                appKey: user.appKey,
                appSecret: user.appSecret,
                token: (0, jwt_1.generateToken)(user._id.toString()),
            });
        }
        else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.loginUser = loginUser;
const getProfile = async (req, res) => {
    try {
        // @ts-ignore
        const user = req.user;
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getProfile = getProfile;
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User_1.default.findOne({ email });
        if (!user) {
            // Don't reveal if email exists
            res.json({ message: 'If this email exists, a reset link was sent.' });
            return;
        }
        // Generate reset token
        const resetToken = crypto_1.default.randomBytes(32).toString('hex');
        const resetTokenHash = crypto_1.default.createHash('sha256').update(resetToken).digest('hex');
        // @ts-ignore
        user.passwordResetToken = resetTokenHash;
        // @ts-ignore
        user.passwordResetExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 min
        await user.save({ validateBeforeSave: false });
        // In production: send email with `resetToken` (plaintext)
        // For now, return it directly (dev mode)
        res.json({
            message: 'Password reset token generated (dev mode)',
            resetToken, // Remove in production — send via email
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        if (!token || !newPassword) {
            res.status(400).json({ message: 'Token and new password required' });
            return;
        }
        const tokenHash = crypto_1.default.createHash('sha256').update(token).digest('hex');
        const user = await User_1.default.findOne({
            // @ts-ignore
            passwordResetToken: tokenHash,
            // @ts-ignore
            passwordResetExpiry: { $gt: new Date() },
        });
        if (!user) {
            res.status(400).json({ message: 'Invalid or expired reset token' });
            return;
        }
        user.password = newPassword;
        // @ts-ignore
        user.passwordResetToken = undefined;
        // @ts-ignore
        user.passwordResetExpiry = undefined;
        await user.save();
        res.json({ message: 'Password reset successful' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.resetPassword = resetPassword;
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        // @ts-ignore
        const userId = req.user._id;
        const user = await User_1.default.findById(userId);
        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        // @ts-ignore
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            res.status(401).json({ message: 'Current password is incorrect' });
            return;
        }
        user.password = newPassword;
        await user.save();
        res.json({ message: 'Password changed successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.changePassword = changePassword;
