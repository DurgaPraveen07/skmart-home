"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const automation_controller_1 = require("../controllers/automation.controller");
const auth_1 = require("../middlewares/auth");
const router = express_1.default.Router();
router.use(auth_1.protect);
router.route('/')
    .get(automation_controller_1.getAutomations)
    .post(automation_controller_1.createAutomation);
router.route('/:id')
    .put(automation_controller_1.updateAutomation)
    .delete(automation_controller_1.deleteAutomation);
router.post('/:id/trigger', automation_controller_1.triggerAutomation);
exports.default = router;
