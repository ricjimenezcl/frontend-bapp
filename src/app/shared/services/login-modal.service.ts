import { Injectable, inject } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AccessAuthModalComponent } from '../components/access-auth-modal/access-auth-modal.component';

@Injectable({ providedIn: 'root' })
export class LoginModalService {
  private readonly modalCtrl = inject(ModalController);

  async open(role: 'client' | 'provider' = 'client'): Promise<void> {
    const existing = await this.modalCtrl.getTop();
    if (existing) {
      await this.modalCtrl.dismiss();
    }

    const modal = await this.modalCtrl.create({
      component: AccessAuthModalComponent,
      backdropDismiss: true,
      cssClass: 'access-auth-modal'
    });

    const instance = (modal as any).componentInstance as AccessAuthModalComponent;
    instance.configure({
      mode: 'login',
      role,
      appleSignInAvailable: false
    });
    instance.open('login', role);

    await modal.present();
  }
}
