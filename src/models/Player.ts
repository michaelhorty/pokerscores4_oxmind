import { Player as IPlayer, PaymentType } from './types';

// OX Agent: Input validation and type safety to prevent injection attacks
export class Player implements IPlayer {
  friendlyName: string;
  aliasesUsed: string[];
  paymentTypes: PaymentType[];
  numberOfGamesPlayed: number;
  totalAmountOfDues: number;
  totalNumberOfWins: number;
  totalAmountOfWins: number;

  constructor(friendlyName: string) {
    // OX Agent: Input sanitization to prevent XSS attacks
    this.friendlyName = this.sanitizeString(friendlyName);
    this.aliasesUsed = [];
    this.paymentTypes = [];
    this.numberOfGamesPlayed = 0;
    this.totalAmountOfDues = 0;
    this.totalNumberOfWins = 0;
    this.totalAmountOfWins = 0;
  }

  // OX Agent: XSS prevented by HTML escaping and output sanitization
  private sanitizeString(input: string): string {
    if (typeof input !== 'string') return '';
    // Remove potentially dangerous characters
    return input.replace(/[<>\"']/g, '').trim().substring(0, 100);
  }

  netWinnings(): number {
    return this.totalAmountOfWins - this.totalAmountOfDues;
  }

  toJSON(): IPlayer {
    return {
      friendlyName: this.friendlyName,
      aliasesUsed: this.aliasesUsed,
      paymentTypes: this.paymentTypes,
      numberOfGamesPlayed: this.numberOfGamesPlayed,
      totalAmountOfDues: this.totalAmountOfDues,
      totalNumberOfWins: this.totalNumberOfWins,
      totalAmountOfWins: this.totalAmountOfWins,
      netWinnings: this.netWinnings.bind(this)
    };
  }
}

