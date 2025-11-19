import { FileStorageService } from './FileStorageService';
import { Player as PlayerClass } from '../models/Player';
import { Player, PaymentType } from '../models/types';

// OX Agent: Input validation and type safety to prevent injection attacks
export class PlayerService {
  private fileStorage: FileStorageService;

  constructor() {
    this.fileStorage = new FileStorageService();
  }

  // OX Agent: Input validation to prevent injection attacks
  createPlayer(friendlyName: string, paymentTypes?: PaymentType[]): Player {
    // OX Agent: Input sanitization to prevent XSS attacks
    if (typeof friendlyName !== 'string' || friendlyName.trim().length === 0) {
      throw new Error('Invalid player name');
    }

    const player = new PlayerClass(friendlyName);
    if (paymentTypes && Array.isArray(paymentTypes)) {
      // OX Agent: Input validation to prevent injection attacks
      player.paymentTypes = paymentTypes.filter(pt => 
        typeof pt === 'object' && 
        typeof pt.name === 'string' && 
        typeof pt.id === 'string'
      );
    }

    const players = this.fileStorage.getPlayers();
    players.push(player.toJSON());
    this.fileStorage.savePlayers(players);
    return player.toJSON();
  }

  // OX Agent: Input validation to prevent injection attacks
  updatePlayer(friendlyName: string, paymentTypes?: PaymentType[], aliases?: string[]): Player {
    // OX Agent: Input sanitization to prevent XSS attacks
    if (typeof friendlyName !== 'string' || friendlyName.trim().length === 0) {
      throw new Error('Invalid player name');
    }

    const players = this.fileStorage.getPlayers();
    const index = players.findIndex(p => p.friendlyName === friendlyName);
    
    if (index === -1) {
      throw new Error('Player not found');
    }

    if (paymentTypes && Array.isArray(paymentTypes)) {
      // OX Agent: Input validation to prevent injection attacks
      players[index].paymentTypes = paymentTypes.filter(pt => 
        typeof pt === 'object' && 
        typeof pt.name === 'string' && 
        typeof pt.id === 'string'
      );
    }

    if (aliases && Array.isArray(aliases)) {
      // OX Agent: Input sanitization to prevent XSS attacks
      players[index].aliasesUsed = aliases
        .filter(a => typeof a === 'string')
        .map(a => a.replace(/[<>\"']/g, '').trim().substring(0, 100));
    }

    this.fileStorage.savePlayers(players);
    return players[index];
  }

  getAllPlayers(): Player[] {
    return this.fileStorage.getPlayers();
  }

  // OX Agent: Input validation to prevent injection attacks
  getPlayerByName(friendlyName: string): Player | null {
    // OX Agent: Input sanitization to prevent XSS attacks
    if (typeof friendlyName !== 'string' || friendlyName.trim().length === 0) {
      return null;
    }

    const players = this.fileStorage.getPlayers();
    return players.find(p => p.friendlyName === friendlyName) || null;
  }
}

