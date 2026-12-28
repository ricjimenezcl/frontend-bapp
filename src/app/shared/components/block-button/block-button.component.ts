import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnDestroy } from '@angular/core';
import { AlertController, IonicModule, ToastController } from '@ionic/angular';
import { firstValueFrom, Subscription } from 'rxjs';
import { BlockService } from '../../../core/services/block.service';
import { canonicalUserId } from '../../../core/services/chat-identity';

@Component({
  selector: 'app-block-button',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <ion-button *ngIf="userId" fill="clear" [color]="color" size="small"
      [disabled]="busy" (click)="manage()" [attr.aria-label]="label">
      <ion-icon slot="icon-only" [name]="blocked === true ? 'lock-open-outline' : 'ban-outline'"></ion-icon>
    </ion-button>
  `
})
export class BlockButtonComponent implements OnChanges, OnDestroy {
  @Input() userId: number | null = null;
  @Input() color = 'primary';
  blocked: boolean | null = null;
  busy = false;
  private lookup?: Subscription;
  private generation = 0;

  constructor(private blocks: BlockService, private alerts: AlertController, private toasts: ToastController) {}

  get label(): string {
    return this.blocked === null ? 'Consultar bloqueo' : this.blocked ? 'Desbloquear usuario' : 'Bloquear usuario';
  }

  ngOnChanges(): void {
    this.generation++;
    this.lookup?.unsubscribe();
    this.blocked = null;
    this.busy = false;
    this.load();
  }

  ngOnDestroy(): void {
    this.generation++;
    this.lookup?.unsubscribe();
  }

  private load(showError = false): void {
    const id = canonicalUserId(this.userId);
    if (!id) return;
    const generation = this.generation;
    this.busy = true;
    this.lookup = this.blocks.listOwn().subscribe({
      next: items => {
        if (generation !== this.generation) return;
        this.blocked = items.some(item => item.user_id === id);
        this.busy = false;
      },
      error: () => {
        if (generation !== this.generation) return;
        this.blocked = null;
        this.busy = false;
        if (showError) void this.notify('No se pudo consultar el bloqueo. Intenta nuevamente.');
      }
    });
  }

  async manage(): Promise<void> {
    const id = canonicalUserId(this.userId);
    if (!id || this.busy) return;
    if (this.blocked === null) {
      this.load(true);
      return;
    }
    const generation = this.generation;
    const wasBlocked = this.blocked;
    this.busy = true;
    try {
      const alert = await this.alerts.create({
        header: wasBlocked ? 'Desbloquear usuario' : 'Bloquear usuario',
        message: wasBlocked
          ? '¿Quieres desbloquear a este usuario?'
          : '¿Quieres bloquear a este usuario? Se conservarán el historial y las reservas existentes.',
        buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: wasBlocked ? 'Desbloquear' : 'Bloquear', role: 'confirm' }]
      });
      await alert.present();
      const result = await alert.onDidDismiss();
      if (generation !== this.generation || result.role !== 'confirm') return;
      await firstValueFrom(wasBlocked ? this.blocks.unblock(id) : this.blocks.block(id));
      if (generation !== this.generation) return;
      this.blocked = !wasBlocked;
      await this.notify(wasBlocked ? 'Usuario desbloqueado.' : 'Usuario bloqueado.');
    } catch {
      if (generation !== this.generation) return;
      this.blocked = null;
      await this.notify('No se pudo confirmar el cambio. Consulta el estado e inténtalo de nuevo.');
    } finally {
      if (generation === this.generation) this.busy = false;
    }
  }

  private async notify(message: string): Promise<void> {
    const toast = await this.toasts.create({ message, duration: 3500, position: 'bottom' });
    await toast.present();
  }
}