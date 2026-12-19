import { Router } from 'express';
import {
  getRecommendations,
  analyzeSkillGap,
  createCareerRoadmap,
  getSkillProfile,
  toggleRoadmapChecklist,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/recommendations', getRecommendations);
router.get('/skill-profile', getSkillProfile);
router.post('/skill-gap-analysis', analyzeSkillGap);
router.post('/career-roadmap', createCareerRoadmap);
router.patch('/career-roadmap/checklist', toggleRoadmapChecklist);

export default router;
