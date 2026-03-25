function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function deepEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) {
    return true;
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((value, index) => deepEqual(value, right[index]))
    );
  }

  if (isPlainObject(left) && isPlainObject(right)) {
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);

    return (
      leftKeys.length === rightKeys.length &&
      leftKeys.every((key) => key in right && deepEqual(left[key], right[key]))
    );
  }

  return false;
}

function stringifyReplacer(_key: string, value: unknown) {
  if (typeof value === 'bigint') {
    return `${value.toString()}n`;
  }

  return value;
}

export function prettyPrint(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
    return String(value);
  }

  const stringified = JSON.stringify(value, stringifyReplacer, 2);
  return stringified ?? String(value);
}

export function inlineValue(value: unknown, maxLength = 72): string {
  const raw =
    typeof value === 'string'
      ? JSON.stringify(value)
      : JSON.stringify(value, stringifyReplacer) ?? String(value);

  if (raw.length <= maxLength) {
    return raw;
  }

  return `${raw.slice(0, maxLength - 1)}…`;
}

export function formatFunctionCall(name: string, args: unknown[]): string {
  return `${name}(${args.map((arg) => inlineValue(arg, 28)).join(', ')})`;
}
