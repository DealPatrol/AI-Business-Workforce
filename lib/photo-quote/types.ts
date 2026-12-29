export const LINE_KINDS = ['labor', 'materials', 'other'] as const;
export type LineKind = (typeof LINE_KINDS)[number];

export interface FieldLineInput {
  kind: LineKind;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  shoppingUrl?: string | null;
}

export interface FieldPhaseInput {
  name: string;
  description: string;
  durationDays: number | null;
}
