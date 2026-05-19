"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const scene_controller_1 = require("../controllers/scene.controller");
const auth_1 = require("../middlewares/auth");
const router = express_1.default.Router();
router.use(auth_1.protect);
router.route('/')
    .get(scene_controller_1.getScenes)
    .post(scene_controller_1.createScene);
router.route('/:id')
    .put(scene_controller_1.updateScene)
    .delete(scene_controller_1.deleteScene);
router.post('/:id/activate', scene_controller_1.activateScene);
exports.default = router;
