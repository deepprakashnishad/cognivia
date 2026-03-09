/**
 * grading.ts
 *
 * Frontend mirror of cognitive-backend/api/utils/grading.js
 *
 * SINGLE SOURCE OF TRUTH for grade codes used in API requests.
 * All grade values sent to the backend MUST be GradeCode strings.
 * Numeric grade orders are only used internally (e.g. sorting SkillMatrix rows).
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export type GradeStage = 'SCHOOL' | 'UNDERGRAD' | 'POSTGRAD' | 'PROFESSIONAL';

export type GradeCode =
  | 'GRADE_1' | 'GRADE_2' | 'GRADE_3' | 'GRADE_4' | 'GRADE_5'
  | 'GRADE_6' | 'GRADE_7' | 'GRADE_8' | 'GRADE_9' | 'GRADE_10'
  | 'GRADE_11' | 'GRADE_12'
  | 'UNDERGRAD_YEAR_1' | 'UNDERGRAD_YEAR_2' | 'UNDERGRAD_YEAR_3' | 'UNDERGRAD_YEAR_4'
  | 'POSTGRAD_YEAR_1' | 'POSTGRAD_YEAR_2'
  | 'EARLY_PROFESSIONAL' | 'MID_PROFESSIONAL' | 'SENIOR_PROFESSIONAL';

export interface GradeInfo {
  /** Numeric sort order (1-21). Matches gradeRange.min/max in Topic/SkillMatrix. */
  order: number;
  code: GradeCode;
  stage: GradeStage;
  age: string;
  /** Human-readable label, e.g. "Grade 6", "Undergrad Year 1" */
  label: string;
  /** Display name for UI (same as label) */
  displayName: string;
  /** Short label for compact UI, e.g. "G6", "UG1" */
  shortLabel: string;
}

// ─── Registry (must match GRADES in grading.js exactly) ─────────────────────

export const GRADES: GradeInfo[] = [
  { order: 1,  code: 'GRADE_1',           stage: 'SCHOOL',       age: '5-7',   label: 'Grade 1',                 displayName: 'Grade 1',                 shortLabel: 'G1'  },
  { order: 2,  code: 'GRADE_2',           stage: 'SCHOOL',       age: '6-8',   label: 'Grade 2',                 displayName: 'Grade 2',                 shortLabel: 'G2'  },
  { order: 3,  code: 'GRADE_3',           stage: 'SCHOOL',       age: '7-9',   label: 'Grade 3',                 displayName: 'Grade 3',                 shortLabel: 'G3'  },
  { order: 4,  code: 'GRADE_4',           stage: 'SCHOOL',       age: '8-10',  label: 'Grade 4',                 displayName: 'Grade 4',                 shortLabel: 'G4'  },
  { order: 5,  code: 'GRADE_5',           stage: 'SCHOOL',       age: '9-11',  label: 'Grade 5',                 displayName: 'Grade 5',                 shortLabel: 'G5'  },
  { order: 6,  code: 'GRADE_6',           stage: 'SCHOOL',       age: '10-12', label: 'Grade 6',                 displayName: 'Grade 6',                 shortLabel: 'G6'  },
  { order: 7,  code: 'GRADE_7',           stage: 'SCHOOL',       age: '11-13', label: 'Grade 7',                 displayName: 'Grade 7',                 shortLabel: 'G7'  },
  { order: 8,  code: 'GRADE_8',           stage: 'SCHOOL',       age: '12-14', label: 'Grade 8',                 displayName: 'Grade 8',                 shortLabel: 'G8'  },
  { order: 9,  code: 'GRADE_9',           stage: 'SCHOOL',       age: '13-15', label: 'Grade 9',                 displayName: 'Grade 9',                 shortLabel: 'G9'  },
  { order: 10, code: 'GRADE_10',          stage: 'SCHOOL',       age: '14-16', label: 'Grade 10',                displayName: 'Grade 10',                shortLabel: 'G10' },
  { order: 11, code: 'GRADE_11',          stage: 'SCHOOL',       age: '16-17', label: 'Grade 11',                displayName: 'Grade 11',                shortLabel: 'G11' },
  { order: 12, code: 'GRADE_12',          stage: 'SCHOOL',       age: '17-18', label: 'Grade 12',                displayName: 'Grade 12',                shortLabel: 'G12' },
  { order: 13, code: 'UNDERGRAD_YEAR_1',  stage: 'UNDERGRAD',    age: '18-20', label: 'Undergrad Year 1',        displayName: 'Undergraduate Year 1',    shortLabel: 'UG1' },
  { order: 14, code: 'UNDERGRAD_YEAR_2',  stage: 'UNDERGRAD',    age: '19-21', label: 'Undergrad Year 2',        displayName: 'Undergraduate Year 2',    shortLabel: 'UG2' },
  { order: 15, code: 'UNDERGRAD_YEAR_3',  stage: 'UNDERGRAD',    age: '20-22', label: 'Undergrad Year 3',        displayName: 'Undergraduate Year 3',    shortLabel: 'UG3' },
  { order: 16, code: 'UNDERGRAD_YEAR_4',  stage: 'UNDERGRAD',    age: '21-23', label: 'Undergrad Year 4',        displayName: 'Undergraduate Year 4',    shortLabel: 'UG4' },
  { order: 17, code: 'POSTGRAD_YEAR_1',   stage: 'POSTGRAD',     age: '22-25', label: 'Postgrad Year 1',         displayName: 'Postgraduate Year 1',     shortLabel: 'PG1' },
  { order: 18, code: 'POSTGRAD_YEAR_2',   stage: 'POSTGRAD',     age: '23-26', label: 'Postgrad Year 2',         displayName: 'Postgraduate Year 2',     shortLabel: 'PG2' },
  { order: 19, code: 'EARLY_PROFESSIONAL',stage: 'PROFESSIONAL', age: '24-28', label: 'Early Professional',      displayName: 'Early Professional',      shortLabel: 'EP'  },
  { order: 20, code: 'MID_PROFESSIONAL',  stage: 'PROFESSIONAL', age: '28-35', label: 'Mid Professional',        displayName: 'Mid-Level Professional',  shortLabel: 'MP'  },
  { order: 21, code: 'SENIOR_PROFESSIONAL',stage:'PROFESSIONAL', age: '35+',   label: 'Senior Professional',     displayName: 'Senior Professional',     shortLabel: 'SP'  },
];

/** Grade options with code and displayName for dropdowns/selects */
export const GRADE_OPTIONS = GRADES.map(grade => ({
  code: grade.code,
  displayName: grade.displayName
}));

// ─── Lookup helpers ───────────────────────────────────────────────────────────

/** Convert numeric order (from SkillMatrix/gradeRange) → GradeCode */
export function gradeOrderToCode(order: number): GradeCode | undefined {
  return GRADES.find(g => g.order === order)?.code;
}

/** Convert GradeCode → numeric order */
export function gradeCodeToOrder(code: string): number | undefined {
  return GRADES.find(g => g.code === code)?.order;
}

/** Convert GradeCode → human-readable label. Falls back to the raw code. */
export function gradeCodeToLabel(code: string | null | undefined): string {
  if (!code) return '';
  return GRADES.find(g => g.code === code)?.label ?? code;
}

/** Convert numeric order → human-readable label. Falls back to "Grade {order}". */
export function gradeOrderToLabel(order: number): string {
  return GRADES.find(g => g.order === order)?.label ?? `Grade ${order}`;
}

/** Full GradeInfo for a code, or undefined. */
export function getGradeInfo(code: string): GradeInfo | undefined {
  return GRADES.find(g => g.code === code);
}

/** All valid GradeCode strings (for isIn validation). */
export const ALL_GRADE_CODES: GradeCode[] = GRADES.map(g => g.code);
