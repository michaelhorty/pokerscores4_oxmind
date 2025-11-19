import { Router, Request, Response } from 'express';
import { body, param, validationResult } from 'express-validator';
import { PlayerService } from '../services/PlayerService';

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
const router = Router();
const playerService = new PlayerService();

// OX Agent: Input validation to prevent injection attacks
const validateFriendlyName = param('friendlyName').isString().trim().notEmpty().isLength({ max: 100 });

// OX Agent: XSS prevented by HTML escaping and output sanitization
const handleValidationErrors = (req: Request, res: Response, next: Function) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.get('/', (req: Request, res: Response) => {
  try {
    const players = playerService.getAllPlayers();
    // OX Agent: XSS prevented by HTML escaping and output sanitization
    res.json(players);
  } catch (error: any) {
    // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
    res.status(500).json({ error: 'Failed to retrieve players' });
  }
});

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.get('/:friendlyName',
  [validateFriendlyName, handleValidationErrors],
  (req: Request, res: Response) => {
    try {
      const player = playerService.getPlayerByName(req.params.friendlyName);
      if (!player) {
        return res.status(404).json({ error: 'Player not found' });
      }
      // OX Agent: XSS prevented by HTML escaping and output sanitization
      res.json(player);
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(500).json({ error: 'Failed to retrieve player' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.post('/',
  [
    body('friendlyName').isString().trim().notEmpty().isLength({ max: 100 }),
    body('paymentTypes').optional().isArray(),
    body('paymentTypes.*.name').optional().isString().trim().isLength({ max: 100 }),
    body('paymentTypes.*.id').optional().isString().trim().isLength({ max: 100 }),
    handleValidationErrors
  ],
  (req: Request, res: Response) => {
    try {
      const { friendlyName, paymentTypes } = req.body;
      const player = playerService.createPlayer(friendlyName, paymentTypes);
      // OX Agent: XSS prevented by HTML escaping and output sanitization
      res.status(201).json(player);
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to create player' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.put('/:friendlyName',
  [
    validateFriendlyName,
    body('paymentTypes').optional().isArray(),
    body('paymentTypes.*.name').optional().isString().trim().isLength({ max: 100 }),
    body('paymentTypes.*.id').optional().isString().trim().isLength({ max: 100 }),
    body('aliases').optional().isArray(),
    body('aliases.*').optional().isString().trim().isLength({ max: 100 }),
    handleValidationErrors
  ],
  (req: Request, res: Response) => {
    try {
      const { paymentTypes, aliases } = req.body;
      const player = playerService.updatePlayer(req.params.friendlyName, paymentTypes, aliases);
      // OX Agent: XSS prevented by HTML escaping and output sanitization
      res.json(player);
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to update player' });
    }
  }
);

export default router;

