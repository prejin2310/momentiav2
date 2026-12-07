// Keep core no-unused-vars effective for JSX with the installed ESLint 10.
export const jsxUsesVars = {
  meta: { type: "problem", schema: [] },
  create(context) {
    return {
      JSXOpeningElement(node) {
        let name = node.name;
        while (name.type === "JSXMemberExpression") name = name.object;
        if (name.type === "JSXIdentifier" && /^[A-Z_$]/.test(name.name)) {
          context.sourceCode.markVariableAsUsed(name.name, node);
        }
      },
    };
  },
};
