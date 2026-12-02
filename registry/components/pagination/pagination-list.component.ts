import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../shared/utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'sanring-pagination-list',
  standalone: true,
  template: `<ng-content></ng-content>`,
  host: {
    '[class]': 'listClass()',
  },
})
export class PaginationListComponent {
  readonly class = input<string | undefined>();

  protected readonly listClass = computed(() => cn('flex min-w-0 flex-wrap items-center justify-center gap-1', this.class()));
}
