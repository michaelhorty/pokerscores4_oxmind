import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

// OX Agent: XSS prevented by HTML escaping and output sanitization
@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="reports-container">
      <h2>Game Reports</h2>

      <div class="report-section">
        <h3>Player Totals (All Games)</h3>
        <button (click)="loadPlayerTotals()" class="btn-primary">Load Report</button>
        <div *ngIf="playerTotals.length > 0" class="report-table">
          <table>
            <thead>
              <tr>
                <th>Player Name</th>
                <th>Total Games</th>
                <th>Total Dues</th>
                <th>Total Won</th>
                <th>Total Net</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let player of playerTotals">
                <td>{{ player.friendlyName }}</td>
                <td>{{ player.totalGames }}</td>
                <td>${{ player.totalDues }}</td>
                <td>${{ player.totalWon }}</td>
                <td [class.positive]="player.totalNet > 0" [class.negative]="player.totalNet < 0">
                  ${{ player.totalNet }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="report-section">
        <h3>Game History Summary</h3>
        <div class="form-group">
          <label>Start Date (optional):</label>
          <input type="date" [(ngModel)]="startDate" />
        </div>
        <div class="form-group">
          <label>End Date (optional):</label>
          <input type="date" [(ngModel)]="endDate" />
        </div>
        <button (click)="loadHistorySummary()" class="btn-primary">Load Summary</button>
        <div *ngIf="historySummary.length > 0" class="report-table">
          <table>
            <thead>
              <tr>
                <th>Player Name</th>
                <th>Total Games</th>
                <th>Total Winnings</th>
                <th>Total Dues</th>
                <th>Total Net</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let player of historySummary">
                <td>{{ player.friendlyName }}</td>
                <td>{{ player.totalGames }}</td>
                <td>${{ player.totalWinnings }}</td>
                <td>${{ player.totalDues }}</td>
                <td [class.positive]="player.totalNet > 0" [class.negative]="player.totalNet < 0">
                  ${{ player.totalNet }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="report-section">
        <h3>Game Details</h3>
        <div class="form-group">
          <label>Game ID:</label>
          <input type="text" [(ngModel)]="gameIdForReport" placeholder="Enter game ID" />
        </div>
        <button (click)="loadGameReport()" class="btn-primary">Load Game Report</button>
        <div *ngIf="gameReport" class="game-report">
          <h4>{{ gameReport.nameOfGame }}</h4>
          <p><strong>Date:</strong> {{ formatDate(gameReport.dateTime) }}</p>
          <table>
            <thead>
              <tr>
                <th>Player Name</th>
                <th>Alias</th>
                <th>Dues</th>
                <th>Won</th>
                <th>Net</th>
                <th>Paid</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let player of gameReport.players">
                <td>{{ player.friendlyName }}</td>
                <td>{{ player.alias }}</td>
                <td>${{ player.dues }}</td>
                <td>${{ player.won }}</td>
                <td [class.positive]="player.net > 0" [class.negative]="player.net < 0">
                  ${{ player.net }}
                </td>
                <td>{{ player.paid ? 'Yes' : 'No' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reports-container {
      padding: 20px;
    }
    .report-section {
      margin-bottom: 40px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
    }
    .btn-primary {
      padding: 10px 20px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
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
      max-width: 300px;
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      box-sizing: border-box;
    }
    .report-table {
      overflow-x: auto;
      margin-top: 20px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #ddd;
    }
    th {
      background: #34495e;
      color: white;
      font-weight: bold;
    }
    tr:hover {
      background: #f5f5f5;
    }
    .positive {
      color: #27ae60;
      font-weight: bold;
    }
    .negative {
      color: #e74c3c;
      font-weight: bold;
    }
    .game-report {
      margin-top: 20px;
      padding: 20px;
      background: white;
      border-radius: 8px;
    }
  `]
})
export class ReportsComponent implements OnInit {
  playerTotals: any[] = [];
  historySummary: any[] = [];
  gameReport: any = null;
  startDate = '';
  endDate = '';
  gameIdForReport = '';

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    // Optionally load default reports
  }

  loadPlayerTotals() {
    this.apiService.getPlayerTotals().subscribe({
      next: (data) => {
        // OX Agent: XSS prevented by HTML escaping and output sanitization
        this.playerTotals = data;
      },
      error: (err) => {
        console.error('Error loading player totals:', err);
        alert('Failed to load player totals');
      }
    });
  }

  loadHistorySummary() {
    this.apiService.getHistorySummary(
      this.startDate || undefined,
      this.endDate || undefined
    ).subscribe({
      next: (data) => {
        // OX Agent: XSS prevented by HTML escaping and output sanitization
        this.historySummary = data;
      },
      error: (err) => {
        console.error('Error loading history summary:', err);
        alert('Failed to load history summary');
      }
    });
  }

  loadGameReport() {
    if (!this.gameIdForReport) {
      alert('Please enter a game ID');
      return;
    }

    this.apiService.getGameReport(this.gameIdForReport).subscribe({
      next: (data) => {
        // OX Agent: XSS prevented by HTML escaping and output sanitization
        this.gameReport = data;
      },
      error: (err) => {
        console.error('Error loading game report:', err);
        alert('Failed to load game report');
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }
}

