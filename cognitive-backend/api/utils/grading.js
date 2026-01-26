/**
 * grading.js
 *
 * Maps difficulty scores (1..60) to grade levels (1..12) and proficiency labels.
 * Proficiency cycle per grade: [Novice, Beginner, Intermediate, Advanced, Expert]
 *
 * Exports:
 * - getGradeAndProficiency(score)
 * - mapping object (optional) for direct lookup
 */

const PROFICIENCIES = [
  'Novice',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
];

/**
 * Validate and normalize input score
 * @param {number} score
 */
function validateScore(score) {
  if (typeof score !== 'number') {
    throw new TypeError('Score must be a number');
  }
  if (!Number.isInteger(score)) {
    throw new TypeError('Score must be an integer');
  }
  if (score < 1 || score > 60) {
    throw new RangeError('Score must be between 1 and 60 inclusive');
  }
}

/**
 * Get grade (1..12) and proficiency string for a difficulty score (1..60)
 * @param {number} score - Difficulty score (1..60)
 * @returns {{ grade: number, proficiency: string }}
 */
function getGradeAndProficiency(score) {
  validateScore(score);

  // grade 1 covers scores 1..5, grade 2 -> 6..10, ... grade 12 -> 56..60
  const grade = Math.ceil(score / 5);

  // proficiency cycles every 5 values within a grade
  const proficiencyIndex = (score - 1) % 5; // 0..4
  const proficiency = PROFICIENCIES[proficiencyIndex];

  return { grade, proficiency };
}

/**
 * Build a full mapping object for direct lookup if needed
 * { 1: { grade:1, proficiency:'Novice' }, ... }
 */
function buildMapping() {
  const map = {};
  for (let i = 1; i <= 60; i++) {
    map[i] = getGradeAndProficiency(i);
  }
  return map;
}

/**
 * Convert grade and proficiency to difficulty score (1..60)
 * Reverse of getGradeAndProficiency
 * @param {number} grade - Grade level (1..12)
 * @param {string} proficiency - Proficiency level (Novice, Beginner, Intermediate, Advanced, Expert)
 * @returns {number} - Difficulty score (1..60)
 */
function getDifficultyScore(grade, proficiency) {
  // Validate grade
  if (typeof grade !== 'number' || !Number.isInteger(grade)) {
    throw new TypeError('Grade must be an integer');
  }
  if (grade < 1 || grade > 12) {
    throw new RangeError('Grade must be between 1 and 12 inclusive');
  }

  // Normalize proficiency (case-insensitive)
  const normalizedProficiency = proficiency.charAt(0).toUpperCase() + proficiency.slice(1).toLowerCase();
  
  // Find proficiency index
  const proficiencyIndex = PROFICIENCIES.indexOf(normalizedProficiency);
  if (proficiencyIndex === -1) {
    throw new Error(`Invalid proficiency. Must be one of: ${PROFICIENCIES.join(', ')}`);
  }

  // Calculate difficulty score
  // grade 1 starts at 1, grade 2 starts at 6, etc.
  const baseScore = (grade - 1) * 5;
  const score = baseScore + proficiencyIndex + 1;

  return score;
}

module.exports = {
  PROFICIENCIES,
  getGradeAndProficiency,
  getDifficultyScore,
  buildMapping,
};
