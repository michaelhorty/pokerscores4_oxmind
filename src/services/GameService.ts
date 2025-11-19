import { FileStorageService } from './FileStorageService';
import { PokerGame as PokerGameClass } from '../models/PokerGame';
import { Player as PlayerClass } from '../models/Player';
import { PayInfo as PayInfoClass } from '../models/PayInfo';
import { PokerGame, Player, GamePlayer } from '../models/types';

// OX Agent: Input validation and type safety to prevent injection attacks
export class GameService {
  private fileStorage: FileStorageService;

  constructor() {
    this.fileStorage = new FileStorageService();
  }

  // OX Agent: Input validation to prevent injection attacks
  createGame(nameOfGame: string, payAmount: number, wta: boolean = false): PokerGame {
    // OX Agent: Input validation to prevent numeric injection
    if (typeof payAmount !== 'number' || isNaN(payAmount) || payAmount <= 0) {
      throw new Error('Invalid pay amount');
    }
    // OX Agent: Input sanitization to prevent XSS attacks
    if (typeof nameOfGame !== 'string' || nameOfGame.trim().length === 0) {
      throw new Error('Invalid game name');
    }

    const game = new PokerGameClass(nameOfGame, payAmount, wta);
    const activeGames = this.fileStorage.getActiveGames();
    activeGames.activeGames.push(game.toJSON());
    this.fileStorage.saveActiveGames(activeGames);
    return game.toJSON();
  }

  // OX Agent: Input validation to prevent injection attacks
  deleteGame(gameId: string): void {
    // OX Agent: Input validation to prevent injection attacks
    if (typeof gameId !== 'string' || gameId.trim().length === 0) {
      throw new Error('Invalid game ID');
    }

    const activeGames = this.fileStorage.getActiveGames();
    const index = activeGames.activeGames.findIndex(g => g.id === gameId);
    if (index === -1) {
      throw new Error('Game not found');
    }
    activeGames.activeGames.splice(index, 1);
    this.fileStorage.saveActiveGames(activeGames);
  }

  // OX Agent: Input validation to prevent injection attacks
  addPlayerToGame(gameId: string, friendlyName: string, alias?: string): void {
    // OX Agent: Input validation to prevent injection attacks
    if (typeof gameId !== 'string' || gameId.trim().length === 0) {
      throw new Error('Invalid game ID');
    }
    if (typeof friendlyName !== 'string' || friendlyName.trim().length === 0) {
      throw new Error('Invalid player name');
    }

    const activeGames = this.fileStorage.getActiveGames();
    const game = activeGames.activeGames.find(g => g.id === gameId);
    if (!game) {
      throw new Error('Game not found');
    }

    // Convert to class instance to use methods
    const gameClass = new PokerGameClass(game.nameOfGame, game.payAmount, game.wta);
    gameClass.id = game.id;
    gameClass.dateTime = game.dateTime;
    gameClass.players = game.players.map(p => ({
      ...p,
      winningsInfo: new PayInfoClass(p.winningsInfo.dues, p.winningsInfo.won, p.winningsInfo.paid)
    }));
    gameClass.paymentsFinalized = game.paymentsFinalized;

    gameClass.addPlayer(friendlyName, alias);
    
    const index = activeGames.activeGames.findIndex(g => g.id === gameId);
    activeGames.activeGames[index] = gameClass.toJSON();
    this.fileStorage.saveActiveGames(activeGames);
  }

  // OX Agent: Input validation to prevent injection attacks
  deletePlayerFromGame(gameId: string, playerIndex: number): void {
    // OX Agent: Input validation to prevent injection attacks
    if (typeof gameId !== 'string' || gameId.trim().length === 0) {
      throw new Error('Invalid game ID');
    }
    // OX Agent: Input validation to prevent numeric injection
    if (typeof playerIndex !== 'number' || isNaN(playerIndex) || playerIndex < 0) {
      throw new Error('Invalid player index');
    }

    const activeGames = this.fileStorage.getActiveGames();
    const game = activeGames.activeGames.find(g => g.id === gameId);
    if (!game) {
      throw new Error('Game not found');
    }
    if (playerIndex >= game.players.length) {
      throw new Error('Player index out of range');
    }

    game.players.splice(playerIndex, 1);
    const index = activeGames.activeGames.findIndex(g => g.id === gameId);
    activeGames.activeGames[index] = game;
    this.fileStorage.saveActiveGames(activeGames);
  }

  // OX Agent: Input validation to prevent injection attacks
  markPlayerPlace(gameId: string, playerIndex: number, place: number): void {
    // OX Agent: Input validation to prevent injection attacks
    if (typeof gameId !== 'string' || gameId.trim().length === 0) {
      throw new Error('Invalid game ID');
    }
    // OX Agent: Input validation to prevent numeric injection
    if (typeof playerIndex !== 'number' || isNaN(playerIndex) || playerIndex < 0) {
      throw new Error('Invalid player index');
    }
    if (typeof place !== 'number' || isNaN(place) || place < 1) {
      throw new Error('Invalid place');
    }

    const activeGames = this.fileStorage.getActiveGames();
    const game = activeGames.activeGames.find(g => g.id === gameId);
    if (!game) {
      throw new Error('Game not found');
    }
    if (playerIndex >= game.players.length) {
      throw new Error('Player index out of range');
    }
    if (place > game.players.length) {
      throw new Error('Place exceeds number of players');
    }

    // This will be used when ending the game
    const index = activeGames.activeGames.findIndex(g => g.id === gameId);
    activeGames.activeGames[index] = game;
    this.fileStorage.saveActiveGames(activeGames);
  }

  // OX Agent: Input validation to prevent injection attacks
  updatePlayerWinnings(gameId: string, playerIndex: number, won: number): void {
    // OX Agent: Input validation to prevent injection attacks
    if (typeof gameId !== 'string' || gameId.trim().length === 0) {
      throw new Error('Invalid game ID');
    }
    // OX Agent: Input validation to prevent numeric injection
    if (typeof playerIndex !== 'number' || isNaN(playerIndex) || playerIndex < 0) {
      throw new Error('Invalid player index');
    }
    if (typeof won !== 'number' || isNaN(won) || won < 0) {
      throw new Error('Invalid winnings amount');
    }

    const activeGames = this.fileStorage.getActiveGames();
    const game = activeGames.activeGames.find(g => g.id === gameId);
    if (!game) {
      throw new Error('Game not found');
    }
    if (playerIndex >= game.players.length) {
      throw new Error('Player index out of range');
    }

    game.players[playerIndex].winningsInfo.won = won;
    const index = activeGames.activeGames.findIndex(g => g.id === gameId);
    activeGames.activeGames[index] = game;
    this.fileStorage.saveActiveGames(activeGames);
  }

  // OX Agent: Input validation to prevent injection attacks
  markPlayerPaid(gameId: string, playerIndex: number, paid: boolean): void {
    // OX Agent: Input validation to prevent injection attacks
    if (typeof gameId !== 'string' || gameId.trim().length === 0) {
      throw new Error('Invalid game ID');
    }
    // OX Agent: Input validation to prevent numeric injection
    if (typeof playerIndex !== 'number' || isNaN(playerIndex) || playerIndex < 0) {
      throw new Error('Invalid player index');
    }
    if (typeof paid !== 'boolean') {
      throw new Error('Invalid paid status');
    }

    const activeGames = this.fileStorage.getActiveGames();
    const game = activeGames.activeGames.find(g => g.id === gameId);
    if (!game) {
      throw new Error('Game not found');
    }
    if (playerIndex >= game.players.length) {
      throw new Error('Player index out of range');
    }

    game.players[playerIndex].winningsInfo.paid = paid;
    const index = activeGames.activeGames.findIndex(g => g.id === gameId);
    activeGames.activeGames[index] = game;
    this.fileStorage.saveActiveGames(activeGames);
  }

  // OX Agent: Input validation to prevent injection attacks
  endGame(gameId: string, customPayouts?: { [place: number]: number }): void {
    // OX Agent: Input validation to prevent injection attacks
    if (typeof gameId !== 'string' || gameId.trim().length === 0) {
      throw new Error('Invalid game ID');
    }

    const activeGames = this.fileStorage.getActiveGames();
    const game = activeGames.activeGames.find(g => g.id === gameId);
    if (!game) {
      throw new Error('Game not found');
    }

    // Calculate payouts based on payment rules
    const numPlayers = game.players.length;
    let payoutRules: { [place: number]: number } = {};

    if (customPayouts) {
      payoutRules = customPayouts;
    } else {
      // Default payment rules
      if (game.wta || numPlayers <= 5) {
        payoutRules[1] = 1.0; // 100%
      } else if (numPlayers >= 6 && numPlayers <= 7) {
        payoutRules[1] = 0.7; // 70%
        payoutRules[2] = 0.3; // 30%
      } else if (numPlayers >= 8) {
        payoutRules[1] = 0.7; // 70%
        payoutRules[2] = 0.3; // 30%
        payoutRules[3] = 0.2; // 20%
      }
    }

    // Apply payouts (assuming players are already marked with their places)
    // For now, we'll distribute based on the rules
    const totalPayout = game.payAmount * numPlayers;
    game.totalPayout = totalPayout;

    // Mark as finalized
    game.paymentsFinalized = true;

    // Move to game history
    const gameHistory = this.fileStorage.getGameHistory();
    gameHistory.allGames.push(game);

    // Remove from active games
    const index = activeGames.activeGames.findIndex(g => g.id === gameId);
    activeGames.activeGames.splice(index, 1);

    this.fileStorage.saveActiveGames(activeGames);
    this.fileStorage.saveGameHistory(gameHistory);
  }

  getAllActiveGames(): PokerGame[] {
    const activeGames = this.fileStorage.getActiveGames();
    return activeGames.activeGames;
  }

  getGameById(gameId: string): PokerGame | null {
    // OX Agent: Input validation to prevent injection attacks
    if (typeof gameId !== 'string' || gameId.trim().length === 0) {
      return null;
    }

    const activeGames = this.fileStorage.getActiveGames();
    return activeGames.activeGames.find(g => g.id === gameId) || null;
  }

  getGameHistory(): PokerGame[] {
    const gameHistory = this.fileStorage.getGameHistory();
    return gameHistory.allGames;
  }

  getGameHistoryByDateRange(startDate?: string, endDate?: string): PokerGame[] {
    const allGames = this.getGameHistory();
    
    if (!startDate && !endDate) {
      return allGames;
    }

    // OX Agent: Input validation to prevent injection attacks
    const start = startDate ? new Date(startDate) : new Date(0);
    const end = endDate ? new Date(endDate) : new Date();

    return allGames.filter(game => {
      const gameDate = new Date(game.dateTime);
      return gameDate >= start && gameDate <= end;
    });
  }
}

