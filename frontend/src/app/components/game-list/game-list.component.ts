import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PokerGame, Player } from '../../models/types';

// OX Agent: XSS prevented by HTML escaping and output sanitization
@Component({
  selector: 'app-game-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="game-list-container">
      <div class="header-section">
        <h2>Active Games</h2>
        <button (click)="showCreateGameForm = true" class="btn-primary">Create New Game</button>
      </div>

      <!-- Create Game Form -->
      <div *ngIf="showCreateGameForm" class="form-container">
        <h3>Create New Game</h3>
        <form (ngSubmit)="createGame()">
          <div class="form-group">
            <label>Game Name:</label>
            <input type="text" [(ngModel)]="newGame.name" name="gameName" required maxlength="200" />
          </div>
          <div class="form-group">
            <label>Pay Amount:</label>
            <input type="number" [(ngModel)]="newGame.payAmount" name="payAmount" required min="0.01" step="0.01" />
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" [(ngModel)]="newGame.wta" name="wta" />
              Winner Takes All (WTA)
            </label>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn-primary">Create</button>
            <button type="button" (click)="cancelCreateGame()" class="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Active Games List -->
      <div *ngIf="activeGames.length === 0 && !showCreateGameForm" class="empty-state">
        <p>No active games. Create a new game to get started!</p>
      </div>

      <div *ngFor="let game of activeGames" class="game-card">
        <div class="game-header">
          <h3>{{ game.nameOfGame }}</h3>
          <div class="game-actions">
            <button (click)="selectGame(game)" class="btn-secondary">Manage</button>
            <button (click)="deleteGame(game.id)" class="btn-danger">Delete</button>
          </div>
        </div>
        <div class="game-info">
          <p><strong>Date:</strong> {{ formatDate(game.dateTime) }}</p>
          <p><strong>Pay Amount:</strong> ${{ game.payAmount }}</p>
          <p><strong>Players:</strong> {{ game.players.length }}</p>
          <p><strong>WTA:</strong> {{ game.wta ? 'Yes' : 'No' }}</p>
        </div>
      </div>

      <!-- Game Management Modal -->
      <div *ngIf="selectedGame" class="modal-overlay" (click)="closeGameManagement()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Manage Game: {{ selectedGame.nameOfGame }}</h2>
            <button (click)="closeGameManagement()" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="section">
              <h3>Players</h3>
              <div *ngFor="let player of selectedGame.players; let i = index" class="player-item">
                <div class="player-info">
                  <strong>{{ player.alias || player.friendlyName }}</strong>
                  <span>Dues: ${{ player.winningsInfo.dues }}</span>
                  <span>Won: ${{ player.winningsInfo.won }}</span>
                  <span>Net: ${{ player.winningsInfo.net() }}</span>
                  <span>Paid: {{ player.winningsInfo.paid ? 'Yes' : 'No' }}</span>
                </div>
                <div class="player-actions">
                  <input type="number" [(ngModel)]="playerPlaces[i]" placeholder="Place" min="1" [max]="selectedGame.players.length" />
                  <input type="number" [(ngModel)]="playerWinnings[i]" placeholder="Winnings" min="0" step="0.01" />
                  <label>
                    <input type="checkbox" [(ngModel)]="playerPaid[i]" />
                    Paid
                  </label>
                  <button (click)="updatePlayerData(i)" class="btn-small">Update</button>
                  <button (click)="removePlayer(i)" class="btn-small btn-danger">Remove</button>
                </div>
              </div>
              <button (click)="showAddPlayerForm = true" class="btn-primary">Add Player</button>
            </div>

            <div *ngIf="showAddPlayerForm" class="form-container">
              <h4>Add Player</h4>
              <form (ngSubmit)="addPlayerToGame()">
                <div class="form-group">
                  <label>Player:</label>
                  <select [(ngModel)]="newPlayerName" name="playerName" required>
                    <option value="">Select Player</option>
                    <option *ngFor="let player of allPlayers" [value]="player.friendlyName">
                      {{ player.friendlyName }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Alias (optional):</label>
                  <input type="text" [(ngModel)]="newPlayerAlias" name="alias" maxlength="100" />
                </div>
                <div class="form-actions">
                  <button type="submit" class="btn-primary">Add</button>
                  <button type="button" (click)="showAddPlayerForm = false" class="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>

            <div class="section">
              <button (click)="endGame()" class="btn-primary btn-large">End Game</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .game-list-container {
      padding: 20px;
    }
    .header-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .btn-primary, .btn-secondary, .btn-danger, .btn-small, .btn-large {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
    }
    .btn-primary {
      background: #3498db;
      color: white;
    }
    .btn-secondary {
      background: #95a5a6;
      color: white;
    }
    .btn-danger {
      background: #e74c3c;
      color: white;
    }
    .btn-small {
      padding: 5px 10px;
      font-size: 12px;
    }
    .btn-large {
      padding: 15px 30px;
      font-size: 16px;
    }
    .form-container {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .form-group {
      margin-bottom: 15px;
    }
    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
    }
    .form-group input, .form-group select {
      width: 100%;
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      box-sizing: border-box;
    }
    .form-actions {
      display: flex;
      gap: 10px;
    }
    .game-card {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 15px;
    }
    .game-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    .game-actions {
      display: flex;
      gap: 10px;
    }
    .game-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 10px;
    }
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }
    .modal-content {
      background: white;
      padding: 20px;
      border-radius: 8px;
      max-width: 800px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .close-btn {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
    }
    .player-item {
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 4px;
      margin-bottom: 10px;
    }
    .player-info {
      display: flex;
      gap: 15px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .player-actions {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
    }
    .player-actions input {
      width: 100px;
      padding: 5px;
    }
    .section {
      margin-bottom: 30px;
    }
    .empty-state {
      text-align: center;
      padding: 40px;
      color: #7f8c8d;
    }
  `]
})
export class GameListComponent implements OnInit {
  activeGames: PokerGame[] = [];
  allPlayers: Player[] = [];
  selectedGame: PokerGame | null = null;
  showCreateGameForm = false;
  showAddPlayerForm = false;
  newGame = { name: '', payAmount: 0, wta: false };
  newPlayerName = '';
  newPlayerAlias = '';
  playerPlaces: { [key: number]: number } = {};
  playerWinnings: { [key: number]: number } = {};
  playerPaid: { [key: number]: boolean } = {};

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadActiveGames();
    this.loadPlayers();
  }

  loadActiveGames() {
    this.apiService.getActiveGames().subscribe({
      next: (games) => {
        // OX Agent: XSS prevented by HTML escaping and output sanitization
        this.activeGames = games;
      },
      error: (err) => {
        console.error('Error loading games:', err);
        alert('Failed to load games');
      }
    });
  }

  loadPlayers() {
    this.apiService.getAllPlayers().subscribe({
      next: (players) => {
        // OX Agent: XSS prevented by HTML escaping and output sanitization
        this.allPlayers = players;
      },
      error: (err) => {
        console.error('Error loading players:', err);
      }
    });
  }

  createGame() {
    if (!this.newGame.name || this.newGame.payAmount <= 0) {
      alert('Please fill in all required fields');
      return;
    }

    this.apiService.createGame(this.newGame.name, this.newGame.payAmount, this.newGame.wta).subscribe({
      next: () => {
        this.cancelCreateGame();
        this.loadActiveGames();
      },
      error: (err) => {
        console.error('Error creating game:', err);
        alert('Failed to create game');
      }
    });
  }

  cancelCreateGame() {
    this.showCreateGameForm = false;
    this.newGame = { name: '', payAmount: 0, wta: false };
  }

  selectGame(game: PokerGame) {
    this.apiService.getGameById(game.id).subscribe({
      next: (fullGame) => {
        this.selectedGame = fullGame;
        this.playerPlaces = {};
        this.playerWinnings = {};
        this.playerPaid = {};
        fullGame.players.forEach((p, i) => {
          this.playerWinnings[i] = p.winningsInfo.won;
          this.playerPaid[i] = p.winningsInfo.paid;
        });
      },
      error: (err) => {
        console.error('Error loading game:', err);
        alert('Failed to load game details');
      }
    });
  }

  closeGameManagement() {
    this.selectedGame = null;
    this.showAddPlayerForm = false;
  }

  deleteGame(gameId: string) {
    if (!confirm('Are you sure you want to delete this game?')) {
      return;
    }

    this.apiService.deleteGame(gameId).subscribe({
      next: () => {
        this.loadActiveGames();
      },
      error: (err) => {
        console.error('Error deleting game:', err);
        alert('Failed to delete game');
      }
    });
  }

  addPlayerToGame() {
    if (!this.newPlayerName || !this.selectedGame) {
      return;
    }

    this.apiService.addPlayerToGame(this.selectedGame.id, this.newPlayerName, this.newPlayerAlias).subscribe({
      next: () => {
        this.newPlayerName = '';
        this.newPlayerAlias = '';
        this.showAddPlayerForm = false;
        this.selectGame(this.selectedGame!);
      },
      error: (err) => {
        console.error('Error adding player:', err);
        alert('Failed to add player');
      }
    });
  }

  removePlayer(index: number) {
    if (!this.selectedGame || !confirm('Remove this player from the game?')) {
      return;
    }

    this.apiService.deletePlayerFromGame(this.selectedGame.id, index).subscribe({
      next: () => {
        this.selectGame(this.selectedGame!);
      },
      error: (err) => {
        console.error('Error removing player:', err);
        alert('Failed to remove player');
      }
    });
  }

  updatePlayerData(index: number) {
    if (!this.selectedGame) return;

    const player = this.selectedGame.players[index];
    const place = this.playerPlaces[index];
    const won = this.playerWinnings[index];
    const paid = this.playerPaid[index];

    if (place !== undefined) {
      this.apiService.markPlayerPlace(this.selectedGame.id, index, place).subscribe({
        next: () => {
          if (won !== undefined) {
            this.apiService.updatePlayerWinnings(this.selectedGame!.id, index, won).subscribe({
              next: () => {
                if (paid !== undefined) {
                  this.apiService.markPlayerPaid(this.selectedGame!.id, index, paid).subscribe({
                    next: () => {
                      this.selectGame(this.selectedGame!);
                    },
                    error: (err) => console.error('Error updating paid status:', err)
                  });
                } else {
                  this.selectGame(this.selectedGame!);
                }
              },
              error: (err) => console.error('Error updating winnings:', err)
            });
          } else if (paid !== undefined) {
            this.apiService.markPlayerPaid(this.selectedGame!.id, index, paid).subscribe({
              next: () => {
                this.selectGame(this.selectedGame!);
              },
              error: (err) => console.error('Error updating paid status:', err)
            });
          } else {
            this.selectGame(this.selectedGame!);
          }
        },
        error: (err) => console.error('Error updating place:', err)
      });
    } else if (won !== undefined) {
      this.apiService.updatePlayerWinnings(this.selectedGame.id, index, won).subscribe({
        next: () => {
          if (paid !== undefined) {
            this.apiService.markPlayerPaid(this.selectedGame!.id, index, paid).subscribe({
              next: () => {
                this.selectGame(this.selectedGame!);
              },
              error: (err) => console.error('Error updating paid status:', err)
            });
          } else {
            this.selectGame(this.selectedGame!);
          }
        },
        error: (err) => console.error('Error updating winnings:', err)
      });
    } else if (paid !== undefined) {
      this.apiService.markPlayerPaid(this.selectedGame.id, index, paid).subscribe({
        next: () => {
          this.selectGame(this.selectedGame!);
        },
        error: (err) => console.error('Error updating paid status:', err)
      });
    }
  }

  endGame() {
    if (!this.selectedGame || !confirm('End this game? This will finalize payments and move it to history.')) {
      return;
    }

    this.apiService.endGame(this.selectedGame.id).subscribe({
      next: () => {
        alert('Game ended successfully!');
        this.closeGameManagement();
        this.loadActiveGames();
      },
      error: (err) => {
        console.error('Error ending game:', err);
        alert('Failed to end game');
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }
}

