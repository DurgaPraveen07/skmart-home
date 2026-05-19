"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const device_controller_1 = require("../controllers/device.controller");
const auth_1 = require("../middlewares/auth");
const router = express_1.default.Router();
router.use(auth_1.protect);
router.route('/').post(device_controller_1.createDevice).get(device_controller_1.getDevices);
router.route('/:id').put(device_controller_1.updateDevice).delete(device_controller_1.deleteDevice);
exports.default = router;
