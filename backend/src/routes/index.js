import { Router } from 'express';
import * as users from '../controllers/auth.js';
import * as docs from '../controllers/documents.js';
import { auth, upload } from '../middleware/index.js';

const router = Router();
router.post('/auth/register', users.register);
router.post('/auth/login', users.login);
router.use(auth); // everything below needs a token
router.get('/auth/me', users.profile);
router.route('/documents').get(docs.list).post(upload.single('pdf'), docs.upload);
router.get('/documents/:id/file', docs.file);
router.delete('/documents/:id', docs.remove);
router.post('/documents/:id/summary', docs.summary);
router.post('/documents/:id/chat', docs.chat);
router.get('/chats', docs.history);
router.get('/chats/:id', docs.oneChat);
export default router;
