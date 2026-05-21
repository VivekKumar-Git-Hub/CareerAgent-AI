/**
 * Predefined Skills List with customized regular expressions.
 * Using word boundaries (\b) ensures that:
 * 1. "Java" does NOT match inside "JavaScript".
 * 2. "HTML5" matches "HTML" properly.
 * 3. Popular abbreviations (e.g. JS for JavaScript, TS for TypeScript) are supported.
 */
const PREDEFINED_SKILLS = [
  { name: 'JavaScript', regex: /\b(javascript|js)\b/i },
  { name: 'React', regex: /\breact(\.js)?\b/i },
  { name: 'Node.js', regex: /\b(node|node\.js)\b/i },
  { name: 'Python', regex: /\bpython\b/i },
  { name: 'Java', regex: /\bjava\b/i },
  { name: 'SQL', regex: /\bsql\b/i },
  { name: 'MongoDB', regex: /\bmongo(db)?\b/i },
  { name: 'Express', regex: /\bexpress(\.js)?\b/i },
  { name: 'HTML', regex: /\bhtml(5)?\b/i },
  { name: 'CSS', regex: /\bcss(3)?\b/i },
  { name: 'C++', regex: /\bc\+\+\b/i },
  { name: 'Git', regex: /\bgit\b/i },
  { name: 'Docker', regex: /\bdocker\b/i },
  { name: 'AWS', regex: /\b(aws|amazon web services)\b/i },
  { name: 'TypeScript', regex: /\b(typescript|ts)\b/i }
];

/**
 * Extracts matching skills from a block of text.
 * @param {string} text - The raw parsed text of the resume.
 * @returns {string[]} An array of matched skills.
 */
const extractSkills = (text) => {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const matchedSkills = [];

  // Iterate over each predefined skill and check if it matches the resume text
  PREDEFINED_SKILLS.forEach((skill) => {
    if (skill.regex.test(text)) {
      matchedSkills.push(skill.name);
    }
  });

  console.log(`🔍 Extracted Skills: [${matchedSkills.join(', ')}]`);
  return matchedSkills;
};

module.exports = {
  extractSkills,
  // Exporting this so the frontend or seed script can know which skills we support
  availableSkills: PREDEFINED_SKILLS.map(s => s.name)
};
