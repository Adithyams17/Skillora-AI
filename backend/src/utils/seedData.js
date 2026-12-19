import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import SkillProfile from '../models/SkillProfile.js';

dotenv.config();

function futureDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function provisionAdminFromEnv() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim();
  const name = process.env.ADMIN_NAME?.trim() || 'Skillora Admin';

  if (!email || !password) return null;

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({
      name,
      email,
      password,
      role: 'admin',
      experienceLevel: 'Lead',
      careerGoal: 'Platform Operations',
      organization: 'Skillora AI',
    });
    console.log(`Provisioned admin account: ${email}`);
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await admin.save();
  }
  return admin;
}

export async function seedDatabase({ silent = false, reset = true } = {}) {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PROD_SEED !== 'true') {
    throw new Error(
      'Refusing to seed demo users in production. Set ALLOW_PROD_SEED=true only if intentional.'
    );
  }

  if (reset) {
    await Promise.all([
      Registration.deleteMany({}),
      SkillProfile.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  await provisionAdminFromEnv();

  // Sample organizers
  const organizers = await User.create([
    {
      name: 'Elena Vance',
      email: 'elena.organizer@skillora.dev',
      password: 'Organizer@Demo2026',
      role: 'organizer',
      organization: 'NovaTech AI Labs',
      experienceLevel: 'Lead',
      bio: 'Principal AI Architect hosting hands-on LLM, RAG, and distributed systems workshops.',
      skills: [
        { name: 'Python', level: 'Expert' },
        { name: 'LLM Engineering', level: 'Expert' },
      ],
    },
    {
      name: 'Marcus Chen',
      email: 'marcus.organizer@skillora.dev',
      password: 'Organizer@Demo2026',
      role: 'organizer',
      organization: 'CloudScale Academy',
      experienceLevel: 'Senior',
      bio: 'Cloud-native infrastructure lead and Kubernetes educator.',
      skills: [
        { name: 'Kubernetes', level: 'Expert' },
        { name: 'Terraform', level: 'Advanced' },
      ],
    },
    {
      name: 'Priya Nair',
      email: 'priya.organizer@skillora.dev',
      password: 'Organizer@Demo2026',
      role: 'organizer',
      organization: 'FullStack Guild',
      experienceLevel: 'Senior',
      bio: 'Full-stack engineering mentor specializing in React, Node.js, and security.',
      skills: [
        { name: 'React.js', level: 'Expert' },
        { name: 'Node.js', level: 'Expert' },
      ],
    },
  ]);

  // Sample attendee profiles
  const attendees = await User.create([
    {
      name: 'Aarav Mehta',
      email: 'aarav.attendee@skillora.dev',
      password: 'Attendee@Demo2026',
      role: 'attendee',
      experienceLevel: 'Intermediate',
      yearsOfExperience: 2,
      careerGoal: 'AI Engineer',
      interests: ['Generative AI', 'Full Stack Development', 'Cloud Computing'],
      preferredTechnologies: ['Python', 'React', 'Node.js', 'Vector Databases'],
      skills: [
        { name: 'JavaScript', level: 'Advanced' },
        { name: 'React.js', level: 'Intermediate' },
        { name: 'Python', level: 'Intermediate' },
        { name: 'Node.js', level: 'Intermediate' },
      ],
      bio: 'Software developer transitioning into production AI engineering and LLM systems.',
    },
    {
      name: 'Sofia Rodriguez',
      email: 'sofia.attendee@skillora.dev',
      password: 'Attendee@Demo2026',
      role: 'attendee',
      experienceLevel: 'Beginner',
      yearsOfExperience: 1,
      careerGoal: 'Full Stack Developer',
      interests: ['Web Development', 'UI/UX', 'Databases'],
      preferredTechnologies: ['TypeScript', 'React', 'MongoDB'],
      skills: [
        { name: 'HTML5 & CSS3', level: 'Advanced' },
        { name: 'JavaScript', level: 'Intermediate' },
      ],
      bio: 'Junior engineer building modern MERN applications.',
    },
  ]);

  // Ensure a dev-only admin exists in non-production if ADMIN_EMAIL wasn't supplied
  if (!process.env.ADMIN_EMAIL && process.env.NODE_ENV !== 'production') {
    await User.create({
      name: 'Skillora Platform Admin',
      email: 'admin@skillora.dev',
      password: 'Admin@Demo2026',
      role: 'admin',
      experienceLevel: 'Lead',
      organization: 'Skillora AI',
      careerGoal: 'Platform Governance',
    });
  }

  const eventTemplates = [
    {
      title: 'Building Production RAG & AI Agents with Gemini',
      description:
        'A hands-on engineering workshop covering retrieval-augmented generation, vector indexing, tool calling, and evaluation pipelines for reliable enterprise AI agents.',
      category: 'Artificial Intelligence',
      requiredSkills: ['Python', 'LLM Engineering', 'Vector Databases', 'REST APIs'],
      prerequisites: ['Basic Python proficiency', 'Familiarity with HTTP APIs'],
      learningOutcomes: [
        'Design hybrid retrieval pipelines with chunking and reranking',
        'Implement structured JSON tool-calling agents',
        'Evaluate hallucination rates and latency budgets',
      ],
      difficulty: 'Intermediate',
      date: futureDate(6),
      startTime: '10:00',
      endTime: '13:30',
      location: 'Skillora Live Studio (Zoom)',
      mode: 'Online',
      organizer: organizers[0]._id,
      capacity: 60,
      availableSeats: 44,
      registrationDeadline: futureDate(5),
      price: 0,
      featured: true,
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Modern Full-Stack Architecture with React 19 & Node.js',
      description:
        'Deep dive into scalable MERN architecture, optimistic UI updates, JWT cookie authentication, and clean state management patterns for SaaS applications.',
      category: 'Web Development',
      requiredSkills: ['React.js', 'Node.js', 'JavaScript', 'MongoDB'],
      prerequisites: ['JavaScript ES6+', 'Basic React component knowledge'],
      learningOutcomes: [
        'Structure modular Express APIs with validation and rate limiting',
        'Build responsive React dashboards with real-time updates',
        'Implement secure authentication flows',
      ],
      difficulty: 'Intermediate',
      date: futureDate(8),
      startTime: '14:00',
      endTime: '17:00',
      location: 'Skillora Virtual Stage',
      mode: 'Online',
      organizer: organizers[2]._id,
      capacity: 80,
      availableSeats: 53,
      registrationDeadline: futureDate(7),
      price: 0,
      featured: true,
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Kubernetes & GitOps Bootcamp for Cloud Engineers',
      description:
        'Learn container orchestration, Helm charts, ArgoCD GitOps workflows, autoscaling, and zero-downtime deployments in production clusters.',
      category: 'DevOps',
      requiredSkills: ['Docker', 'Kubernetes', 'Linux', 'CI/CD'],
      prerequisites: ['Basic Docker containers and terminal usage'],
      learningOutcomes: [
        'Deploy multi-service workloads on Kubernetes',
        'Configure automated GitOps rollouts and health probes',
        'Troubleshoot pod networking and resource limits',
      ],
      difficulty: 'Intermediate',
      date: futureDate(10),
      startTime: '09:30',
      endTime: '16:00',
      location: 'Bengaluru Tech Hub, Hall B',
      mode: 'Hybrid',
      organizer: organizers[1]._id,
      capacity: 50,
      availableSeats: 31,
      registrationDeadline: futureDate(9),
      price: 49,
      featured: true,
      image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Applied Machine Learning & Model Deployment Lab',
      description:
        'From feature engineering to FastAPI inference endpoints: train, validate, track experiments, and serve scikit-learn and PyTorch models cleanly.',
      category: 'Machine Learning',
      requiredSkills: ['Python', 'PyTorch', 'Scikit-Learn', 'FastAPI'],
      prerequisites: ['Python fundamentals', 'Basic linear algebra'],
      learningOutcomes: [
        'Avoid data leakage in cross-validation pipelines',
        'Package ML models inside reproducible containers',
        'Monitor model drift and inference latency',
      ],
      difficulty: 'Intermediate',
      date: futureDate(12),
      startTime: '11:00',
      endTime: '14:30',
      location: 'Online Interactive Lab',
      mode: 'Online',
      organizer: organizers[0]._id,
      capacity: 75,
      availableSeats: 62,
      registrationDeadline: futureDate(11),
      price: 0,
      featured: true,
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Zero-Trust Application Security & OWASP Top 10 Workshop',
      description:
        'Practical offensive and defensive session covering injection prevention, broken access control, JWT hardening, and automated security scanning.',
      category: 'Cybersecurity',
      requiredSkills: ['OWASP', 'HTTP', 'Node.js', 'Authentication'],
      prerequisites: ['Web development fundamentals'],
      learningOutcomes: [
        'Identify and patch injection and IDOR vulnerabilities',
        'Harden Express APIs with Helmet, CORS, and rate limiters',
        'Design least-privilege role authorization',
      ],
      difficulty: 'Intermediate',
      date: futureDate(14),
      startTime: '15:00',
      endTime: '18:00',
      location: 'CyberRange Online',
      mode: 'Online',
      organizer: organizers[2]._id,
      capacity: 90,
      availableSeats: 71,
      registrationDeadline: futureDate(13),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Data Science Foundations: Pandas, SQL & Storytelling',
      description:
        'Master exploratory data analysis, cohort analytics, and executive dashboards using Python, Pandas, and modern SQL window functions.',
      category: 'Data Science',
      requiredSkills: ['Python', 'Pandas', 'SQL', 'Data Visualization'],
      prerequisites: ['No prior analytics experience required'],
      learningOutcomes: [
        'Clean messy real-world datasets quickly with Pandas',
        'Write analytical SQL queries with CTEs and window functions',
        'Present clear business insights from raw metrics',
      ],
      difficulty: 'Beginner',
      date: futureDate(15),
      startTime: '10:00',
      endTime: '13:00',
      location: 'Online Classroom',
      mode: 'Online',
      organizer: organizers[0]._id,
      capacity: 100,
      availableSeats: 84,
      registrationDeadline: futureDate(14),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Multi-Cloud Infrastructure with Terraform & AWS',
      description:
        'Build repeatable, modular infrastructure-as-code with Terraform state locking, VPC networking, IAM policies, and serverless compute.',
      category: 'Cloud Computing',
      requiredSkills: ['AWS', 'Terraform', 'Networking', 'IAM'],
      prerequisites: ['Basic cloud console familiarity'],
      learningOutcomes: [
        'Author reusable Terraform modules',
        'Configure remote encrypted state backends',
        'Implement least-privilege cloud IAM roles',
      ],
      difficulty: 'Intermediate',
      date: futureDate(17),
      startTime: '13:00',
      endTime: '16:30',
      location: 'Hyderabad Cloud Campus',
      mode: 'Offline',
      organizer: organizers[1]._id,
      capacity: 40,
      availableSeats: 22,
      registrationDeadline: futureDate(16),
      price: 35,
      featured: false,
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Cross-Platform Mobile Engineering with React Native',
      description:
        'Ship smooth 60fps iOS and Android experiences with Expo, offline caching, push notifications, and native animations.',
      category: 'App Development',
      requiredSkills: ['React Native', 'TypeScript', 'Mobile UI', 'REST APIs'],
      prerequisites: ['React basics'],
      learningOutcomes: [
        'Navigate multi-stack mobile architectures cleanly',
        'Optimize list rendering and gesture animations',
        'Configure automated EAS builds',
      ],
      difficulty: 'Intermediate',
      date: futureDate(18),
      startTime: '16:00',
      endTime: '19:00',
      location: 'Online Live',
      mode: 'Online',
      organizer: organizers[2]._id,
      capacity: 70,
      availableSeats: 59,
      registrationDeadline: futureDate(17),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Smart Contracts & Web3 Security Auditing',
      description:
        'Write gas-efficient Solidity contracts, test edge cases with Foundry, and prevent reentrancy and access-control exploits.',
      category: 'Blockchain',
      requiredSkills: ['Solidity', 'Ethereum', 'Smart Contracts', 'Testing'],
      prerequisites: ['Programming experience in JS or Python'],
      learningOutcomes: [
        'Write modular ERC-20 and ERC-721 contracts',
        'Fuzz-test smart contracts with Foundry',
        'Spot common smart contract vulnerabilities',
      ],
      difficulty: 'Advanced',
      date: futureDate(20),
      startTime: '11:00',
      endTime: '15:00',
      location: 'Online Summit Room',
      mode: 'Online',
      organizer: organizers[1]._id,
      capacity: 45,
      availableSeats: 38,
      registrationDeadline: futureDate(19),
      price: 25,
      featured: false,
      image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Algorithms, Data Structures & Systems Interview Intensive',
      description:
        'Master graph traversal, dynamic programming, sliding windows, and clean coding communication under real interview constraints.',
      category: 'Programming',
      requiredSkills: ['Data Structures', 'Algorithms', 'Python', 'JavaScript'],
      prerequisites: ['Basic programming syntax in any language'],
      learningOutcomes: [
        'Recognize recurring algorithmic patterns quickly',
        'Analyze time and space trade-offs accurately',
        'Communicate thought process clearly in live coding rounds',
      ],
      difficulty: 'Beginner',
      date: futureDate(21),
      startTime: '18:00',
      endTime: '20:30',
      location: 'Online Interactive Cohort',
      mode: 'Online',
      organizer: organizers[2]._id,
      capacity: 120,
      availableSeats: 95,
      registrationDeadline: futureDate(20),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Fine-Tuning Open-Weight LLMs & Evaluation Benchmarks',
      description:
        'Explore LoRA/QLoRA fine-tuning, synthetic dataset curation, and automated LLM-as-a-judge evaluation pipelines.',
      category: 'Artificial Intelligence',
      requiredSkills: ['Python', 'PyTorch', 'Transformers', 'LLMs'],
      prerequisites: ['Intermediate Python and ML basics'],
      learningOutcomes: [
        'Prepare high-signal instruction tuning datasets',
        'Run memory-efficient QLoRA training jobs',
        'Benchmark base vs fine-tuned model accuracy',
      ],
      difficulty: 'Advanced',
      date: futureDate(23),
      startTime: '10:00',
      endTime: '14:00',
      location: 'San Francisco AI Hub & Stream',
      mode: 'Hybrid',
      organizer: organizers[0]._id,
      capacity: 55,
      availableSeats: 29,
      registrationDeadline: futureDate(22),
      price: 59,
      featured: false,
      image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'TypeScript Mastery & Design Systems with Tailwind CSS',
      description:
        'Build accessible, reusable UI component libraries with strict TypeScript generics, Tailwind tokens, and Framer Motion.',
      category: 'Web Development',
      requiredSkills: ['TypeScript', 'React.js', 'Tailwind CSS', 'Accessibility'],
      prerequisites: ['React and CSS familiarity'],
      learningOutcomes: [
        'Design composable component APIs with TypeScript',
        'Implement keyboard-accessible modals and menus',
        'Create cohesive dark-mode design tokens',
      ],
      difficulty: 'Beginner',
      date: futureDate(24),
      startTime: '15:00',
      endTime: '18:00',
      location: 'Online Workshop',
      mode: 'Online',
      organizer: organizers[2]._id,
      capacity: 90,
      availableSeats: 77,
      registrationDeadline: futureDate(23),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Observability & Distributed Tracing with OpenTelemetry',
      description:
        'Instrument Node.js and microservice architectures with structured logs, Prometheus metrics, and distributed traces.',
      category: 'DevOps',
      requiredSkills: ['OpenTelemetry', 'Prometheus', 'Node.js', 'Docker'],
      prerequisites: ['Backend service experience'],
      learningOutcomes: [
        'Trace cross-service latency bottlenecks end-to-end',
        'Build actionable SLO alerts without alert fatigue',
        'Correlate logs, metrics, and traces',
      ],
      difficulty: 'Advanced',
      date: futureDate(25),
      startTime: '14:00',
      endTime: '17:00',
      location: 'Online Lab',
      mode: 'Online',
      organizer: organizers[1]._id,
      capacity: 60,
      availableSeats: 48,
      registrationDeadline: futureDate(24),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Deep Learning for Computer Vision & Multimodal AI',
      description:
        'Understand vision transformers, multimodal embeddings, and real-time image analysis pipelines.',
      category: 'Machine Learning',
      requiredSkills: ['PyTorch', 'Computer Vision', 'Python', 'Deep Learning'],
      prerequisites: ['Python and basic neural networks'],
      learningOutcomes: [
        'Use pretrained vision-language embeddings',
        'Fine-tune object detection backbones',
        'Optimize ONNX inference throughput',
      ],
      difficulty: 'Advanced',
      date: futureDate(27),
      startTime: '10:30',
      endTime: '14:00',
      location: 'Online Summit',
      mode: 'Online',
      organizer: organizers[0]._id,
      capacity: 65,
      availableSeats: 51,
      registrationDeadline: futureDate(26),
      price: 29,
      featured: false,
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Cloud-Native Serverless Microservices on GCP & AWS',
      description:
        'Architect event-driven backends with Cloud Run, Lambda, message queues, and idempotent database writes.',
      category: 'Cloud Computing',
      requiredSkills: ['Serverless', 'AWS', 'GCP', 'Node.js'],
      prerequisites: ['Basic REST API development'],
      learningOutcomes: [
        'Design idempotent event consumers',
        'Control cold-start latency and concurrency limits',
        'Wire dead-letter queues and retries',
      ],
      difficulty: 'Intermediate',
      date: futureDate(28),
      startTime: '13:00',
      endTime: '16:00',
      location: 'Online Workshop',
      mode: 'Online',
      organizer: organizers[1]._id,
      capacity: 85,
      availableSeats: 69,
      registrationDeadline: futureDate(27),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Threat Hunting & SIEM Log Analysis Bootcamp',
      description:
        'Hands-on blue-team workshop investigating suspicious authentication spikes, lateral movement, and incident triage playbooks.',
      category: 'Cybersecurity',
      requiredSkills: ['SIEM', 'Networking', 'Linux', 'Incident Response'],
      prerequisites: ['Basic networking concepts'],
      learningOutcomes: [
        'Write high-signal SIEM detection rules',
        'Reconstruct attack timelines from firewall and auth logs',
        'Execute structured incident containment steps',
      ],
      difficulty: 'Beginner',
      date: futureDate(30),
      startTime: '11:00',
      endTime: '14:30',
      location: 'Mumbai Security Center',
      mode: 'Offline',
      organizer: organizers[2]._id,
      capacity: 35,
      availableSeats: 19,
      registrationDeadline: futureDate(29),
      price: 40,
      featured: false,
      image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Real-Time Analytics & Streaming Pipelines with Kafka',
      description:
        'Design high-throughput event streaming topologies, consumer groups, and real-time feature stores for analytics.',
      category: 'Data Science',
      requiredSkills: ['Kafka', 'Python', 'SQL', 'Streaming'],
      prerequisites: ['Python and SQL experience'],
      learningOutcomes: [
        'Partition topics for ordered, scalable ingestion',
        'Process windowed aggregations in real time',
        'Persist streaming insights into analytical stores',
      ],
      difficulty: 'Advanced',
      date: futureDate(32),
      startTime: '15:00',
      endTime: '18:30',
      location: 'Online Engineering Room',
      mode: 'Online',
      organizer: organizers[0]._id,
      capacity: 55,
      availableSeats: 43,
      registrationDeadline: futureDate(31),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Flutter Production Architecture & State Management',
      description:
        'Build clean, testable multi-platform apps in Flutter with Riverpod, local persistence, and adaptive responsive layouts.',
      category: 'App Development',
      requiredSkills: ['Flutter', 'Dart', 'State Management', 'REST APIs'],
      prerequisites: ['OOP programming fundamentals'],
      learningOutcomes: [
        'Organize feature-first Flutter repositories',
        'Manage async state predictably with Riverpod',
        'Write widget and integration tests',
      ],
      difficulty: 'Beginner',
      date: futureDate(34),
      startTime: '10:00',
      endTime: '13:00',
      location: 'Online Bootcamp',
      mode: 'Online',
      organizer: organizers[2]._id,
      capacity: 75,
      availableSeats: 64,
      registrationDeadline: futureDate(33),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1526498460520-4c246339dccb?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'System Design for High-Scale Backend Engineers',
      description:
        'Walk through caching layers, database sharding, rate limiters, distributed locks, and trade-offs for millions of concurrent users.',
      category: 'Programming',
      requiredSkills: ['System Design', 'Redis', 'Databases', 'Distributed Systems'],
      prerequisites: ['1+ year backend experience recommended'],
      learningOutcomes: [
        'Design resilient rate-limited APIs and queues',
        'Choose optimal database indexing and replication strategies',
        'Estimate capacity and latency budgets systematically',
      ],
      difficulty: 'Advanced',
      date: futureDate(36),
      startTime: '17:00',
      endTime: '20:00',
      location: 'Online Masterclass',
      mode: 'Online',
      organizer: organizers[1]._id,
      capacity: 100,
      availableSeats: 74,
      registrationDeadline: futureDate(35),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Zero-Knowledge Proofs & Decentralized Identity Primer',
      description:
        'Demystify zk-SNARK circuits, verifiable credentials, and privacy-preserving authentication for modern applications.',
      category: 'Blockchain',
      requiredSkills: ['Cryptography', 'Zero-Knowledge Proofs', 'TypeScript'],
      prerequisites: ['Discrete math or programming basics'],
      learningOutcomes: [
        'Build a simple Circom verification circuit',
        'Understand verifiable credential flows',
        'Integrate privacy-preserving proofs into web apps',
      ],
      difficulty: 'Intermediate',
      date: futureDate(38),
      startTime: '12:00',
      endTime: '15:00',
      location: 'Online Seminar',
      mode: 'Online',
      organizer: organizers[0]._id,
      capacity: 60,
      availableSeats: 52,
      registrationDeadline: futureDate(37),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1642104704074-907c0698cbd9?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'MongoDB Indexing, Aggregations & Concurrency Patterns',
      description:
        'Optimize MongoDB queries using compound indexes, explain plans, aggregation pipelines, and atomic seat/inventory updates.',
      category: 'Web Development',
      requiredSkills: ['MongoDB', 'Mongoose', 'Node.js', 'Database Indexing'],
      prerequisites: ['Basic MongoDB CRUD experience'],
      learningOutcomes: [
        'Read query execution plans with explain()',
        'Prevent race conditions with atomic conditional updates',
        'Build fast analytics aggregation pipelines',
      ],
      difficulty: 'Intermediate',
      date: futureDate(40),
      startTime: '14:30',
      endTime: '17:30',
      location: 'Online Lab',
      mode: 'Online',
      organizer: organizers[2]._id,
      capacity: 80,
      availableSeats: 66,
      registrationDeadline: futureDate(39),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Prompt Engineering & AI Product Design Sprint',
      description:
        'Collaborate across engineering and product to prototype, test, and ship human-centered AI workflows with clear guardrails.',
      category: 'Artificial Intelligence',
      requiredSkills: ['Prompt Engineering', 'AI UX', 'JavaScript', 'APIs'],
      prerequisites: ['Interest in AI product building'],
      learningOutcomes: [
        'Craft deterministic structured-output prompts',
        'Design graceful AI fallback experiences',
        'Ship an interactive AI prototype in 3 hours',
      ],
      difficulty: 'Beginner',
      date: futureDate(42),
      startTime: '10:00',
      endTime: '13:00',
      location: 'Pune Innovation Loft & Stream',
      mode: 'Hybrid',
      organizer: organizers[0]._id,
      capacity: 70,
      availableSeats: 55,
      registrationDeadline: futureDate(41),
      price: 0,
      featured: false,
      image: 'https://images.unsplash.com/photo-1676299081847-824916de030a?auto=format&fit=crop&w=900&q=80',
    },
  ];

  const createdEvents = await Event.create(eventTemplates);

  // Seed initial sample registrations so organizer analytics & dashboards have live data
  const sampleRegs = await Registration.create([
    { user: attendees[0]._id, event: createdEvents[0]._id, status: 'confirmed' },
    { user: attendees[0]._id, event: createdEvents[1]._id, status: 'confirmed' },
    { user: attendees[1]._id, event: createdEvents[1]._id, status: 'confirmed' },
    { user: attendees[1]._id, event: createdEvents[11]._id, status: 'confirmed' },
  ]);

  await Promise.all([
    Event.updateOne(
      { _id: createdEvents[0]._id },
      { $push: { registrations: sampleRegs[0]._id }, $inc: { availableSeats: -1 } }
    ),
    Event.updateOne(
      { _id: createdEvents[1]._id },
      {
        $push: { registrations: { $each: [sampleRegs[1]._id, sampleRegs[2]._id] } },
        $inc: { availableSeats: -2 },
      }
    ),
    Event.updateOne(
      { _id: createdEvents[11]._id },
      { $push: { registrations: sampleRegs[3]._id }, $inc: { availableSeats: -1 } }
    ),
  ]);

  if (!silent) {
    console.log(
      `Seeded ${createdEvents.length} events, ${organizers.length} organizers, and ${attendees.length} attendees.`
    );
  }

  return { organizers, attendees, events: createdEvents };
}

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase({ silent: false, reset: true });
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exit(1);
    }
  })();
}
