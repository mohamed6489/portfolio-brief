export type Answers = Record<string, string>;
export type Draft = { answers: Answers; brands: string[]; cases: string[] };
export type Uploads = Record<string, File[]>;
export type FieldKind = 'text' | 'textarea' | 'email' | 'tel' | 'select' | 'chips' | 'upload' | 'colors';
export type FieldSpec = {
  kind: FieldKind; id: string; label: string; required?: boolean;
  placeholder?: string; hint?: string; options?: string[];
  accept?: string; when?: (a: Answers) => boolean;
};
export type RowSpec = { kind: 'row'; fields: FieldSpec[]; when?: (a: Answers) => boolean };
export type HeadingSpec = { kind: 'heading'; title: string; hint?: string };
export type OptionalSpec = { kind: 'optional'; title: string; hint?: string; items: Spec[] };
export type RepeatSpec = { kind: 'repeat'; repeatType: 'brands' | 'cases'; id: string; index: number; items: Spec[] };
export type AddSpec = { kind: 'add'; repeatType: 'brands' | 'cases' };
export type MetricSpec = { kind: 'metrics'; fields: { label: string; before: FieldSpec; after: FieldSpec }[]; when?: (a: Answers) => boolean };
export type BrandingSpec = { kind: 'branding'; fields: FieldSpec[] };
export type Spec = FieldSpec | RowSpec | HeadingSpec | OptionalSpec | RepeatSpec | AddSpec | MetricSpec | BrandingSpec;
export type Step = { title: string; description: string; items: Spec[] };
export type ActiveField = { id: string; label: string; step: number; field: FieldSpec };
