import express from 'express';
import { createLog, getLogs,createAuthLog } from '../controller/log';
import { isAuthenticated } from '../middleware/auth';

export default (router: express.Router) => {
    router.post('/logs', isAuthenticated, createLog);      // protected
    router.post('/logs/auth', createAuthLog);              // ← public, no auth required
    router.get('/logs', isAuthenticated, getLogs);
};