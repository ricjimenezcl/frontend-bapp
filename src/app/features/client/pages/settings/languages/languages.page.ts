import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, ToastController } from '@ionic/angular';
import { I18nService } from '../../../../../shared/services/i18n.service';
import { UserSettingsService } from '../../../../../shared/services/user-settings.service';
import { IconifyIconComponent } from '../../../../../shared/components/iconify-icon/iconify-icon.component';
import { AuthService } from '../../../../auth/services/auth.service';
import { profileRouteFor } from '../../../../../shared/utils/profile-route.util';

@Component({
  selector: 'app-languages',
  templateUrl: './languages.page.html',
  styleUrls: ['./languages.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, IconifyIconComponent],
})
export class LanguagesPage implements OnInit {
  currentLanguage = 'es';
  availableLanguages: Array<{ code: string; name: string }> = [];

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly i18nService: I18nService,
    private readonly userSettingsService: UserSettingsService,
    private readonly toastCtrl: ToastController,
  ) {}

  ngOnInit(): void {
    this.currentLanguage = this.i18nService.getLanguage();
    this.availableLanguages = this.i18nService.getAvailableLanguages();
  }

  async applyLanguage(languageCode: string): Promise<void> {
    this.currentLanguage = languageCode;
    this.i18nService.setLanguage(languageCode);
    this.userSettingsService.updateSettings({ preferredLanguage: languageCode });

    const toast = await this.toastCtrl.create({
      message: `Idioma actualizado a ${this.resolveLanguageName(languageCode)}`,
      duration: 1700,
      color: 'success',
      position: 'bottom',
    });
    await toast.present();
  }

  isSelected(languageCode: string): boolean {
    return this.currentLanguage === languageCode;
  }

  goBack(): void {
    this.router.navigate([profileRouteFor(this.authService.getCurrentUser()?.role)]);
  }

  private resolveLanguageName(languageCode: string): string {
    return this.availableLanguages.find((item) => item.code === languageCode)?.name ?? languageCode;
  }
}
