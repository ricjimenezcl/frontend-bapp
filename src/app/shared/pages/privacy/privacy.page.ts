import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, NavController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { I18nService } from '../../services/i18n.service';
import { IconifyIconComponent } from '../../components/iconify-icon/iconify-icon.component';

@Component({
  selector: 'app-privacy',
  templateUrl: './privacy.page.html',
  styleUrls: ['./privacy.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, IconifyIconComponent],
})
export class PrivacyPage {
  constructor(
    private readonly navCtrl: NavController,
    public readonly i18n: I18nService,
  ) {}

  close(): void {
    this.navCtrl.back();
  }
}
