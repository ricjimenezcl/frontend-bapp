import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// MDI Icons Map
const MDI_ICONS: Record<string, string> = {
  'mdi:chat-outline': '<path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2m0 12H8l-2 2v-12h14v12z"/>',
  'mdi:calendar-outline': '<path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>',
  'mdi:magnify': '<path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>',
  'mdi:clock-outline': '<path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8m.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>',
  'mdi:check-circle-outline': '<path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8m3.5-9l-4-4-1-1-1 1-2 2-1 1 1 1 1 1 4 4 1 1 1-1 4-4 1-1-1-1z"/>',
  'mdi:trophy-outline': '<path d="M12 15.5c3.59 0 6.5-1.6 6.5-3.5V7h2V5h-2V3h-2v2h-8V3H8v2H6v2h2v5c0 1.9 2.91 3.5 6.5 3.5m0-2c-2 0-3.5-1-3.5-2.25V7h7v4.25c0 1.25-1.5 2.25-3.5 2.25M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>',
  // Plan Cards & Gym Icons
  'mdi:fire': '<path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.3 4 13c0 5.25 3.07 7.8 5.5 7.8s5.5-2.55 5.5-7.8c0-1.74-.35-3.44-.75-4.9.59-1.4 1.1-2.95 1.1-4.4 0-2.15.74-4.8.74-4.8L13.5.67zm0 2.74c.49 1.45.74 2.97.74 4.4 0 2.6-1.68 4.5-3.5 4.5-1.84 0-3.5-1.9-3.5-4.5 0-1.43.25-2.95.74-4.4h5.52z"/>',
  'mdi:dumbbell': '<path d="M6 18.5c-.28 0-.5.22-.5.5s.22.5.5.5h.01c.28 0 .5-.22.5-.5s-.22-.5-.5-.5h-.01zM6 7.5c-.28 0-.5.22-.5.5s.22.5.5.5h.01c.28 0 .5-.22.5-.5s-.22-.5-.5-.5h-.01zm11-2h1V3.5h-1V2h2v3.5h2V7h-4V5.5zm-4.5 7c0 1.93-1.57 3.5-3.5 3.5S5.5 16.43 5.5 14.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5zm4.5-7v4h2v-1.5h1v2h-3v3.5h4V7h-4z"/>',
  'mdi:chart-pie': '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m7 7h-5.5V3.5c2.49.3 4.75 1.92 6.02 4.1-.45.26-.95.4-1.52.4zm-12 10c-2.18-1.27-3.8-3.53-4.1-6.02H9.5v5.5c-.6.05-1.18-.05-1.72-.48z"/>',
  'mdi:home': '<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>',
  'mdi:tools': '<path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.6C.4 7 .9 10 2.9 12c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/>',
  'mdi:plus': '<path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>',
  'mdi:check': '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>',
  'mdi:alert-circle': '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m1 15h-2v-2h2v2m0-4h-2V7h2v6z"/>',
};


@Component({
  selector: 'app-iconify-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg
      [attr.aria-hidden]="true"
      class="iconify-icon"
      [ngClass]="'iconify-' + icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      [innerHTML]="svgContent"
    ></svg>
  `,
  styles: [`
    .iconify-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1em;
      height: 1em;
      vertical-align: -0.125em;
    }
  `]
})
export class IconifyIconComponent implements OnInit {
  @Input() icon: string = '';
  svgContent: SafeHtml = '';

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit() {
    const pathData = MDI_ICONS[this.icon] || MDI_ICONS['mdi:magnify'];
    this.svgContent = this.sanitizer.bypassSecurityTrustHtml(pathData);
  }
}
