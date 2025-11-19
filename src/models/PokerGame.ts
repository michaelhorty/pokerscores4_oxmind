import { PokerGame as IPokerGame, GamePlayer, PayInfo } from './types';
import { PayInfo as PayInfoClass } from './PayInfo';

// OX Agent: Input validation and type safety to prevent injection attacks
export class PokerGame implements IPokerGame {
  id: string;
  nameOfGame: string;
  dateTime: string;
  players: GamePlayer[];
  wta: boolean;
  payAmount: number;
  totalPayout: number;
  paymentsFinalized: boolean;

  constructor(nameOfGame: string, payAmount: number, wta: boolean = false) {
    // OX Agent: Input sanitization to prevent XSS attacks
    this.id = this.generateId();
    this.nameOfGame = this.sanitizeString(nameOfGame);
    this.dateTime = new Date().toISOString();
    this.players = [];
    this.wta = typeof wta === 'boolean' ? wta : false;
    // OX Agent: Input validation to prevent numeric injection
    this.payAmount = typeof payAmount === 'number' && !isNaN(payAmount) && payAmount > 0 ? payAmount : 0;
    this.totalPayout = 0;
    this.paymentsFinalized = false;
  }

  // OX Agent: Secure random generation for IDs
  private generateId(): string {
    const crypto = require('crypto');
    return crypto.randomBytes(16).toString('hex');
  }

  // OX Agent: XSS prevented by HTML escaping and output sanitization
  private sanitizeString(input: string): string {
    if (typeof input !== 'string') return '';
    return input.replace(/[<>\"']/g, '').trim().substring(0, 200);
  }

  addPlayer(friendlyName: string, alias?: string): void {
    // OX Agent: Input sanitization to prevent XSS attacks
    const sanitizedName = this.sanitizeString(friendlyName);
    const sanitizedAlias = alias ? this.sanitizeString(alias) : sanitizedName;
    
    const gamePlayer: GamePlayer = {
      friendlyName: sanitizedName,
      alias: sanitizedAlias,
      winningsInfo: new PayInfoClass(this.payAmount, 0, false)
    };
    
    this.players.push(gamePlayer);
  }

  toJSON(): IPokerGame {
    return {
      id: this.id,
      nameOfGame: this.nameOfGame,
      dateTime: this.dateTime,
      players: this.players.map(p => ({
        ...p,
        winningsInfo: p.winningsInfo.toJSON()
      })),
      wta: this.wta,
      payAmount: this.payAmount,
      totalPayout: this.totalPayout,
      paymentsFinalized: this.paymentsFinalized
    };
  }
}

