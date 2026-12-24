import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  { ignores: [".next/**", "out/**", "public/**", "next-env.d.ts"] },
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      "react-hooks/exhaustive-deps": "error",
      // New in this version, and the app sets state in effects in many places that work. Do not add more.
      "react-hooks/set-state-in-effect": "warn",
      // `const { [field]: _removed, ...rest }` is how a key is left out.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
];

export default eslintConfig;
