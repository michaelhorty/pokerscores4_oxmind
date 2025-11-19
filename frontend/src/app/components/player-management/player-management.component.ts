import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Player, PaymentType } from '../../models/types';

// OX Agent: XSS prevented by HTML escaping and output sanitization
@Component({
  selector: 'app-player-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="player-management-container">
      <div class="header-section">
        <h2>Player Management</h2>
        <button (click)="showCreateForm = true" class="btn-primary">Add New Player</button>
      </div>

      <!-- Create Player Form -->
      <div *ngIf="showCreateForm" class="form-container">
        <h3>Add New Player</h3>
        <form (ngSubmit)="createPlayer()">
          <div class="form-group">
            <label>Friendly Name (required):</label>
            <input type="text" [(ngModel)]="newPlayer.friendlyName" name="friendlyName" required maxlength="100" />
          </div>
          <div class="form-group">
            <label>Payment Types (optional):</label>
            <div *ngFor="let pt of newPlayer.paymentTypes; let i = index" class="payment-type-item">
              <input type="text" [(ngModel)]="pt.name" [name]="'ptName' + i" placeholder="Payment Method Name" maxlength="100" />
              <input type="text" [(ngModel)]="pt.id" [name]="'ptId' + i" placeholder="Payment Method ID" maxlength="100" />
              <button type="button" (click)="removePaymentType(i)" class="btn-small btn-danger">Remove</button>
            </div>
            <button type="button" (click)="addPaymentType()" class="btn-secondary">Add Payment Type</button>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn-primary">Create Player</button>
            <button type="button" (click)="cancelCreate()" class="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Players List -->
      <div *ngIf="players.length === 0 && !showCreateForm" class="empty-state">
        <p>No players yet. Add a new player to get started!</p>
      </div>

      <div *ngFor="let player of players" class="player-card">
        <div class="player-header">
          <h3>{{ player.friendlyName }}</h3>
          <button (click)="editPlayer(player)" class="btn-secondary">Edit</button>
        </div>
        <div class="player-info">
          <p><strong>Games Played:</strong> {{ player.numberOfGamesPlayed }}</p>
          <p><strong>Total Dues:</strong> ${{ player.totalAmountOfDues }}</p>
          <p><strong>Total Wins:</strong> ${{ player.totalAmountOfWins }}</p>
          <p><strong>Net Winnings:</strong> ${{ player.netWinnings() }}</p>
          <p><strong>Aliases:</strong> {{ player.aliasesUsed.join(', ') || 'None' }}</p>
          <p><strong>Payment Types:</strong> {{ player.paymentTypes.length }}</p>
        </div>
      </div>

      <!-- Edit Player Modal -->
      <div *ngIf="editingPlayer" class="modal-overlay" (click)="closeEdit()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Edit Player: {{ editingPlayer.friendlyName }}</h2>
            <button (click)="closeEdit()" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="updatePlayer()">
              <div class="form-group">
                <label>Payment Types:</label>
                <div *ngFor="let pt of editPaymentTypes; let i = index" class="payment-type-item">
                  <input type="text" [(ngModel)]="pt.name" [name]="'editPtName' + i" placeholder="Payment Method Name" maxlength="100" />
                  <input type="text" [(ngModel)]="pt.id" [name]="'editPtId' + i" placeholder="Payment Method ID" maxlength="100" />
                  <button type="button" (click)="removeEditPaymentType(i)" class="btn-small btn-danger">Remove</button>
                </div>
                <button type="button" (click)="addEditPaymentType()" class="btn-secondary">Add Payment Type</button>
              </div>
              <div class="form-group">
                <label>Aliases:</label>
                <div *ngFor="let alias of editAliases; let i = index" class="alias-item">
                  <input type="text" [(ngModel)]="editAliases[i]" [name]="'alias' + i" maxlength="100" />
                  <button type="button" (click)="removeAlias(i)" class="btn-small btn-danger">Remove</button>
                </div>
                <button type="button" (click)="addAlias()" class="btn-secondary">Add Alias</button>
              </div>
              <div class="form-actions">
                <button type="submit" class="btn-primary">Update Player</button>
                <button type="button" (click)="closeEdit()" class="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .player-management-container {
      padding: 20px;
    }
    .header-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .btn-primary, .btn-secondary, .btn-danger, .btn-small {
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
    .form-group input {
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
    .player-card {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 15px;
    }
    .player-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    .player-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 10px;
    }
    .payment-type-item, .alias-item {
      display: flex;
      gap: 10px;
      margin-bottom: 10px;
      align-items: center;
    }
    .payment-type-item input, .alias-item input {
      flex: 1;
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
      max-width: 600px;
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
    .empty-state {
      text-align: center;
      padding: 40px;
      color: #7f8c8d;
    }
  `]
})
export class PlayerManagementComponent implements OnInit {
  players: Player[] = [];
  showCreateForm = false;
  editingPlayer: Player | null = null;
  newPlayer = { friendlyName: '', paymentTypes: [] as PaymentType[] };
  editPaymentTypes: PaymentType[] = [];
  editAliases: string[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadPlayers();
  }

  loadPlayers() {
    this.apiService.getAllPlayers().subscribe({
      next: (players) => {
        // OX Agent: XSS prevented by HTML escaping and output sanitization
        this.players = players;
      },
      error: (err) => {
        console.error('Error loading players:', err);
        alert('Failed to load players');
      }
    });
  }

  createPlayer() {
    if (!this.newPlayer.friendlyName) {
      alert('Please enter a friendly name');
      return;
    }

    this.apiService.createPlayer(
      this.newPlayer.friendlyName,
      this.newPlayer.paymentTypes.length > 0 ? this.newPlayer.paymentTypes : undefined
    ).subscribe({
      next: () => {
        this.cancelCreate();
        this.loadPlayers();
      },
      error: (err) => {
        console.error('Error creating player:', err);
        alert('Failed to create player');
      }
    });
  }

  cancelCreate() {
    this.showCreateForm = false;
    this.newPlayer = { friendlyName: '', paymentTypes: [] };
  }

  addPaymentType() {
    this.newPlayer.paymentTypes.push({ name: '', id: '' });
  }

  removePaymentType(index: number) {
    this.newPlayer.paymentTypes.splice(index, 1);
  }

  editPlayer(player: Player) {
    this.editingPlayer = player;
    this.editPaymentTypes = [...player.paymentTypes];
    this.editAliases = [...player.aliasesUsed];
  }

  closeEdit() {
    this.editingPlayer = null;
    this.editPaymentTypes = [];
    this.editAliases = [];
  }

  updatePlayer() {
    if (!this.editingPlayer) return;

    this.apiService.updatePlayer(
      this.editingPlayer.friendlyName,
      this.editPaymentTypes.length > 0 ? this.editPaymentTypes : undefined,
      this.editAliases.length > 0 ? this.editAliases : undefined
    ).subscribe({
      next: () => {
        this.closeEdit();
        this.loadPlayers();
      },
      error: (err) => {
        console.error('Error updating player:', err);
        alert('Failed to update player');
      }
    });
  }

  addEditPaymentType() {
    this.editPaymentTypes.push({ name: '', id: '' });
  }

  removeEditPaymentType(index: number) {
    this.editPaymentTypes.splice(index, 1);
  }

  addAlias() {
    this.editAliases.push('');
  }

  removeAlias(index: number) {
    this.editAliases.splice(index, 1);
  }
}

