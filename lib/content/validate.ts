import type { FieldDef, SectionDef } from "./sections";

export class ContentValidationError extends Error {
  constructor(
    message: string,
    public path: string,
  ) {
    super(message);
    this.name = "ContentValidationError";
  }
}

const MAX_LIST_ITEMS = 50;
const DEFAULT_MAX = 2000;

function isSafeUrl(value: string) {
  if (value === "") return true;
  // Allow in-page anchors and site-relative links.
  if (value.startsWith("#") || (value.startsWith("/") && !value.startsWith("//"))) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" || url.protocol === "mailto:" || url.protocol === "tel:";
  } catch {
    return false;
  }
}

function isSafeMediaUrl(value: string) {
  if (value === "") return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Value used when a field is missing from older saved data. */
export function emptyValue(field: FieldDef): unknown {
  switch (field.type) {
    case "select":
      return field.options?.[0]?.value ?? "";
    case "number":
      return 0;
    case "boolean":
      return false;
    case "stringList":
    case "list":
      return [];
    default:
      return "";
  }
}

function validateField(field: FieldDef, value: unknown, path: string): unknown {
  const max = field.maxLength ?? DEFAULT_MAX;
  switch (field.type) {
    case "text":
    case "textarea":
    case "markdown":
    case "url":
    case "image":
    case "media":
    case "select":
    case "date": {
      if (typeof value !== "string") throw new ContentValidationError(`${field.label} must be text`, path);
      let v = field.type === "markdown" ? value.replace(/\r\n/g, "\n").trim() : value.trim();
      if (field.slug) v = toSlug(v);
      if (v.length > max) throw new ContentValidationError(`${field.label} must be at most ${max} characters`, path);
      if (field.type === "url" && !isSafeUrl(v)) {
        throw new ContentValidationError(`${field.label} must be a full https:// URL, a /path or a #anchor`, path);
      }
      if (field.type === "select") {
        const options = field.options ?? [];
        return options.some((o) => o.value === v) ? v : (options[0]?.value ?? "");
      }
      if ((field.type === "image" || field.type === "media") && !isSafeMediaUrl(v)) {
        throw new ContentValidationError(`${field.label} must be an https:// URL or a /path`, path);
      }
      if (field.type === "date" && v !== "" && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)))) {
        throw new ContentValidationError(`${field.label} must be a date (YYYY-MM-DD)`, path);
      }
      return v;
    }
    case "number": {
      const n = typeof value === "string" ? Number(value) : value;
      if (typeof n !== "number" || !Number.isFinite(n) || n < 0) {
        throw new ContentValidationError(`${field.label} must be a number of 0 or more`, path);
      }
      return Math.round(n * 100) / 100;
    }
    case "boolean":
      if (typeof value !== "boolean") throw new ContentValidationError(`${field.label} must be true or false`, path);
      return value;
    case "stringList": {
      if (!Array.isArray(value)) throw new ContentValidationError(`${field.label} must be a list`, path);
      if (value.length > MAX_LIST_ITEMS) throw new ContentValidationError(`${field.label}: too many items`, path);
      return value.map((item, i) => {
        if (typeof item !== "string") throw new ContentValidationError(`${field.label} #${i + 1} must be text`, `${path}[${i}]`);
        const v = item.trim();
        if (v.length > max) throw new ContentValidationError(`${field.label} #${i + 1} is too long`, `${path}[${i}]`);
        return v;
      }).filter((v) => v.length > 0);
    }
    case "list": {
      if (!Array.isArray(value)) throw new ContentValidationError(`${field.label} must be a list`, path);
      if (value.length > MAX_LIST_ITEMS) throw new ContentValidationError(`${field.label}: too many items`, path);
      return value.map((item, i) => validateObject(field.fields ?? [], item, `${path}[${i}]`));
    }
  }
}

export function validateObject(fields: FieldDef[], value: unknown, path: string) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ContentValidationError("Expected an object", path);
  }
  const input = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of fields) {
    // Unknown keys are dropped; keys missing from older saved data get an empty value.
    const raw = field.name in input ? input[field.name] : emptyValue(field);
    out[field.name] = validateField(field, raw, `${path}.${field.name}`);
  }
  return out;
}

/** Validates and normalises a section payload. Throws ContentValidationError. */
export function validateSection(def: SectionDef, data: unknown): unknown {
  if (def.kind === "object") return validateObject(def.fields, data, def.key);

  if (!Array.isArray(data)) throw new ContentValidationError(`${def.title} must be a list`, def.key);
  if (data.length > MAX_LIST_ITEMS) throw new ContentValidationError(`${def.title}: too many items`, def.key);
  const items = data.map((item, i) => validateObject(def.fields, item, `${def.key}[${i}]`));

  const hasId = def.fields.some((f) => f.name === "id");
  if (hasId) {
    const seen = new Set<string>();
    items.forEach((item, i) => {
      const id = String(item.id ?? "");
      if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) {
        throw new ContentValidationError(`Item #${i + 1}: ID may only contain letters, numbers, - and _`, `${def.key}[${i}].id`);
      }
      if (seen.has(id)) throw new ContentValidationError(`Item #${i + 1}: ID “${id}” is used twice`, `${def.key}[${i}].id`);
      seen.add(id);
    });
  }
  return items;
}
