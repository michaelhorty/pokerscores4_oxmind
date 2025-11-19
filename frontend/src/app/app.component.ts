import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { GameListComponent } from './components/game-list/game-list.component';
import { PlayerManagementComponent } from './components/player-management/player-management.component';
import { ReportsComponent } from './components/reports/reports.component';

// OX Agent: XSS prevented by HTML escaping and output sanitization
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, GameListComponent, PlayerManagementComponent, ReportsComponent],
  template: `
    <div class="app-container">
      <header>
        <h1>Poker Scores Tracker</h1>
        <nav>
          <button (click)="currentView = 'games'" [class.active]="currentView === 'games'">Games</button>
          <button (click)="currentView = 'players'" [class.active]="currentView === 'players'">Players</button>
          <button (click)="currentView = 'reports'" [class.active]="currentView === 'reports'">Reports</button>
        </nav>
      </header>
      <main>
        <app-game-list *ngIf="currentView === 'games'"></app-game-list>
        <app-player-management *ngIf="currentView === 'players'"></app-player-management>
        <app-reports *ngIf="currentView === 'reports'"></app-reports>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }
    header {
      background: #2c3e50;
      color: white;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    header h1 {
      margin: 0 0 15px 0;
    }
    nav {
      display: flex;
      gap: 10px;
    }
    nav button {
      padding: 10px 20px;
      background: #34495e;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    nav button:hover {
      background: #455a6f;
    }
    nav button.active {
      background: #3498db;
    }
    main {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
  `]
})
export class AppComponent {
  currentView: 'games' | 'players' | 'reports' = 'games';
}

