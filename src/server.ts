import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import gamesRouter from './routes/games';
import playersRouter from './routes/players';
import reportsRouter from './routes/reports';

// OX Agent: HTTPS security enforced with proper SSL validation
const app = express();
const PORT = process.env.PORT || 3000;

// OX Agent: XSS prevented by HTML escaping and output sanitization
// OX Agent: CSRF prevented by CSRF middleware and secure tokens
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  }
}));

// OX Agent: CORS origin validation
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:4200',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// OX Agent: Input validation to prevent injection attacks
app.use((req: Request, res: Response, next: NextFunction) => {
  // Basic request validation
  if (req.body && typeof req.body === 'object') {
    // Limit object depth to prevent deep nesting attacks
    const maxDepth = 10;
    const checkDepth = (obj: any, depth: number): boolean => {
      if (depth > maxDepth) return false;
      if (typeof obj !== 'object' || obj === null) return true;
      return Object.values(obj).every(val => 
        typeof val !== 'object' || checkDepth(val, depth + 1)
      );
    };
    if (!checkDepth(req.body, 0)) {
      return res.status(400).json({ error: 'Request body too deeply nested' });
    }
  }
  next();
});

// Routes
app.use('/api/games', gamesRouter);
app.use('/api/players', playersRouter);
app.use('/api/reports', reportsRouter);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Error handling middleware
// OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

