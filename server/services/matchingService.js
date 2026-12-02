const LEVEL_RANK = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
  Any: 0,
};

const normalize = (value = '') => value.trim().toLowerCase();

const skillsMatch = (a = '', b = '') => {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
};

const isLevelCompatible = (teacherLevel = 'Intermediate', preferredLevel = 'Any') => {
  if (!preferredLevel || preferredLevel === 'Any') return true;
  const teacherRank = LEVEL_RANK[teacherLevel] || 2;
  const learnerRank = LEVEL_RANK[preferredLevel] || 1;
  return teacherRank >= learnerRank;
};

const calculateLocationScore = (locA = '', locB = '') => {
  const a = normalize(locA);
  const b = normalize(locB);
  if (!a || !b) return 6;
  if (a === b) return 15;
  const partsA = a.split(',').map((p) => p.trim()).filter(Boolean);
  const partsB = b.split(',').map((p) => p.trim()).filter(Boolean);
  const shared = partsA.some((p) => partsB.includes(p));
  if (shared) return 11;
  return 5; // Remote exchange always possible
};

const calculateAvailabilityScore = (availA = [], availB = []) => {
  const arrA = Array.isArray(availA) ? availA.map(normalize) : [normalize(availA)].filter(Boolean);
  const arrB = Array.isArray(availB) ? availB.map(normalize) : [normalize(availB)].filter(Boolean);
  if (!arrA.length || !arrB.length) return 5;
  if (arrA.includes('flexible') || arrB.includes('flexible')) return 10;
  const overlap = arrA.filter((slot) => arrB.includes(slot));
  if (overlap.length >= 2) return 10;
  if (overlap.length === 1) return 8;
  return 3;
};

/**
 * Computes compatibility score & match breakdown between currentUser and candidateUser.
 */
const evaluateMatch = (currentUser, candidateUser) => {
  if (!currentUser || !candidateUser) return null;
  if (String(currentUser._id) === String(candidateUser._id)) return null;

  const myTeach = currentUser.skillsToTeach || [];
  const myLearn = currentUser.skillsToLearn || [];
  const theirTeach = candidateUser.skillsToTeach || [];
  const theirLearn = candidateUser.skillsToLearn || [];

  // 1. Skills currentUser teaches that candidateUser wants to learn
  const iCanTeachThem = [];
  for (const teach of myTeach) {
    for (const want of theirLearn) {
      if (skillsMatch(teach.skillName, want.skillName)) {
        iCanTeachThem.push({
          offered: teach.skillName,
          wanted: want.skillName,
          levelCompatible: isLevelCompatible(teach.experienceLevel, want.preferredLevel),
          teacherLevel: teach.experienceLevel,
          preferredLevel: want.preferredLevel,
        });
      }
    }
  }

  // 2. Skills candidateUser teaches that currentUser wants to learn
  const theyCanTeachMe = [];
  for (const teach of theirTeach) {
    for (const want of myLearn) {
      if (skillsMatch(teach.skillName, want.skillName)) {
        theyCanTeachMe.push({
          offered: teach.skillName,
          wanted: want.skillName,
          levelCompatible: isLevelCompatible(teach.experienceLevel, want.preferredLevel),
          teacherLevel: teach.experienceLevel,
          preferredLevel: want.preferredLevel,
        });
      }
    }
  }

  const hasMutual = iCanTeachThem.length > 0 && theyCanTeachMe.length > 0;
  const hasOneWay = iCanTeachThem.length > 0 || theyCanTeachMe.length > 0;

  if (!hasOneWay) return null;

  let score = 0;

  if (hasMutual) {
    // Base mutual compatibility
    score += 50;
    const extraPairs = Math.min(iCanTeachThem.length + theyCanTeachMe.length - 2, 3);
    score += Math.max(0, extraPairs) * 3;
  } else {
    // One-way opportunity
    score += 32;
  }

  // Level compatibility (up to 20 pts)
  const allPairs = [...iCanTeachThem, ...theyCanTeachMe];
  const compatibleCount = allPairs.filter((p) => p.levelCompatible).length;
  score += Math.round((compatibleCount / allPairs.length) * 20);

  // Location compatibility (up to 15 pts)
  score += calculateLocationScore(currentUser.location, candidateUser.location);

  // Availability compatibility (up to 10 pts)
  score += calculateAvailabilityScore(currentUser.availability, candidateUser.availability);

  // Rating bonus (up to 5 pts)
  if (candidateUser.ratingAverage >= 4.5) score += 5;
  else if (candidateUser.ratingAverage >= 4.0) score += 3;

  const finalScore = Math.min(99, Math.max(35, score));

  return {
    user: candidateUser,
    matchType: hasMutual ? 'mutual' : 'one-way',
    matchScore: finalScore,
    iCanTeachThem,
    theyCanTeachMe,
    suggestedOffer: iCanTeachThem[0]?.offered || myTeach[0]?.skillName || '',
    suggestedRequest: theyCanTeachMe[0]?.offered || theirTeach[0]?.skillName || '',
    compatibility: {
      levelMatch: compatibleCount === allPairs.length ? 'High' : 'Partial',
      locationMatch:
        normalize(currentUser.location) && normalize(currentUser.location) === normalize(candidateUser.location)
          ? 'Same City'
          : 'Remote Ready',
      availabilityScore: calculateAvailabilityScore(currentUser.availability, candidateUser.availability),
    },
  };
};

const findMatchesForUser = (currentUser, allUsers, { includeOneWay = true, category = '', location = '' } = {}) => {
  const results = [];

  for (const candidate of allUsers) {
    if (String(candidate._id) === String(currentUser._id)) continue;
    if (candidate.role === 'admin' && (!candidate.skillsToTeach?.length && !candidate.skillsToLearn?.length)) {
      continue;
    }

    if (location && !normalize(candidate.location).includes(normalize(location))) {
      continue;
    }

    if (category) {
      const hasCat =
        (candidate.skillsToTeach || []).some((s) => normalize(s.category) === normalize(category)) ||
        (candidate.skillsToLearn || []).some((s) => normalize(s.category) === normalize(category));
      if (!hasCat) continue;
    }

    const match = evaluateMatch(currentUser, candidate);
    if (!match) continue;
    if (!includeOneWay && match.matchType !== 'mutual') continue;
    results.push(match);
  }

  // Sort mutual matches first, then highest matchScore
  results.sort((a, b) => {
    if (a.matchType !== b.matchType) {
      return a.matchType === 'mutual' ? -1 : 1;
    }
    return b.matchScore - a.matchScore;
  });

  return results;
};

module.exports = { evaluateMatch, findMatchesForUser };
