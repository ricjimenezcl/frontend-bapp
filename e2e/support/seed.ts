import * as fs from 'fs';
import * as path from 'path';
import { AccountKey } from './accounts';

export const SEED_FILE = path.resolve(__dirname, '..', '.auth', 'seed.json');

export interface SeedAccount {
  email: string;
  role: string;
  user_id: number;
  provider_id?: number;
  client_id?: number;
  service_provider_ids?: number[];
  phone?: string | null;
}

export interface Seed {
  password: string;
  main_category_id: number;
  services: { id: number; name: string }[];
  accounts: Record<AccountKey, SeedAccount>;
}

let cached: Seed | null = null;

export function seed(): Seed {
  if (!cached) {
    if (!fs.existsSync(SEED_FILE)) throw new Error('Falta e2e/.auth/seed.json (lo genera globalSetup).');
    cached = JSON.parse(fs.readFileSync(SEED_FILE, 'utf-8')) as Seed;
  }
  return cached;
}

/** Santiago centro: las coordenadas de los servicios sembrados caen a pocos cientos de metros. */
export const SANTIAGO = { lat: -33.4489, lng: -70.6693 };

export const HIDDEN = 'Oculto';

/** Cuerpo valido de POST /providers/services (sin telefonos ni palabras ofensivas en texto libre). */
export function newServiceBody(userId: number, serviceId: number, name: string) {
  return {
    servicio: seed().main_category_id,
    categoria: serviceId,
    nombre_prestador: name,
    fono: '+56911112222',
    detalle: 'Servicio de prueba automatizada',
    direccion: 'Av. Libertador Bernardo O Higgins, Santiago',
    lat: SANTIAGO.lat,
    lng: SANTIAGO.lng,
    id_contacto: userId,
  };
}
