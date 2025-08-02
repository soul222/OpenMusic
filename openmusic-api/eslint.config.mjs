import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: {
      globals: globals.node,
      sourceType: "commonjs",
    },
    rules: {
      "no-unused-vars": ["warn"],
      "eqeqeq": ["error", "always"],
      "semi": ["error", "always"], 
      "quotes": ["error", "single"],
      "no-console": ["warn"],
    },
  },
]);
