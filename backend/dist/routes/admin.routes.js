"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const admin_controller_1 = require("../controllers/admin.controller");
const auth_1 = require("../middlewares/auth");
const router = express_1.default.Router();
router.use(auth_1.protect);
router.use(auth_1.adminOnly);
router.get('/stats', admin_controller_1.getStats);
router.get('/users', admin_controller_1.getAllUsers);
router.delete('/users/:id', admin_controller_1.deleteUser);
router.get('/devices', admin_controller_1.getAllDevices);
router.get('/logs', admin_controller_1.getSystemLogs);
exports.default = router;
