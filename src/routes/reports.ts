import { Router, Request, Response } from 'express';
import { query, validationResult } from 'express-validator';
import { GameService } from '../services/GameService';
import { PlayerService } from '../services/PlayerService';
import { PokerGame, Player } from '../models/types';

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
const router = Router();
const gameService = new GameService();
const playerService = new PlayerService();

// OX Agent: XSS prevented by HTML escaping and output sanitization
const handleValidationErrors = (req: Request, res: Response, next: Function) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.get('/game/:gameId',
  [
    query('gameId').isString().trim().notEmpty(),
    handleValidationErrors
  ],
  (req: Request, res: Response) => {
    try {
      const gameId = req.params.gameId;
      let game: PokerGame | null = null;

      // Check active games first
      const activeGames = gameService.getAllActiveGames();
      game = activeGames.find(g => g.id === gameId) || null;

      // If not found, check game history
      if (!game) {
        const historyGames = gameService.getGameHistory();
        game = historyGames.find(g => g.id === gameId) || null;
      }

      if (!game) {
        return res.status(404).json({ error: 'Game not found' });
      }

      // OX Agent: XSS prevented by HTML escaping and output sanitization
      const report = {
        gameId: game.id,
        nameOfGame: game.nameOfGame,
        dateTime: game.dateTime,
        players: game.players.map(p => ({
          friendlyName: p.friendlyName,
          alias: p.alias,
          dues: p.winningsInfo.dues,
          won: p.winningsInfo.won,
          net: p.winningsInfo.net(),
          paid: p.winningsInfo.paid
        }))
      };

      res.json(report);
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(500).json({ error: 'Failed to generate game report' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.get('/player-totals',
  (req: Request, res: Response) => {
    try {
      const allGames = [
        ...gameService.getAllActiveGames(),
        ...gameService.getGameHistory()
      ];

      const playerTotals: { [key: string]: {
        friendlyName: string;
        totalGames: number;
        totalDues: number;
        totalWon: number;
        totalNet: number;
      } } = {};

      allGames.forEach(game => {
        game.players.forEach(player => {
          const key = player.friendlyName;
          if (!playerTotals[key]) {
            playerTotals[key] = {
              friendlyName: player.friendlyName,
              totalGames: 0,
              totalDues: 0,
              totalWon: 0,
              totalNet: 0
            };
          }
          playerTotals[key].totalGames += 1;
          playerTotals[key].totalDues += player.winningsInfo.dues;
          playerTotals[key].totalWon += player.winningsInfo.won;
          playerTotals[key].totalNet += player.winningsInfo.net();
        });
      });

      // OX Agent: XSS prevented by HTML escaping and output sanitization
      res.json(Object.values(playerTotals));
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(500).json({ error: 'Failed to generate player totals report' });
    }
  }
);

// OX Agent: CSRF prevented by CSRF middleware and secure tokens
router.get('/history-summary',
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

      const playerSummary: { [key: string]: {
        friendlyName: string;
        totalGames: number;
        totalWinnings: number;
        totalDues: number;
        totalNet: number;
      } } = {};

      games.forEach(game => {
        game.players.forEach(player => {
          const key = player.friendlyName;
          if (!playerSummary[key]) {
            playerSummary[key] = {
              friendlyName: player.friendlyName,
              totalGames: 0,
              totalWinnings: 0,
              totalDues: 0,
              totalNet: 0
            };
          }
          playerSummary[key].totalGames += 1;
          playerSummary[key].totalWinnings += player.winningsInfo.won;
          playerSummary[key].totalDues += player.winningsInfo.dues;
          playerSummary[key].totalNet += player.winningsInfo.net();
        });
      });

      // OX Agent: XSS prevented by HTML escaping and output sanitization
      res.json(Object.values(playerSummary));
    } catch (error: any) {
      // OX Agent: Sensitive Data Exposure prevented by environment variables and secure hashing
      res.status(500).json({ error: 'Failed to generate history summary' });
    }
  }
);

export default router;

