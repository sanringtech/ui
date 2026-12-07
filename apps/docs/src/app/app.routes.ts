import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/docs-shell.component').then((m) => m.DocsShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home-page.component').then((m) => m.HomePageComponent),
      },
      {
        path: '',
        loadComponent: () =>
          import('./layouts/docs-article-shell.component').then((m) => m.DocsArticleShellComponent),
        children: [
          {
            path: 'introduction',
            loadComponent: () =>
              import('./pages/introduction/introduction-page.component').then(
                (m) => m.IntroductionPageComponent,
              ),
          },
          {
            path: 'theming',
            loadComponent: () =>
              import('./pages/theming/theming-page.component').then((m) => m.ThemingPageComponent),
          },
          {
            path: 'cli',
            loadComponent: () =>
              import('./pages/cli/cli-page.component').then((m) => m.CliPageComponent),
          },
          {
            path: 'mcp',
            loadComponent: () =>
              import('./pages/mcp/mcp-page.component').then((m) => m.McpPageComponent),
          },
          {
            path: 'registry',
            loadComponent: () =>
              import('./pages/registry/registry-page.component').then(
                (m) => m.RegistryPageComponent,
              ),
          },
          {
            path: 'blocks',
            children: [
              {
                path: '',
                loadComponent: () =>
                  import('./pages/blocks/blocks-page.component').then((m) => m.BlocksPageComponent),
              },
              {
                path: 'dashboard-shell',
                loadComponent: () =>
                  import('./pages/blocks/dashboard-shell/dashboard-shell-block-page.component').then(
                    (m) => m.DashboardShellBlockPageComponent,
                  ),
              },
              {
                path: 'login',
                loadComponent: () =>
                  import('./pages/blocks/login/login-block-page.component').then(
                    (m) => m.LoginBlockPageComponent,
                  ),
              },
              {
                path: 'table-page',
                loadComponent: () =>
                  import('./pages/blocks/table-page/table-page-block-page.component').then(
                    (m) => m.TablePageBlockPageComponent,
                  ),
              },
              {
                path: 'org-chart',
                loadComponent: () =>
                  import('./pages/blocks/org-chart/org-chart-block-page.component').then(
                    (m) => m.OrgChartBlockPageComponent,
                  ),
              },
              {
                path: 'account-menu',
                loadComponent: () =>
                  import('./pages/blocks/account-menu/account-menu-block-page.component').then(
                    (m) => m.AccountMenuBlockPageComponent,
                  ),
              },
              {
                path: 'app-footer',
                loadComponent: () =>
                  import('./pages/blocks/app-footer/app-footer-block-page.component').then(
                    (m) => m.AppFooterBlockPageComponent,
                  ),
              },
              {
                path: 'notification-bell',
                loadComponent: () =>
                  import('./pages/blocks/notification-bell/notification-bell-block-page.component').then(
                    (m) => m.NotificationBellBlockPageComponent,
                  ),
              },
              {
                path: 'announcement-banner',
                loadComponent: () =>
                  import('./pages/blocks/announcement-banner/announcement-banner-block-page.component').then(
                    (m) => m.AnnouncementBannerBlockPageComponent,
                  ),
              },
            ],
          },
          {
            path: 'changelog',
            redirectTo: 'version-notes',
            pathMatch: 'full',
          },
          {
            path: 'version-notes',
            loadComponent: () =>
              import('./pages/changelog/changelog-page.component').then(
                (m) => m.ChangelogPageComponent,
              ),
          },
          {
            path: 'roadmap',
            loadComponent: () =>
              import('./pages/roadmap/roadmap-page.component').then((m) => m.RoadmapPageComponent),
          },
          {
            path: 'components',
            loadComponent: () =>
              import('./layouts/component-docs-layout.component').then(
                (m) => m.ComponentDocsLayoutComponent,
              ),
            children: [
              {
                path: '',
                loadComponent: () =>
                  import('./pages/components/components-page.component').then(
                    (m) => m.ComponentsPageComponent,
                  ),
              },
              {
                path: 'accordion',
                loadComponent: () =>
                  import('./pages/components/accordion/accordion-page.component').then(
                    (m) => m.AccordionPageComponent,
                  ),
              },
              {
                path: 'breadcrumb',
                loadComponent: () =>
                  import('./pages/components/breadcrumb/breadcrumb-page.component').then(
                    (m) => m.BreadcrumbPageComponent,
                  ),
              },
              {
                path: 'alert',
                loadComponent: () =>
                  import('./pages/components/alert/alert-page.component').then(
                    (m) => m.AlertPageComponent,
                  ),
              },
              {
                path: 'alert-dialog',
                loadComponent: () =>
                  import('./pages/components/alert-dialog/alert-dialog-page.component').then(
                    (m) => m.AlertDialogPageComponent,
                  ),
              },
              {
                path: 'aspect-ratio',
                loadComponent: () =>
                  import('./pages/components/aspect-ratio/aspect-ratio-page.component').then(
                    (m) => m.AspectRatioPageComponent,
                  ),
              },
              {
                path: 'avatar',
                loadComponent: () =>
                  import('./pages/components/avatar/avatar-page.component').then(
                    (m) => m.AvatarPageComponent,
                  ),
              },
              {
                path: 'badge',
                loadComponent: () =>
                  import('./pages/components/badge/badge-page.component').then(
                    (m) => m.BadgePageComponent,
                  ),
              },
              {
                path: 'button',
                loadComponent: () =>
                  import('./pages/components/button/button-page.component').then(
                    (m) => m.ButtonPageComponent,
                  ),
              },
              {
                path: 'calendar',
                loadComponent: () =>
                  import('./pages/components/calendar/calendar-page.component').then(
                    (m) => m.CalendarPageComponent,
                  ),
              },
              {
                path: 'card',
                loadComponent: () =>
                  import('./pages/components/card/card-page.component').then(
                    (m) => m.CardPageComponent,
                  ),
              },
              {
                path: 'carousel',
                loadComponent: () =>
                  import('./pages/components/carousel/carousel-page.component').then(
                    (m) => m.CarouselPageComponent,
                  ),
              },
              {
                path: 'checkbox',
                loadComponent: () =>
                  import('./pages/components/checkbox/checkbox-page.component').then(
                    (m) => m.CheckboxPageComponent,
                  ),
              },
              {
                path: 'collapsible',
                loadComponent: () =>
                  import('./pages/components/collapsible/collapsible-page.component').then(
                    (m) => m.CollapsiblePageComponent,
                  ),
              },
              {
                path: 'color-picker',
                loadComponent: () =>
                  import('./pages/components/color-picker/color-picker-page.component').then(
                    (m) => m.ColorPickerPageComponent,
                  ),
              },
              {
                path: 'command',
                loadComponent: () =>
                  import('./pages/components/command/command-page.component').then(
                    (m) => m.CommandPageComponent,
                  ),
              },
              {
                path: 'combobox',
                loadComponent: () =>
                  import('./pages/components/combobox/combobox-page.component').then(
                    (m) => m.ComboboxPageComponent,
                  ),
              },
              {
                path: 'context-menu',
                loadComponent: () =>
                  import('./pages/components/context-menu/context-menu-page.component').then(
                    (m) => m.ContextMenuPageComponent,
                  ),
              },
              {
                path: 'date-field',
                loadComponent: () =>
                  import('./pages/components/date-field/date-field-page.component').then(
                    (m) => m.DateFieldPageComponent,
                  ),
              },
              {
                path: 'date-picker',
                loadComponent: () =>
                  import('./pages/components/date-picker/date-picker-page.component').then(
                    (m) => m.DatePickerPageComponent,
                  ),
              },
              {
                path: 'dialog',
                loadComponent: () =>
                  import('./pages/components/dialog/dialog-page.component').then(
                    (m) => m.DialogPageComponent,
                  ),
              },
              {
                path: 'divider',
                loadComponent: () =>
                  import('./pages/components/divider/divider-page.component').then(
                    (m) => m.DividerPageComponent,
                  ),
              },
              {
                path: 'dropdown-menu',
                loadComponent: () =>
                  import('./pages/components/dropdown-menu/dropdown-menu-page.component').then(
                    (m) => m.DropdownMenuPageComponent,
                  ),
              },
              {
                path: 'field',
                loadComponent: () =>
                  import('./pages/components/field/field-page.component').then(
                    (m) => m.FieldPageComponent,
                  ),
              },
              {
                path: 'file-upload',
                loadComponent: () =>
                  import('./pages/components/file-upload/file-upload-page.component').then(
                    (m) => m.FileUploadPageComponent,
                  ),
              },
              {
                path: 'hover-card',
                loadComponent: () =>
                  import('./pages/components/hover-card/hover-card-page.component').then(
                    (m) => m.HoverCardPageComponent,
                  ),
              },
              {
                path: 'image-cropper',
                loadComponent: () =>
                  import('./pages/components/image-cropper/image-cropper-page.component').then(
                    (m) => m.ImageCropperPageComponent,
                  ),
              },
              {
                path: 'input',
                loadComponent: () =>
                  import('./pages/components/input/input-page.component').then(
                    (m) => m.InputPageComponent,
                  ),
              },
              {
                path: 'otp-input',
                loadComponent: () =>
                  import('./pages/components/otp-input/otp-input-page.component').then(
                    (m) => m.OtpInputPageComponent,
                  ),
              },
              {
                path: 'label',
                loadComponent: () =>
                  import('./pages/components/label/label-page.component').then(
                    (m) => m.LabelPageComponent,
                  ),
              },
              {
                path: 'link',
                loadComponent: () =>
                  import('./pages/components/link/link-page.component').then(
                    (m) => m.LinkPageComponent,
                  ),
              },
              {
                path: 'navigation-menu',
                loadComponent: () =>
                  import('./pages/components/navigation-menu/navigation-menu-page.component').then(
                    (m) => m.NavigationMenuPageComponent,
                  ),
              },
              {
                path: 'pagination',
                loadComponent: () =>
                  import('./pages/components/pagination/pagination-page.component').then(
                    (m) => m.PaginationPageComponent,
                  ),
              },
              {
                path: 'popover',
                loadComponent: () =>
                  import('./pages/components/popover/popover-page.component').then(
                    (m) => m.PopoverPageComponent,
                  ),
              },
              {
                path: 'progress',
                loadComponent: () =>
                  import('./pages/components/progress/progress-page.component').then(
                    (m) => m.ProgressPageComponent,
                  ),
              },
              {
                path: 'radio',
                loadComponent: () =>
                  import('./pages/components/radio/radio-page.component').then(
                    (m) => m.RadioPageComponent,
                  ),
              },
              {
                path: 'resizable',
                loadComponent: () =>
                  import('./pages/components/resizable/resizable-page.component').then(
                    (m) => m.ResizablePageComponent,
                  ),
              },
              {
                path: 'rich-text-editor',
                loadComponent: () =>
                  import('./pages/components/rich-text-editor/rich-text-editor-page.component').then(
                    (m) => m.RichTextEditorPageComponent,
                  ),
              },
              {
                path: 'scroll-area',
                loadComponent: () =>
                  import('./pages/components/scroll-area/scroll-area-page.component').then(
                    (m) => m.ScrollAreaPageComponent,
                  ),
              },
              {
                path: 'select',
                loadComponent: () =>
                  import('./pages/components/select/select-page.component').then(
                    (m) => m.SelectPageComponent,
                  ),
              },
              {
                path: 'sheet',
                loadComponent: () =>
                  import('./pages/components/sheet/sheet-page.component').then(
                    (m) => m.SheetPageComponent,
                  ),
              },
              {
                path: 'sidebar',
                loadComponent: () =>
                  import('./pages/components/sidebar/sidebar-page.component').then(
                    (m) => m.SidebarPageComponent,
                  ),
              },
              {
                path: 'skeleton',
                loadComponent: () =>
                  import('./pages/components/skeleton/skeleton-page.component').then(
                    (m) => m.SkeletonPageComponent,
                  ),
              },
              {
                path: 'slider',
                loadComponent: () =>
                  import('./pages/components/slider/slider-page.component').then(
                    (m) => m.SliderPageComponent,
                  ),
              },
              {
                path: 'sortable',
                loadComponent: () =>
                  import('./pages/components/sortable/sortable-page.component').then(
                    (m) => m.SortablePageComponent,
                  ),
              },
              {
                path: 'spinner',
                loadComponent: () =>
                  import('./pages/components/spinner/spinner-page.component').then(
                    (m) => m.SpinnerPageComponent,
                  ),
              },
              {
                path: 'stepper',
                loadComponent: () =>
                  import('./pages/components/stepper/stepper-page.component').then(
                    (m) => m.StepperPageComponent,
                  ),
              },
              {
                path: 'switch',
                loadComponent: () =>
                  import('./pages/components/switch/switch-page.component').then(
                    (m) => m.SwitchPageComponent,
                  ),
              },
              {
                path: 'table',
                loadComponent: () =>
                  import('./pages/components/table/table-page.component').then(
                    (m) => m.TablePageComponent,
                  ),
              },
              {
                path: 'tag',
                loadComponent: () =>
                  import('./pages/components/tag/tag-page.component').then(
                    (m) => m.TagPageComponent,
                  ),
              },
              {
                path: 'textarea',
                loadComponent: () =>
                  import('./pages/components/textarea/textarea-page.component').then(
                    (m) => m.TextareaPageComponent,
                  ),
              },
              {
                path: 'timeline',
                loadComponent: () =>
                  import('./pages/components/timeline/timeline-page.component').then(
                    (m) => m.TimelinePageComponent,
                  ),
              },
              {
                path: 'tabs',
                loadComponent: () =>
                  import('./pages/components/tabs/tabs-page.component').then(
                    (m) => m.TabsPageComponent,
                  ),
              },
              {
                path: 'toggle',
                loadComponent: () =>
                  import('./pages/components/toggle/toggle-page.component').then(
                    (m) => m.TogglePageComponent,
                  ),
              },
              {
                path: 'toast',
                loadComponent: () =>
                  import('./pages/components/toast/toast-page.component').then(
                    (m) => m.ToastPageComponent,
                  ),
              },
              {
                path: 'tooltip',
                loadComponent: () =>
                  import('./pages/components/tooltip/tooltip-page.component').then(
                    (m) => m.TooltipPageComponent,
                  ),
              },
              {
                path: 'transfer',
                loadComponent: () =>
                  import('./pages/components/transfer/transfer-page.component').then(
                    (m) => m.TransferPageComponent,
                  ),
              },
              {
                path: 'tree',
                loadComponent: () =>
                  import('./pages/components/tree/tree-page.component').then(
                    (m) => m.TreePageComponent,
                  ),
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
