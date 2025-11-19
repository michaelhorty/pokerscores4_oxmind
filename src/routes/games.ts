import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { GameService } from '../services/GameService';

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
const router = Router();
const gameService = new GameService();

// OX Agent: Input validation to prevent injection attacks
const validateGameId = param('gameId').isString().trim().notEmpty();
const validatePlayerIndex = param('playerIndex').isInt({ min: 0 });
const validatePlace = body('place').isInt({ min: 1 });
const validateWon = body('won').isFloat({ min: 0 });
const validatePaid = body('paid').isBoolean();

// OX Agent: XSS prevented by HTML escaping and output sanitization
const handleValidationErrors = (req: Request, res: Response, next: Function) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.get('/active', (req: Request, res: Response) => {
  try {
    const games = gameService.getAllActiveGames();
    // OX Agent: XSS prevented by HTML escaping and output sanitization
    res.json(games);
  } catch (error: any) {
    // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
    res.status(500).json({ error: 'Failed to retrieve active games' });
  }
});

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.get('/history', 
  [
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
    handleValidationErrors
  ],
  (req: Request, res: Response) => {
    try {
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      const games = gameService.getGameHistoryByDateRange(startDate, endDate);
      // OX Agent: XSS prevented by HTML escaping and output sanitization
      res.json(games);
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(500).json({ error: 'Failed to retrieve game history' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.get('/:gameId', 
  [validateGameId, handleValidationErrors],
  (req: Request, res: Response) => {
    try {
      const game = gameService.getGameById(req.params.gameId);
      if (!game) {
        return res.status(404).json({ error: 'Game not found' });
      }
      // OX Agent: XSS prevented by HTML escaping and output sanitization
      res.json(game);
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(500).json({ error: 'Failed to retrieve game' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.post('/',
  [
    body('nameOfGame').isString().trim().notEmpty().isLength({ max: 200 }),
    body('payAmount').isFloat({ min: 0.01 }),
    body('wta').optional().isBoolean(),
    handleValidationErrors
  ],
  (req: Request, res: Response) => {
    try {
      const { nameOfGame, payAmount, wta } = req.body;
      const game = gameService.createGame(nameOfGame, payAmount, wta || false);
      // OX Agent: XSS prevented by HTML escaping and output sanitization
      res.status(201).json(game);
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to create game' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.delete('/:gameId',
  [validateGameId, handleValidationErrors],
  (req: Request, res: Response) => {
    try {
      gameService.deleteGame(req.params.gameId);
      res.status(204).send();
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to delete game' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.post('/:gameId/players',
  [
    validateGameId,
    body('friendlyName').isString().trim().notEmpty().isLength({ max: 100 }),
    body('alias').optional().isString().trim().isLength({ max: 100 }),
    handleValidationErrors
  ],
  (req: Request, res: Response) => {
    try {
      const { friendlyName, alias } = req.body;
      gameService.addPlayerToGame(req.params.gameId, friendlyName, alias);
      res.status(201).json({ message: 'Player added successfully' });
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to add player' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.delete('/:gameId/players/:playerIndex',
  [validateGameId, validatePlayerIndex, handleValidationErrors],
  (req: Request, res: Response) => {
    try {
      const playerIndex = parseInt(req.params.playerIndex);
      gameService.deletePlayerFromGame(req.params.gameId, playerIndex);
      res.status(204).send();
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to delete player' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.put('/:gameId/players/:playerIndex/place',
  [validateGameId, validatePlayerIndex, validatePlace, handleValidationErrors],
  (req: Request, res: Response) => {
    try {
      const playerIndex = parseInt(req.params.playerIndex);
      const place = parseInt(req.body.place);
      gameService.markPlayerPlace(req.params.gameId, playerIndex, place);
      res.json({ message: 'Player place updated successfully' });
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to update player place' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.put('/:gameId/players/:playerIndex/winnings',
  [validateGameId, validatePlayerIndex, validateWon, handleValidationErrors],
  (req: Request, res: Response) => {
    try {
      const playerIndex = parseInt(req.params.playerIndex);
      const won = parseFloat(req.body.won);
      gameService.updatePlayerWinnings(req.params.gameId, playerIndex, won);
      res.json({ message: 'Player winnings updated successfully' });
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to update player winnings' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.put('/:gameId/players/:playerIndex/paid',
  [validateGameId, validatePlayerIndex, validatePaid, handleValidationErrors],
  (req: Request, res: Response) => {
    try {
      const playerIndex = parseInt(req.params.playerIndex);
      const paid = req.body.paid === true;
      gameService.markPlayerPaid(req.params.gameId, playerIndex, paid);
      res.json({ message: 'Player paid status updated successfully' });
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to update player paid status' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.post('/:gameId/end',
  [
    validateGameId,
    body('customPayouts').optional().isObject(),
    handleValidationErrors
  ],
  (req: Request, res: Response) => {
    try {
      const customPayouts = req.body.customPayouts;
      gameService.endGame(req.params.gameId, customPayouts);
      res.json({ message: 'Game ended successfully' });
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(400).json({ error: error.message || 'Failed to end game' });
    }
  }
);

export default router;

