type Rule = { required?: boolean; maxLength?: number; allowed?: readonly string[] };
const rules = new WeakMap<object, Map<string, Rule>>();

function propertyRule(update: (rule: Rule) => void): PropertyDecorator {
  return (target, propertyKey) => {
    const key = String(propertyKey);
    let fields = rules.get(target);
    if (!fields) { fields = new Map(); rules.set(target, fields); }
    const rule = fields.get(key) ?? {};
    update(rule);
    fields.set(key, rule);
  };
}

export function Required(): PropertyDecorator {
  return propertyRule((rule) => { rule.required = true; });
}
export function MaxLength(max: number): PropertyDecorator {
  return propertyRule((rule) => { rule.maxLength = max; });
}
export function IsIn(allowed: readonly string[]): PropertyDecorator {
  return propertyRule((rule) => { rule.allowed = allowed; });
}

export function validate(obj: object): string[] {
  const errors: string[] = [];
  let prototype: object | null = Object.getPrototypeOf(obj) as object | null;
  while (prototype && prototype !== Object.prototype) {
    for (const [field, rule] of rules.get(prototype) ?? []) {
      const value = (obj as Record<string, unknown>)[field];
      if (rule.required && (value === null || value === undefined || (typeof value === "string" && !value.trim()))) {
        errors.push(`${field}: поле обов'язкове`);
      }
      if (rule.maxLength !== undefined && typeof value === "string" && value.length > rule.maxLength) {
        errors.push(`${field}: довжина не більше ${rule.maxLength} символів`);
      }
      if (rule.allowed && value !== undefined && !rule.allowed.includes(String(value))) {
        errors.push(`${field}: допустимі значення: ${rule.allowed.join(", ")}`);
      }
    }
    prototype = Object.getPrototypeOf(prototype) as object | null;
  }
  return errors;
}
