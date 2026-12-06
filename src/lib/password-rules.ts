// Règles du mot de passe d'un membre (B-03, B-08, invitation) : une seule définition pour l'affichage
// (PasswordField) et pour la validation côté serveur. Le référentiel ne les fixe pas : décision notée
// dans docs/decisions-agent.md.
export const PASSWORD_MIN_LENGTH = 8;

export type PasswordRuleKey = "minLength" | "uppercase" | "digit";

export const PASSWORD_RULES: readonly { key: PasswordRuleKey; test: (value: string) => boolean }[] =
  [
    { key: "minLength", test: (value) => value.length >= PASSWORD_MIN_LENGTH },
    { key: "uppercase", test: (value) => /\p{Lu}/u.test(value) },
    { key: "digit", test: (value) => /\d/.test(value) },
  ];

export function passwordRuleResults(value: string): Record<PasswordRuleKey, boolean> {
  return {
    minLength: PASSWORD_RULES[0].test(value),
    uppercase: PASSWORD_RULES[1].test(value),
    digit: PASSWORD_RULES[2].test(value),
  };
}

export function isStrongPassword(value: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(value));
}
