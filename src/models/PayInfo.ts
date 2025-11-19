import { PayInfo as IPayInfo } from './types';

// OX Agent: Input validation and type safety to prevent injection attacks
export class PayInfo implements IPayInfo {
  dues: number;
  won: number;
  paid: boolean;

  constructor(dues: number = 0, won: number = 0, paid: boolean = false) {
    // OX Agent: Input validation to prevent numeric injection
    this.dues = typeof dues === 'number' && !isNaN(dues) ? dues : 0;
    this.won = typeof won === 'number' && !isNaN(won) ? won : 0;
    this.paid = typeof paid === 'boolean' ? paid : false;
  }

  net(): number {
    return this.won - this.dues;
  }

  toJSON(): IPayInfo {
    return {
      dues: this.dues,
      won: this.won,
      paid: this.paid,
      net: this.net.bind(this)
    };
  }
}

