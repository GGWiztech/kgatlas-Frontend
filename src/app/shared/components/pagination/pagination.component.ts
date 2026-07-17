import { Component, input, output, computed, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule, ChevronLeft, ChevronRight } from 'lucide-angular';

@Component({
  selector: 'kg-pagination',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (totalPages() > 1) {
      <div class="kg-pagination">
        <p class="kg-pagination__info">
          Showing <strong>{{ from() }}–{{ to() }}</strong> of <strong>{{ totalCount() }}</strong> results
        </p>

        <nav class="kg-pagination__nav" aria-label="Pagination">
          <button
            class="kg-pagination__btn"
            [disabled]="currentPage() <= 1"
            (click)="goTo(currentPage() - 1)"
            aria-label="Previous page"
          >
            <lucide-icon [img]="ChevronLeftIcon" size="16" />
          </button>

          @for (page of pageNumbers(); track $index) {
            @if (page === -1) {
              <span class="kg-pagination__ellipsis">…</span>
            } @else {
              <button
                class="kg-pagination__btn"
                [class.kg-pagination__btn--active]="page === currentPage()"
                [attr.aria-current]="page === currentPage() ? 'page' : null"
                (click)="goTo(page)"
              >
                {{ page }}
              </button>
            }
          }

          <button
            class="kg-pagination__btn"
            [disabled]="currentPage() >= totalPages()"
            (click)="goTo(currentPage() + 1)"
            aria-label="Next page"
          >
            <lucide-icon [img]="ChevronRightIcon" size="16" />
          </button>
        </nav>
      </div>
    }
  `,
  styles: [`
    .kg-pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .kg-pagination__info {
      font-size: 13px;
      color: var(--kg-text-secondary);
    }
    .kg-pagination__info strong { color: var(--kg-text-primary); font-weight: 500; }
    .kg-pagination__nav {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .kg-pagination__btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid var(--kg-border);
      background: var(--kg-bg);
      color: var(--kg-text-secondary);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.15s, color 0.15s;
    }
    .kg-pagination__btn:hover:not(:disabled):not(.kg-pagination__btn--active) {
      background: var(--kg-bg-muted);
      color: var(--kg-text-primary);
    }
    .kg-pagination__btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .kg-pagination__btn--active {
      background: var(--kg-brand-900);
      color: white;
      border-color: var(--kg-brand-900);
    }
    .kg-pagination__ellipsis {
      width: 32px;
      text-align: center;
      font-size: 13px;
      color: var(--kg-text-secondary);
    }
  `],
})
export class PaginationComponent {
  readonly currentPage = input.required<number>();
  readonly totalPages  = input.required<number>();
  readonly totalCount  = input.required<number>();
  readonly pageSize    = input.required<number>();

  readonly pageChange = output<number>();

  readonly ChevronLeftIcon  = ChevronLeft;
  readonly ChevronRightIcon = ChevronRight;

  readonly from = computed(() => (this.currentPage() - 1) * this.pageSize() + 1);
  readonly to   = computed(() => Math.min(this.currentPage() * this.pageSize(), this.totalCount()));

  readonly pageNumbers = computed<number[]>(() => {
    const total = this.totalPages();
    const current = this.currentPage();

    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const pages: number[] = [1];
    if (current > 3) pages.push(-1); // ellipsis

    const start = Math.max(2, current - 1);
    const end   = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    if (current < total - 2) pages.push(-1);
    pages.push(total);

    return pages;
  });

  goTo(page: number): void {
    if (page >= 1 && page <= this.totalPages() && page !== this.currentPage()) {
      this.pageChange.emit(page);
    }
  }
}
