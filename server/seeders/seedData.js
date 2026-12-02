const User = require('../models/User');
const Skill = require('../models/Skill');
const ExchangeRequest = require('../models/ExchangeRequest');
const Exchange = require('../models/Exchange');
const Message = require('../models/Message');
const Session = require('../models/Session');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

const SKILLS_SEED = [
  {
    name: 'Python Programming',
    category: 'Programming',
    description: 'Master Python fundamentals, automation scripts, data structures, and backend problem solving.',
    popularity: 98,
    isFeatured: true,
  },
  {
    name: 'Web Development',
    category: 'Web Development',
    description: 'Build responsive full-stack web apps with React, Node.js, REST APIs, and modern CSS.',
    popularity: 95,
    isFeatured: true,
  },
  {
    name: 'Graphic Design',
    category: 'Graphic Design',
    description: 'Craft editorial layouts, brand identities, typography pairings, and visual storytelling.',
    popularity: 91,
    isFeatured: true,
  },
  {
    name: 'UI/UX Design',
    category: 'Graphic Design',
    description: 'Design intuitive user flows, wireframes, design systems, and interactive prototypes in Figma.',
    popularity: 90,
    isFeatured: true,
  },
  {
    name: 'Digital Marketing',
    category: 'Marketing',
    description: 'Grow audiences organically with SEO, content strategy, campaign analytics, and storytelling.',
    popularity: 84,
    isFeatured: true,
  },
  {
    name: 'Video Editing',
    category: 'Video Editing',
    description: 'Cut compelling narratives, color grade footage, and pace engaging short and long-form videos.',
    popularity: 82,
    isFeatured: true,
  },
  {
    name: 'Photography',
    category: 'Photography',
    description: 'Compose natural-light portraits, master manual exposure, and polish shots in Lightroom.',
    popularity: 79,
    isFeatured: true,
  },
  {
    name: 'Data Analytics',
    category: 'Data Science',
    description: 'Transform raw datasets into actionable business insights using SQL, dashboards, and visualization.',
    popularity: 88,
    isFeatured: true,
  },
  {
    name: 'Communication Skills',
    category: 'Communication',
    description: 'Deliver persuasive presentations, run structured interviews, and communicate with clarity.',
    popularity: 86,
    isFeatured: true,
  },
  {
    name: 'Excel',
    category: 'Business',
    description: 'Build dynamic financial models, pivot tables, lookup formulas, and automated reporting sheets.',
    popularity: 85,
    isFeatured: true,
  },
  {
    name: 'Machine Learning',
    category: 'Artificial Intelligence',
    description: 'Understand supervised models, feature engineering, evaluation metrics, and practical AI workflows.',
    popularity: 81,
    isFeatured: false,
  },
  {
    name: 'React Native',
    category: 'Mobile Development',
    description: 'Ship cross-platform iOS and Android mobile experiences from a single JavaScript codebase.',
    popularity: 76,
    isFeatured: false,
  },
  {
    name: 'Personal Finance & Budgeting',
    category: 'Finance',
    description: 'Plan cash flow, evaluate investments, and build sustainable personal or startup budgets.',
    popularity: 74,
    isFeatured: false,
  },
  {
    name: 'Product Strategy',
    category: 'Business',
    description: 'Validate user problems, prioritize roadmaps, and align design with measurable product outcomes.',
    popularity: 77,
    isFeatured: false,
  },
];

const seedDatabase = async ({ force = false } = {}) => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    return { seeded: false, message: 'Database already contains data.' };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Skill.deleteMany({}),
      ExchangeRequest.deleteMany({}),
      Exchange.deleteMany({}),
      Message.deleteMany({}),
      Session.deleteMany({}),
      Review.deleteMany({}),
      Notification.deleteMany({}),
    ]);
  }

  await Skill.insertMany(SKILLS_SEED);

  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000);
  const daysAhead = (d) => new Date(now + d * 24 * 60 * 60 * 1000);

  const usersInput = [
    {
      name: 'Aarav Mehta',
      email: 'aarav@skillbloom.app',
      password: 'Password123!',
      location: 'Mumbai, India',
      profession: 'Backend Software Engineer',
      education: 'B.Tech Computer Science',
      experienceLevel: 'Expert',
      bio: 'Python & Node.js engineer passionate about clean APIs and teaching beginners. Looking to sharpen my visual design and UI typography skills.',
      linkedinUrl: 'https://linkedin.com/in/aarav-mehta',
      portfolioUrl: 'https://github.com/aarav-mehta',
      availability: ['Weekends', 'Evenings'],
      ratingAverage: 4.9,
      ratingCount: 2,
      completedExchangesCount: 2,
      createdAt: daysAgo(75),
      skillsToTeach: [
        {
          skillName: 'Python Programming',
          category: 'Programming',
          experienceLevel: 'Expert',
          description: 'Hands-on Python coaching from basics to REST APIs and automation.',
          availability: 'Weekends & Weekday Evenings',
        },
        {
          skillName: 'Web Development',
          category: 'Web Development',
          experienceLevel: 'Advanced',
          description: 'Node.js, Express, and MongoDB architecture walkthroughs.',
          availability: 'Evenings',
        },
      ],
      skillsToLearn: [
        {
          skillName: 'Graphic Design',
          category: 'Graphic Design',
          preferredLevel: 'Beginner',
          learningGoals: 'Create clean editorial posters and brand palettes.',
        },
        {
          skillName: 'UI/UX Design',
          category: 'Graphic Design',
          preferredLevel: 'Beginner',
          learningGoals: 'Learn Figma auto-layout and design hierarchy.',
        },
      ],
    },
    {
      name: 'Ananya Kulkarni',
      email: 'ananya@skillbloom.app',
      password: 'Password123!',
      location: 'Mumbai, India',
      profession: 'Senior Brand & UI Designer',
      education: 'M.Des Visual Communication',
      experienceLevel: 'Expert',
      bio: 'Editorial designer crafting warm, human-centered digital products. Excited to trade Figma & Graphic Design mentorship for Python automation!',
      linkedinUrl: 'https://linkedin.com/in/ananya-kulkarni',
      portfolioUrl: 'https://ananyakulkarni.design',
      availability: ['Weekends', 'Evenings'],
      ratingAverage: 5.0,
      ratingCount: 2,
      completedExchangesCount: 2,
      createdAt: daysAgo(68),
      skillsToTeach: [
        {
          skillName: 'Graphic Design',
          category: 'Graphic Design',
          experienceLevel: 'Expert',
          description: 'Typography, editorial grid systems, and color harmony.',
          availability: 'Weekends',
        },
        {
          skillName: 'UI/UX Design',
          category: 'Graphic Design',
          experienceLevel: 'Expert',
          description: 'User journeys, Figma prototyping, and visual critique.',
          availability: 'Evenings',
        },
      ],
      skillsToLearn: [
        {
          skillName: 'Python Programming',
          category: 'Programming',
          preferredLevel: 'Beginner',
          learningGoals: 'Automate creative workflows and learn coding fundamentals.',
        },
      ],
    },
    {
      name: 'Rohan Deshmukh',
      email: 'rohan@skillbloom.app',
      password: 'Password123!',
      location: 'Pune, India',
      profession: 'Data Analyst & BI Lead',
      education: 'MBA Business Analytics',
      experienceLevel: 'Advanced',
      bio: 'Turning messy spreadsheets into crisp executive stories. Wanting to improve my public speaking and executive storytelling.',
      linkedinUrl: 'https://linkedin.com/in/rohan-deshmukh',
      availability: ['Weekends', 'Flexible'],
      ratingAverage: 4.8,
      ratingCount: 1,
      completedExchangesCount: 1,
      createdAt: daysAgo(55),
      skillsToTeach: [
        {
          skillName: 'Data Analytics',
          category: 'Data Science',
          experienceLevel: 'Expert',
          description: 'SQL queries, KPI framing, and analytical storytelling.',
          availability: 'Weekends',
        },
        {
          skillName: 'Excel',
          category: 'Business',
          experienceLevel: 'Expert',
          description: 'Pivot tables, Power Query, and clean financial modeling.',
          availability: 'Flexible',
        },
      ],
      skillsToLearn: [
        {
          skillName: 'Communication Skills',
          category: 'Communication',
          preferredLevel: 'Intermediate',
          learningGoals: 'Present insights confidently to leadership teams.',
        },
        {
          skillName: 'Web Development',
          category: 'Web Development',
          preferredLevel: 'Beginner',
          learningGoals: 'Build interactive web dashboards with React.',
        },
      ],
    },
    {
      name: 'Maya Chen',
      email: 'maya@skillbloom.app',
      password: 'Password123!',
      location: 'Bengaluru, India',
      profession: 'Product Marketing & Storyteller',
      education: 'BA Mass Communication',
      experienceLevel: 'Advanced',
      bio: 'I coach founders on storytelling, pitch delivery, and digital growth. Looking to build strong Data Analytics and Excel skills.',
      portfolioUrl: 'https://mayachen.co',
      availability: ['Evenings', 'Flexible'],
      ratingAverage: 4.9,
      ratingCount: 1,
      completedExchangesCount: 1,
      createdAt: daysAgo(42),
      skillsToTeach: [
        {
          skillName: 'Communication Skills',
          category: 'Communication',
          experienceLevel: 'Expert',
          description: 'Story structure, vocal pacing, and confident Q&A handling.',
          availability: 'Evenings',
        },
        {
          skillName: 'Digital Marketing',
          category: 'Marketing',
          experienceLevel: 'Advanced',
          description: 'Content flywheels, launch copy, and organic growth.',
          availability: 'Flexible',
        },
      ],
      skillsToLearn: [
        {
          skillName: 'Data Analytics',
          category: 'Data Science',
          preferredLevel: 'Beginner',
          learningGoals: 'Analyze marketing funnels without relying on engineers.',
        },
        {
          skillName: 'Python Programming',
          category: 'Programming',
          preferredLevel: 'Beginner',
          learningGoals: 'Parse CSV campaign exports cleanly.',
        },
      ],
    },
    {
      name: 'Kabir Nair',
      email: 'kabir@skillbloom.app',
      password: 'Password123!',
      location: 'Delhi, India',
      profession: 'Filmmaker & Visual Storyteller',
      education: 'BFA Film & Media',
      experienceLevel: 'Advanced',
      bio: 'Documentary editor and portrait photographer. Happy to teach Premiere, color grading, and framing in exchange for web dev or AI.',
      availability: ['Weekends'],
      ratingAverage: 4.7,
      ratingCount: 1,
      completedExchangesCount: 1,
      createdAt: daysAgo(30),
      skillsToTeach: [
        {
          skillName: 'Video Editing',
          category: 'Video Editing',
          experienceLevel: 'Expert',
          description: 'Story pacing, sound design, and color grading.',
          availability: 'Weekends',
        },
        {
          skillName: 'Photography',
          category: 'Photography',
          experienceLevel: 'Advanced',
          description: 'Natural light composition and Lightroom editing.',
          availability: 'Weekends',
        },
      ],
      skillsToLearn: [
        {
          skillName: 'Web Development',
          category: 'Web Development',
          preferredLevel: 'Beginner',
          learningGoals: 'Build my own interactive photography portfolio.',
        },
        {
          skillName: 'Machine Learning',
          category: 'Artificial Intelligence',
          preferredLevel: 'Beginner',
          learningGoals: 'Explore creative AI workflows for media.',
        },
      ],
    },
    {
      name: 'Elena Rostova',
      email: 'elena@skillbloom.app',
      password: 'Password123!',
      location: 'Pune, India',
      profession: 'AI Engineer & Mobile Builder',
      education: 'MS Data Science',
      experienceLevel: 'Expert',
      bio: 'Building practical ML pipelines and React Native apps. Would love to learn Photography and Personal Finance basics.',
      availability: ['Evenings', 'Weekends'],
      ratingAverage: 4.8,
      ratingCount: 1,
      completedExchangesCount: 1,
      createdAt: daysAgo(18),
      skillsToTeach: [
        {
          skillName: 'Machine Learning',
          category: 'Artificial Intelligence',
          experienceLevel: 'Expert',
          description: 'Practical ML concepts, scikit-learn, and model evaluation.',
          availability: 'Weekends',
        },
        {
          skillName: 'React Native',
          category: 'Mobile Development',
          experienceLevel: 'Advanced',
          description: 'Cross-platform mobile UI and navigation patterns.',
          availability: 'Evenings',
        },
      ],
      skillsToLearn: [
        {
          skillName: 'Photography',
          category: 'Photography',
          preferredLevel: 'Beginner',
          learningGoals: 'Shoot crisp travel and street photos.',
        },
        {
          skillName: 'UI/UX Design',
          category: 'Graphic Design',
          preferredLevel: 'Intermediate',
          learningGoals: 'Improve mobile app visual polish.',
        },
      ],
    },
    {
      name: 'Vikram Joshi',
      email: 'vikram@skillbloom.app',
      password: 'Password123!',
      location: 'Hyderabad, India',
      profession: 'Finance & Product Strategist',
      education: 'CA & B.Com',
      experienceLevel: 'Advanced',
      bio: 'Helping creatives and engineers understand startup finance, unit economics, and budgeting. Looking to learn Video Editing.',
      availability: ['Flexible'],
      ratingAverage: 4.9,
      ratingCount: 1,
      completedExchangesCount: 1,
      createdAt: daysAgo(10),
      skillsToTeach: [
        {
          skillName: 'Personal Finance & Budgeting',
          category: 'Finance',
          experienceLevel: 'Expert',
          description: 'Zero-stress budgeting, cash flow planning, and investment basics.',
          availability: 'Flexible',
        },
        {
          skillName: 'Product Strategy',
          category: 'Business',
          experienceLevel: 'Advanced',
          description: 'Business models, pricing, and customer discovery.',
          availability: 'Weekends',
        },
      ],
      skillsToLearn: [
        {
          skillName: 'Video Editing',
          category: 'Video Editing',
          preferredLevel: 'Beginner',
          learningGoals: 'Produce concise educational finance explainers.',
        },
        {
          skillName: 'Digital Marketing',
          category: 'Marketing',
          preferredLevel: 'Beginner',
          learningGoals: 'Reach newsletter and video subscribers.',
        },
      ],
    },
    {
      name: 'Utkarsha Sonawane',
      email: 'admin@skillbloom.app',
      password: 'AdminPassword123!',
      location: 'Mumbai, India',
      profession: 'Platform Founder & Full-Stack Architect',
      education: 'Computer Engineering',
      experienceLevel: 'Expert',
      role: 'admin',
      bio: 'Founder & community steward of SkillBloom. Ensuring safe, enriching, and high-trust peer skill exchanges.',
      availability: ['Flexible'],
      ratingAverage: 5.0,
      ratingCount: 0,
      completedExchangesCount: 0,
      createdAt: daysAgo(90),
      skillsToTeach: [
        {
          skillName: 'Web Development',
          category: 'Web Development',
          experienceLevel: 'Expert',
          description: 'MERN stack architecture, MongoDB indexing, and React systems.',
          availability: 'Weekends',
        },
      ],
      skillsToLearn: [
        {
          skillName: 'Product Strategy',
          category: 'Business',
          preferredLevel: 'Intermediate',
          learningGoals: 'Scale community-led marketplaces.',
        },
      ],
    },
  ];

  const createdUsers = [];
  for (const u of usersInput) {
    const doc = await User.create(u);
    createdUsers.push(doc);
  }

  const [aarav, ananya, rohan, maya, kabir, elena, vikram] = createdUsers;

  // 1. Active exchange between Aarav & Ananya (Python <-> Graphic Design)
  const req1 = await ExchangeRequest.create({
    sender: aarav._id,
    receiver: ananya._id,
    skillOffered: 'Python Programming',
    skillRequested: 'Graphic Design',
    message: 'Hi Ananya! I would love to trade 4 Python sessions for your Graphic Design fundamentals.',
    status: 'Accepted',
    createdAt: daysAgo(12),
  });

  const activeEx1 = await Exchange.create({
    request: req1._id,
    participants: [aarav._id, ananya._id],
    skills: [
      { user: aarav._id, teaching: 'Python Programming', learning: 'Graphic Design' },
      { user: ananya._id, teaching: 'Graphic Design', learning: 'Python Programming' },
    ],
    status: 'Active',
    startedAt: daysAgo(11),
  });

  await Message.insertMany([
    {
      exchange: activeEx1._id,
      sender: aarav._id,
      receiver: ananya._id,
      message: 'Hey Ananya! Excited to start our Python ↔ Graphic Design exchange this week.',
      isRead: true,
      createdAt: daysAgo(11),
    },
    {
      exchange: activeEx1._id,
      sender: ananya._id,
      receiver: aarav._id,
      message: 'Me too! Let us kick off with typography & grid hierarchy first, then Python basics right after.',
      isRead: true,
      createdAt: daysAgo(10),
    },
    {
      exchange: activeEx1._id,
      sender: aarav._id,
      receiver: ananya._id,
      message: 'Sounds wonderful — I scheduled our Saturday workshop and added the prep notes.',
      isRead: false,
      createdAt: daysAgo(1),
    },
  ]);

  await Session.create({
    exchange: activeEx1._id,
    organizer: aarav._id,
    participants: [aarav._id, ananya._id],
    title: 'Editorial Typography & Python Loops Kickoff',
    date: daysAhead(2),
    startTime: '11:00 AM',
    duration: 60,
    meetingLink: 'https://meet.jit.si/skillbloom-aarav-ananya',
    notes: 'Bring a sample layout and install VS Code + Python 3.',
    status: 'Scheduled',
  });

  // 2. Pending request from Maya -> Aarav
  await ExchangeRequest.create({
    sender: maya._id,
    receiver: aarav._id,
    skillOffered: 'Communication Skills',
    skillRequested: 'Python Programming',
    message: 'Hi Aarav! I can coach you on crisp technical storytelling if you help me automate CSV exports in Python.',
    status: 'Pending',
    createdAt: daysAgo(2),
  });

  // 3. Pending request from Aarav -> Kabir
  await ExchangeRequest.create({
    sender: aarav._id,
    receiver: kabir._id,
    skillOffered: 'Web Development',
    skillRequested: 'Photography',
    message: 'Hey Kabir, happy to help build your portfolio site in React while learning portrait framing!',
    status: 'Pending',
    createdAt: daysAgo(1),
  });

  // 4. Completed exchanges + Reviews for authentic stats & testimonials
  const reqComp1 = await ExchangeRequest.create({
    sender: rohan._id,
    receiver: maya._id,
    skillOffered: 'Data Analytics',
    skillRequested: 'Communication Skills',
    message: 'Would love to swap Data Analytics coaching for executive presentation practice.',
    status: 'Completed',
    createdAt: daysAgo(35),
  });

  const compEx1 = await Exchange.create({
    request: reqComp1._id,
    participants: [rohan._id, maya._id],
    skills: [
      { user: rohan._id, teaching: 'Data Analytics', learning: 'Communication Skills' },
      { user: maya._id, teaching: 'Communication Skills', learning: 'Data Analytics' },
    ],
    status: 'Completed',
    startedAt: daysAgo(34),
    completedAt: daysAgo(14),
  });

  const reqComp2 = await ExchangeRequest.create({
    sender: aarav._id,
    receiver: rohan._id,
    skillOffered: 'Web Development',
    skillRequested: 'Excel',
    message: 'Trading React basics for Excel modeling tips.',
    status: 'Completed',
    createdAt: daysAgo(48),
  });

  const compEx2 = await Exchange.create({
    request: reqComp2._id,
    participants: [aarav._id, rohan._id],
    skills: [
      { user: aarav._id, teaching: 'Web Development', learning: 'Excel' },
      { user: rohan._id, teaching: 'Excel', learning: 'Web Development' },
    ],
    status: 'Completed',
    startedAt: daysAgo(47),
    completedAt: daysAgo(20),
  });

  const reqComp3 = await ExchangeRequest.create({
    sender: kabir._id,
    receiver: elena._id,
    skillOffered: 'Photography',
    skillRequested: 'Machine Learning',
    message: 'Let us trade street photography walks for ML concepts!',
    status: 'Completed',
    createdAt: daysAgo(28),
  });

  const compEx3 = await Exchange.create({
    request: reqComp3._id,
    participants: [kabir._id, elena._id],
    skills: [
      { user: kabir._id, teaching: 'Photography', learning: 'Machine Learning' },
      { user: elena._id, teaching: 'Machine Learning', learning: 'Photography' },
    ],
    status: 'Completed',
    startedAt: daysAgo(27),
    completedAt: daysAgo(7),
  });

  await Session.create({
    exchange: compEx1._id,
    organizer: maya._id,
    participants: [rohan._id, maya._id],
    title: 'Storytelling with Data Capstone',
    date: daysAgo(15),
    startTime: '06:30 PM',
    duration: 60,
    meetingLink: 'https://meet.jit.si/skillbloom-rohan-maya',
    notes: 'Reviewed executive slide deck and SQL funnel metrics.',
    status: 'Completed',
  });

  await Review.insertMany([
    {
      exchange: compEx1._id,
      reviewer: rohan._id,
      reviewedUser: maya._id,
      rating: 5,
      comment: 'Maya transformed how I structure leadership presentations. Patient, encouraging, and deeply practical!',
      createdAt: daysAgo(13),
    },
    {
      exchange: compEx1._id,
      reviewer: maya._id,
      reviewedUser: rohan._id,
      rating: 5,
      comment: 'Rohan demystified SQL and cohort funnels in just three sessions. Best peer learning experience I have had.',
      createdAt: daysAgo(13),
    },
    {
      exchange: compEx2._id,
      reviewer: aarav._id,
      reviewedUser: rohan._id,
      rating: 5,
      comment: 'Rohan made Pivot Tables and Power Query feel effortless. Zero fluff, all real-world examples.',
      createdAt: daysAgo(19),
    },
    {
      exchange: compEx2._id,
      reviewer: rohan._id,
      reviewedUser: aarav._id,
      rating: 5,
      comment: 'Aarav walked me through building my first React dashboard step by step. Clear and super supportive!',
      createdAt: daysAgo(19),
    },
    {
      exchange: compEx3._id,
      reviewer: kabir._id,
      reviewedUser: elena._id,
      rating: 5,
      comment: 'Elena explained neural networks intuitively without drowning me in jargon.',
      createdAt: daysAgo(6),
    },
    {
      exchange: compEx3._id,
      reviewer: elena._id,
      reviewedUser: kabir._id,
      rating: 4.8 > 4 ? 5 : 4,
      comment: 'Kabir taught me manual exposure and framing tricks that immediately elevated my photos.',
      createdAt: daysAgo(6),
    },
  ]);

  await Notification.insertMany([
    {
      recipient: aarav._id,
      type: 'request_received',
      title: 'New Skill Exchange Request',
      message: 'Maya Chen offered Communication Skills in exchange for Python Programming.',
      link: '/exchanges',
      isRead: false,
      createdAt: daysAgo(2),
    },
    {
      recipient: aarav._id,
      type: 'new_message',
      title: 'New message from Ananya Kulkarni',
      message: 'Me too! Let us kick off with typography & grid hierarchy first...',
      link: '/messages',
      isRead: false,
      createdAt: daysAgo(1),
    },
  ]);

  return { seeded: true, usersCount: createdUsers.length, skillsCount: SKILLS_SEED.length };
};

module.exports = { seedDatabase, SKILLS_SEED };
