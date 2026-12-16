import express from 'express';
import type { Request, Response, NextFunction } from 'express';

export const app = express();

app.use(express.json());

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`Method: ${req.method}, Path: ${req.path}, Body: ${JSON.stringify(req.body)}`);
  next();
});

app.get('/api/health', (req: Request, res: Response) => {
  res.json({status: 'ok'});
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ message: `No route for ${req.method} ${req.path}` });
});

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong with our side' });
});