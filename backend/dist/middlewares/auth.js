"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminOnly = exports.protect = void 0;
// Re-export all auth middleware from the canonical source
var auth_middleware_1 = require("./auth.middleware");
Object.defineProperty(exports, "protect", { enumerable: true, get: function () { return auth_middleware_1.protect; } });
Object.defineProperty(exports, "adminOnly", { enumerable: true, get: function () { return auth_middleware_1.adminOnly; } });
