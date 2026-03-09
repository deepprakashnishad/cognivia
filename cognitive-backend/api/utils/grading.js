/**
 * grading.js
 *
 * Maps difficulty scores to grade registry + proficiency labels.
 * Uses dynamic grade registry and fixed 5 proficiency levels per grade.
 */

const GRADES = [
  { order: 1, code: 'GRADE_1', stage: 'SCHOOL', age: '5-7', displayName: 'Grade 1' },
  { order: 2, code: 'GRADE_2', stage: 'SCHOOL', age: '6-8', displayName: 'Grade 2' },
  { order: 3, code: 'GRADE_3', stage: 'SCHOOL', age: '7-9', displayName: 'Grade 3' },
  { order: 4, code: 'GRADE_4', stage: 'SCHOOL', age: '8-10', displayName: 'Grade 4' },
  { order: 5, code: 'GRADE_5', stage: 'SCHOOL', age: '9-11', displayName: 'Grade 5' },
  { order: 6, code: 'GRADE_6', stage: 'SCHOOL', age: '10-12', displayName: 'Grade 6' },
  { order: 7, code: 'GRADE_7', stage: 'SCHOOL', age: '11-13', displayName: 'Grade 7' },
  { order: 8, code: 'GRADE_8', stage: 'SCHOOL', age: '12-14', displayName: 'Grade 8' },
  { order: 9, code: 'GRADE_9', stage: 'SCHOOL', age: '13-15', displayName: 'Grade 9' },
  { order: 10, code: 'GRADE_10', stage: 'SCHOOL', age: '14-16', displayName: 'Grade 10' },
  { order: 11, code: 'GRADE_11', stage: 'SCHOOL', age: '16-17', displayName: 'Grade 11' },
  { order: 12, code: 'GRADE_12', stage: 'SCHOOL', age: '17-18', displayName: 'Grade 12' },
  { order: 13, code: 'UNDERGRAD_YEAR_1', stage: 'UNDERGRAD', age: '18-20', displayName: 'Undergraduate Year 1' },
  { order: 14, code: 'UNDERGRAD_YEAR_2', stage: 'UNDERGRAD', age: '19-21', displayName: 'Undergraduate Year 2' },
  { order: 15, code: 'UNDERGRAD_YEAR_3', stage: 'UNDERGRAD', age: '20-22', displayName: 'Undergraduate Year 3' },
  { order: 16, code: 'UNDERGRAD_YEAR_4', stage: 'UNDERGRAD', age: '21-23', displayName: 'Undergraduate Year 4' },
  { order: 17, code: 'POSTGRAD_YEAR_1', stage: 'POSTGRAD', age: '22-25', displayName: 'Postgraduate Year 1' },
  { order: 18, code: 'POSTGRAD_YEAR_2', stage: 'POSTGRAD', age: '23-26', displayName: 'Postgraduate Year 2' },
  { order: 19, code: 'EARLY_PROFESSIONAL', stage: 'PROFESSIONAL', age: '24-28', displayName: 'Early Professional' },
  { order: 20, code: 'MID_PROFESSIONAL', stage: 'PROFESSIONAL', age: '28-35', displayName: 'Mid-Level Professional' },
  { order: 21, code: 'SENIOR_PROFESSIONAL', stage: 'PROFESSIONAL', age: '35+', displayName: 'Senior Professional' },
];

const PROFICIENCIES = [
  { level: 1, label: 'Novice' },
  { level: 2, label: 'Developing' },
  { level: 3, label: 'Competent' },
  { level: 4, label: 'Advanced' },
  { level: 5, label: 'Expert' },
];

const PROFICIENCY_LEVELS_LENGTH = PROFICIENCIES.length;

function getMaxScore() {
  return (GRADES.length * PROFICIENCY_LEVELS_LENGTH)+PROFICIENCY_LEVELS_LENGTH;
}

/**
 * Validate input score
 * @param {number} score
 */
function validateScore(score) {
  if (typeof score !== 'number') {
    throw new TypeError('Score must be a number');
  }
  if (!Number.isInteger(score)) {
    throw new TypeError('Score must be an integer');
  }
  if (score < 1) {
    throw new RangeError('Score must be >= 1');
  }
  if (score > getMaxScore()) {
    throw new RangeError(`Score exceeds max difficulty of ${getMaxScore()}`);
  }
}

/**
 * Get grade and proficiency for a difficulty score
 * @param {number} score
 * @returns {{gradeOrder:number, gradeCode:string, stage:string, proficiencyLevel:number, proficiencyLabel:string, difficultyScore:number}}
 */
function getGradeAndProficiency(score) {
  validateScore(score);

  const gradeIndex = Math.floor((score - 1) / PROFICIENCY_LEVELS_LENGTH);
  const proficiencyIndex = (score - 1) % PROFICIENCY_LEVELS_LENGTH;

  if (gradeIndex > GRADES.length - 1) {
    throw new RangeError('Score exceeds available grade registry');
  }

  const grade = GRADES[gradeIndex];
  const proficiency = PROFICIENCIES[proficiencyIndex];

  return {
    gradeOrder: grade.order,
    gradeCode: grade.code,
    stage: grade.stage,
    age: grade.age,
    proficiencyLevel: proficiency.level,
    proficiencyLabel: proficiency.label,
    difficultyScore: score,
  };
}

/**
 * Convert grade code + proficiency label to difficulty score
 * @param {string} gradeCode
 * @param {string} proficiencyLabel
 * @returns {number}
 */
function getDifficultyScore(gradeCode, proficiencyLabel='Novice') {
  if (typeof gradeCode !== 'string' || !gradeCode.trim()) {
    throw new TypeError('gradeCode must be a non-empty string');
  }
  if (typeof proficiencyLabel !== 'string' || !proficiencyLabel.trim()) {
    throw new TypeError('proficiencyLabel must be a non-empty string');
  }

  const grade = GRADES.find((item) => item.code === gradeCode);
  if (!grade) {
    throw new Error(`Invalid gradeCode. Must be one of: ${GRADES.map(item => item.code).join(', ')}`);
  }

  const normalizedLabel = proficiencyLabel.trim().toLowerCase();
  const proficiency = PROFICIENCIES.find((item) => item.label.toLowerCase() === normalizedLabel);
  if (!proficiency) {
    throw new Error(`Invalid proficiencyLabel. Must be one of: ${PROFICIENCIES.map(item => item.label).join(', ')}`);
  }

  return ((grade.order - 1) * PROFICIENCY_LEVELS_LENGTH) + proficiency.level;
}

/**
 * Get grade metadata by grade code
 * @param {string} gradeCode
 * @returns {{order:number, code:string, stage:string}}
 */
function getGradeByCode(gradeCode) {
  if (typeof gradeCode !== 'string' || !gradeCode.trim()) {
    throw new TypeError('gradeCode must be a non-empty string');
  }

  const grade = GRADES.find((item) => item.code === gradeCode);
  if (!grade) {
    throw new Error(`Invalid gradeCode. Must be one of: ${GRADES.map(item => item.code).join(', ')}`);
  }

  return grade;
}

/**
 * Get the age range string for a given grade code.
 *
 * Accepts either a grade code string (e.g. 'GRADE_6', 'UNDERGRAD_YEAR_2')
 * or a numeric grade order (1-21).
 *
 * @param {string|number} gradeCodeOrOrder - Grade code string or numeric order
 * @returns {string} Age range string (e.g. '10-12'), or '18+' if not found
 *
 * @example
 * GradingUtil.getAgeRangeForGrade('GRADE_6');        // '10-12'
 * GradingUtil.getAgeRangeForGrade('UNDERGRAD_YEAR_1'); // '18-20'
 * GradingUtil.getAgeRangeForGrade(6);               // '10-12'
 */
function getAgeRangeForGrade(gradeCodeOrOrder) {
  if (gradeCodeOrOrder === null || gradeCodeOrOrder === undefined) {
    return '18+';
  }

  let grade;
  if (typeof gradeCodeOrOrder === 'number') {
    grade = GRADES.find((g) => g.order === gradeCodeOrOrder);
  } else {
    grade = GRADES.find((g) => g.code === String(gradeCodeOrOrder).trim());
  }

  return grade ? grade.age : '18+';
}


function buildMapping() {
  const map = {};
  const maxScore = getMaxScore();
  for (let i = 1; i <= maxScore; i++) {
    map[i] = getGradeAndProficiency(i);
  }
  return map;
}

module.exports = {
  GRADES,
  PROFICIENCIES,
  PROFICIENCY_LEVELS_LENGTH,
  getMaxScore,
  getGradeAndProficiency,
  getAgeRangeForGrade,
  getGradeByCode,
  getDifficultyScore,
  buildMapping,
};
