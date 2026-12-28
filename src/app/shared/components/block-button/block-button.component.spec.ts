import { AlertController, ToastController } from '@ionic/angular';
import { of, Subject, throwError } from 'rxjs';
import { BlockService } from '../../../core/services/block.service';
import { BlockButtonComponent } from './block-button.component';

describe('BlockButtonComponent', () => {
  let component: BlockButtonComponent;
  let blocks: jasmine.SpyObj<BlockService>;
  let role: string;
  let messages: string[];

  beforeEach(() => {
    blocks = jasmine.createSpyObj('BlockService', ['listOwn', 'block', 'unblock']);
    blocks.listOwn.and.returnValue(of([]));
    blocks.block.and.returnValue(of(void 0));
    blocks.unblock.and.returnValue(of(void 0));
    role = 'confirm';
    messages = [];
    const alerts = { create: async () => ({ present: async () => {}, onDidDismiss: async () => ({ role }) }) };
    const toasts = { create: async ({ message }: { message: string }) => ({ present: async () => { messages.push(message); } }) };
    component = new BlockButtonComponent(blocks, alerts as unknown as AlertController, toasts as unknown as ToastController);
    component.userId = 34;
    component.ngOnChanges();
  });

  it('solicita confirmación antes de bloquear y desbloquear', async () => {
    await component.manage();
    expect(blocks.block).toHaveBeenCalledOnceWith(34);
    expect(component.blocked).toBeTrue();
    await component.manage();
    expect(blocks.unblock).toHaveBeenCalledOnceWith(34);
    expect(component.blocked).toBeFalse();
  });

  it('no modifica nada si se cancela', async () => {
    role = 'cancel';
    await component.manage();
    expect(blocks.block).not.toHaveBeenCalled();
    expect(component.blocked).toBeFalse();
  });

  it('no confirma el estado tras un error y permite consultar de nuevo', async () => {
    blocks.block.and.returnValue(throwError(() => new Error('red')));
    await component.manage();
    expect(component.blocked).toBeNull();
    expect(messages.join()).toContain('No se pudo confirmar');
    await component.manage();
    expect(component.blocked).toBeFalse();
    expect(blocks.block).toHaveBeenCalledTimes(1);
  });

  it('no utiliza una consulta obsoleta al cambiar de usuario', () => {
    const stale = new Subject<any[]>();
    blocks.listOwn.and.returnValue(stale);
    component.userId = 35;
    component.ngOnChanges();
    blocks.listOwn.and.returnValue(of([{ user_id: 36, created_at: '' }]));
    component.userId = 36;
    component.ngOnChanges();
    stale.next([]);
    expect(component.blocked).toBeTrue();
  });

  it('no solicita ni ejecuta operaciones para identidad inválida', async () => {
    blocks.listOwn.calls.reset();
    component.userId = 0;
    component.ngOnChanges();
    await component.manage();
    expect(blocks.listOwn).not.toHaveBeenCalled();
    expect(blocks.block).not.toHaveBeenCalled();
  });
});