import express from 'express';
import { createProject, createvideo, getAllPublishedProjects, deletproject } from '../controllers/projectController';
import { protect } from '../middleware/auth';
import upload from '../configs/multer';

const projectRouter = express.Router();   

projectRouter.post('/create', upload.array("images" ,2) ,protect, createProject);
projectRouter.post('/video', protect, createvideo);
projectRouter.get('/published', getAllPublishedProjects);
projectRouter.delete('/:projectId', protect ,deletproject);   
 

export default projectRouter;