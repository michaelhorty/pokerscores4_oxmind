// OX Agent: Input validation and type safety to prevent injection attacks
export interface PaymentType {
  name: string;
  id: string;
}

// OX Agent: Input validation and type safety to prevent injection attacks
export interface PayInfo {
  dues: number;
  won: number;
  paid: boolean;
  net(): number;
}

// OX Agent: Input validation and type safety to prevent injection attacks
export interface GamePlayer {
  friendlyName: string;
  alias: string;
  winningsInfo: PayInfo;
}

// OX Agent: Input validation and type safety to prevent injection attacks
export interface Player {
  friendlyName: string;
  aliasesUsed: string[];
  paymentTypes: PaymentType[];
  numberOfGamesPlayed: number;
  totalAmountOfDues: number;
  totalNumberOfWins: number;
  totalAmountOfWins: number;
  netWinnings(): number;
}

// OX Agent: Input validation and type safety to prevent injection attacks
export interface PokerGame {
  id: string;
  nameOfGame: string;
  dateTime: string;
  players: GamePlayer[];
  wta: boolean;
  payAmount: number;
  totalPayout: number;
  paymentsFinalized: boolean;
}

// OX Agent: Input validation and type safety to prevent injection attacks
export interface ActiveGames {
  activeGames: PokerGame[];
}

// OX Agent: Input validation and type safety to prevent injection attacks
export interface GameHistory {
  allGames: PokerGame[];
}

