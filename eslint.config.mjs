import globals from "globals";
import pluginJs from "@eslint/js";
import react from "eslint-plugin-react";

const customGlobals = {
  ...globals.browser,
  module: 'readonly',
};

export default [
  {
    files: ["**/*.{js,jsx,mjs}"],
    languageOptions: {
      globals: customGlobals,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    ...pluginJs.configs.recommended,
    files: ["**/*.{js,jsx,mjs}"],
    plugins: { react },
    rules: {
      ...react.configs.recommended.rules,
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",
    },
    settings: { react: { version: "detect" } },
  },
];