const { createDefaultPreset } = require("ts-jest");

/** @type {import("jest").Config} */
module.exports = {
  ...createDefaultPreset({ tsconfig: "<rootDir>/tsconfig.test.json" }),
  testEnvironment: "jsdom",
  testMatch: ["<rootDir>/tests/unit/**/*.test.ts"],
  injectGlobals: false,
};
