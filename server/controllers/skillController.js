const Skill = require('../models/Skill');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const STANDARD_CATEGORIES = [
  'Programming',
  'Web Development',
  'Mobile Development',
  'Artificial Intelligence',
  'Data Science',
  'Graphic Design',
  'Business',
  'Marketing',
  'Finance',
  'Communication',
  'Photography',
  'Video Editing',
];

const enrichSkillsWithMentors = async (skills, { level = '', location = '' } = {}) => {
  const userMatch = { isSuspended: false };
  if (location.trim()) {
    userMatch.location = new RegExp(location.trim(), 'i');
  }

  const users = await User.find(userMatch).select(
    'name profileImage location profession ratingAverage experienceLevel skillsToTeach'
  );

  return skills
    .map((skill) => {
      const skillNameLower = skill.name.toLowerCase();
      const mentors = users.filter((u) =>
        (u.skillsToTeach || []).some((t) => {
          const matchesSkill =
            t.skillName.toLowerCase() === skillNameLower ||
            t.skillName.toLowerCase().includes(skillNameLower) ||
            skillNameLower.includes(t.skillName.toLowerCase());
          const matchesLevel = !level || t.experienceLevel.toLowerCase() === level.toLowerCase();
          return matchesSkill && matchesLevel;
        })
      );

      return {
        ...skill.toObject(),
        availableTeachers: mentors.length,
        mentors: mentors.slice(0, 6),
      };
    })
    .filter((item) => {
      if (level || location) {
        return item.availableTeachers > 0;
      }
      return true;
    });
};

exports.getSkills = asyncHandler(async (req, res) => {
  const { search = '', category = '', level = '', location = '', sort = 'popularity' } = req.query;

  const query = {};
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { category: regex }, { description: regex }];
  }
  if (category.trim() && category !== 'All') {
    query.category = new RegExp(`^${category.trim()}$`, 'i');
  }

  const sortOption = sort === 'name' ? { name: 1 } : { popularity: -1, createdAt: -1 };
  const skills = await Skill.find(query).sort(sortOption);
  const enriched = await enrichSkillsWithMentors(skills, { level, location });

  if (sort === 'teachers') {
    enriched.sort((a, b) => b.availableTeachers - a.availableTeachers);
  }

  res.json({
    success: true,
    count: enriched.length,
    skills: enriched,
  });
});

exports.searchSkills = asyncHandler(async (req, res) => {
  req.query.search = req.query.q || req.query.search || '';
  return exports.getSkills(req, res);
});

exports.getCategories = asyncHandler(async (req, res) => {
  const agg = await Skill.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 }, totalPopularity: { $sum: '$popularity' } } },
    { $sort: { totalPopularity: -1 } },
  ]);

  const countMap = new Map(agg.map((item) => [item._id, item.count]));
  const categories = STANDARD_CATEGORIES.map((name) => ({
    name,
    count: countMap.get(name) || 0,
  }));

  // Include any custom admin-added categories not in standard list
  for (const row of agg) {
    if (!STANDARD_CATEGORIES.includes(row._id)) {
      categories.push({ name: row._id, count: row.count });
    }
  }

  res.json({
    success: true,
    categories,
  });
});

exports.createSkill = asyncHandler(async (req, res) => {
  const { name, category, description, isFeatured = false } = req.body;

  const existing = await Skill.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
  if (existing) {
    throw new AppError('This skill already exists in the catalog.', 409);
  }

  const skill = await Skill.create({
    name: name.trim(),
    category: category.trim(),
    description: description.trim(),
    isFeatured: Boolean(isFeatured),
    popularity: 1,
  });

  res.status(201).json({
    success: true,
    message: 'Skill added successfully.',
    skill,
  });
});

exports.deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findByIdAndDelete(req.params.id);
  if (!skill) throw new AppError('Skill not found.', 404);
  res.json({
    success: true,
    message: 'Skill removed from catalog.',
  });
});
