import js from "@eslint/js";
import globals from "globals";
import typescript from "typescript-eslint";

export default typescript.config(
    { ignores: ["dist/**", "node_modules/**"] },
    js.configs.recommended,
    ...typescript.configs.recommended,
    {
        languageOptions: { globals: globals.node },
        rules: {
            "no-restricted-syntax": [
                "error",
                { selector: "MemberExpression[optional=true]", message: "Optional chaining is banned; use explicit checks." },
                { selector: "CallExpression[optional=true]", message: "Optional chaining is banned; use explicit checks." },
                { selector: "LogicalExpression[operator='??']", message: "Nullish coalescing is banned; use explicit checks." },
                { selector: "IfStatement > IfStatement.alternate", message: "else if is banned; use guard clauses or switch/case." }
            ],
            "eqeqeq": ["error", "always"],
            "indent": ["error", 4, { SwitchCase: 1 }],
            "quotes": ["error", "double", { avoidEscape: true }],
            "semi": ["error", "always"],
            "comma-dangle": ["error", "never"]
        }
    }
);
