import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { I18nService } from '../../../../../shared/services/i18n.service';
import { IconifyIconComponent } from '../../../../../shared/components/iconify-icon/iconify-icon.component';
import { AuthService } from '../../../../auth/services/auth.service';
import { profileRouteFor } from '../../../../../shared/utils/profile-route.util';

interface HelpFaqItem {
  questionKey: string;
  answerKey: string;
}

@Component({
  selector: 'app-help',
  templateUrl: './help.page.html',
  styleUrls: ['./help.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, IconifyIconComponent],
})
export class HelpPage {
  constructor(
    private router: Router,
    private authService: AuthService,
    public readonly i18n: I18nService,
  ) {}

  readonly faqs: HelpFaqItem[] = [
    {
      questionKey: 'help.faq.password.question',
      answerKey: 'help.faq.password.answer',
    },
    {
      questionKey: 'help.faq.avatar.question',
      answerKey: 'help.faq.avatar.answer',
    },
  ];

  goBack(): void {
    this.router.navigate([profileRouteFor(this.authService.getCurrentUser()?.role)]);
  }

  goToTerms(): void {
    this.router.navigate(['/terms']);
  }

  goToPrivacy(): void {
    this.router.navigate(['/privacy']);
  }
}
