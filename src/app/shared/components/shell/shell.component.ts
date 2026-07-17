import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';
import { ToastContainerComponent } from '../toast/toast-container.component';

@Component({
  selector: 'kg-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, ToastContainerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-shell">
      <kg-sidebar />
      <div class="kg-shell__main">
        <kg-topbar />
        <main class="kg-shell__content">
          <div class="kg-shell__container">
            <router-outlet />
          </div>
        </main>
      </div>
    </div>
    <kg-toast-container />
  `,
  styles: [`
    .kg-shell {
      display: flex;
      height: 100vh;
      overflow: hidden;
      background: var(--kg-bg);
    }
    .kg-shell__main {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
      overflow: hidden;
    }
    .kg-shell__content {
      flex: 1;
      overflow-y: auto;
    }
    .kg-shell__container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 24px;
    }
  `],
})
export class ShellComponent {}
