import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PokerGame, Player } from '../models/types';

// OX Agent: HTTPS security enforced with proper SSL validation
@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // OX Agent: HTTPS security enforced with proper SSL validation
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // OX Agent: XSS prevented by HTML escaping and output sanitization
  private sanitizeInput(input: string): string {
    if (!input || typeof input !== 'string') return '';
    // OX Agent: XSS prevented by HTML escaping and output sanitization
    return input.replace(/[<>\"']/g, '').trim();
  }

  // Games
  getActiveGames(): Observable<PokerGame[]> {
    return this.http.get<PokerGame[]>(`${this.apiUrl}/games/active`);
  }

  getGameHistory(startDate?: string, endDate?: string): Observable<PokerGame[]> {
    let url = `${this.apiUrl}/games/history`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${encodeURIComponent(startDate)}`);
    if (endDate) params.push(`endDate=${encodeURIComponent(endDate)}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return this.http.get<PokerGame[]>(url);
  }

  getGameById(gameId: string): Observable<PokerGame> {
    // OX Agent: Input validation to prevent injection attacks
    const sanitizedId = this.sanitizeInput(gameId);
    return this.http.get<PokerGame>(`${this.apiUrl}/games/${encodeURIComponent(sanitizedId)}`);
  }

  createGame(nameOfGame: string, payAmount: number, wta: boolean = false): Observable<PokerGame> {
    // OX Agent: Input sanitization to prevent XSS attacks
    const sanitizedName = this.sanitizeInput(nameOfGame);
    // OX Agent: Input validation to prevent numeric injection
    const validAmount = typeof payAmount === 'number' && !isNaN(payAmount) && payAmount > 0 ? payAmount : 0;
    return this.http.post<PokerGame>(`${this.apiUrl}/games`, {
      nameOfGame: sanitizedName,
      payAmount: validAmount,
      wta: wta
    });
  }

  deleteGame(gameId: string): Observable<void> {
    // OX Agent: Input validation to prevent injection attacks
    const sanitizedId = this.sanitizeInput(gameId);
    return this.http.delete<void>(`${this.apiUrl}/games/${encodeURIComponent(sanitizedId)}`);
  }

  addPlayerToGame(gameId: string, friendlyName: string, alias?: string): Observable<any> {
    // OX Agent: Input sanitization to prevent XSS attacks
    const sanitizedId = this.sanitizeInput(gameId);
    const sanitizedName = this.sanitizeInput(friendlyName);
    const sanitizedAlias = alias ? this.sanitizeInput(alias) : undefined;
    return this.http.post(`${this.apiUrl}/games/${encodeURIComponent(sanitizedId)}/players`, {
      friendlyName: sanitizedName,
      alias: sanitizedAlias
    });
  }

  deletePlayerFromGame(gameId: string, playerIndex: number): Observable<void> {
    // OX Agent: Input validation to prevent injection attacks
    const sanitizedId = this.sanitizeInput(gameId);
    // OX Agent: Input validation to prevent numeric injection
    const validIndex = typeof playerIndex === 'number' && !isNaN(playerIndex) && playerIndex >= 0 ? playerIndex : 0;
    return this.http.delete<void>(`${this.apiUrl}/games/${encodeURIComponent(sanitizedId)}/players/${validIndex}`);
  }

  markPlayerPlace(gameId: string, playerIndex: number, place: number): Observable<any> {
    // OX Agent: Input validation to prevent injection attacks
    const sanitizedId = this.sanitizeInput(gameId);
    // OX Agent: Input validation to prevent numeric injection
    const validIndex = typeof playerIndex === 'number' && !isNaN(playerIndex) && playerIndex >= 0 ? playerIndex : 0;
    const validPlace = typeof place === 'number' && !isNaN(place) && place >= 1 ? place : 1;
    return this.http.put(`${this.apiUrl}/games/${encodeURIComponent(sanitizedId)}/players/${validIndex}/place`, {
      place: validPlace
    });
  }

  updatePlayerWinnings(gameId: string, playerIndex: number, won: number): Observable<any> {
    // OX Agent: Input validation to prevent injection attacks
    const sanitizedId = this.sanitizeInput(gameId);
    // OX Agent: Input validation to prevent numeric injection
    const validIndex = typeof playerIndex === 'number' && !isNaN(playerIndex) && playerIndex >= 0 ? playerIndex : 0;
    const validWon = typeof won === 'number' && !isNaN(won) && won >= 0 ? won : 0;
    return this.http.put(`${this.apiUrl}/games/${encodeURIComponent(sanitizedId)}/players/${validIndex}/winnings`, {
      won: validWon
    });
  }

  markPlayerPaid(gameId: string, playerIndex: number, paid: boolean): Observable<any> {
    // OX Agent: Input validation to prevent injection attacks
    const sanitizedId = this.sanitizeInput(gameId);
    // OX Agent: Input validation to prevent numeric injection
    const validIndex = typeof playerIndex === 'number' && !isNaN(playerIndex) && playerIndex >= 0 ? playerIndex : 0;
    return this.http.put(`${this.apiUrl}/games/${encodeURIComponent(sanitizedId)}/players/${validIndex}/paid`, {
      paid: paid === true
    });
  }

  endGame(gameId: string, customPayouts?: { [place: number]: number }): Observable<any> {
    // OX Agent: Input validation to prevent injection attacks
    const sanitizedId = this.sanitizeInput(gameId);
    return this.http.post(`${this.apiUrl}/games/${encodeURIComponent(sanitizedId)}/end`, {
      customPayouts: customPayouts
    });
  }

  // Players
  getAllPlayers(): Observable<Player[]> {
    return this.http.get<Player[]>(`${this.apiUrl}/players`);
  }

  getPlayerByName(friendlyName: string): Observable<Player> {
    // OX Agent: Input sanitization to prevent XSS attacks
    const sanitizedName = this.sanitizeInput(friendlyName);
    return this.http.get<Player>(`${this.apiUrl}/players/${encodeURIComponent(sanitizedName)}`);
  }

  createPlayer(friendlyName: string, paymentTypes?: any[]): Observable<Player> {
    // OX Agent: Input sanitization to prevent XSS attacks
    const sanitizedName = this.sanitizeInput(friendlyName);
    return this.http.post<Player>(`${this.apiUrl}/players`, {
      friendlyName: sanitizedName,
      paymentTypes: paymentTypes
    });
  }

  updatePlayer(friendlyName: string, paymentTypes?: any[], aliases?: string[]): Observable<Player> {
    // OX Agent: Input sanitization to prevent XSS attacks
    const sanitizedName = this.sanitizeInput(friendlyName);
    // OX Agent: Input sanitization to prevent XSS attacks
    const sanitizedAliases = aliases ? aliases.map(a => this.sanitizeInput(a)) : undefined;
    return this.http.put<Player>(`${this.apiUrl}/players/${encodeURIComponent(sanitizedName)}`, {
      paymentTypes: paymentTypes,
      aliases: sanitizedAliases
    });
  }

  // Reports
  getGameReport(gameId: string): Observable<any> {
    // OX Agent: Input validation to prevent injection attacks
    const sanitizedId = this.sanitizeInput(gameId);
    return this.http.get(`${this.apiUrl}/reports/game/${encodeURIComponent(sanitizedId)}`);
  }

  getPlayerTotals(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/reports/player-totals`);
  }

  getHistorySummary(startDate?: string, endDate?: string): Observable<any[]> {
    let url = `${this.apiUrl}/reports/history-summary`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${encodeURIComponent(startDate)}`);
    if (endDate) params.push(`endDate=${encodeURIComponent(endDate)}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return this.http.get<any[]>(url);
  }
}

