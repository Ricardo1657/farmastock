import { describe, expect, it } from 'vitest';
import { fechaHoyLaPaz, formatBs, formatFecha } from '../src/utils/format';
import { leerIdPositivo } from '../src/utils/routeParams';

describe('Utilidades', () => {
  it('formatea bolivianos con dos decimales', () => expect(formatBs(35.5)).toBe('Bs 35.50'));
  it('formatea fecha ISO a dd/mm/aaaa', () => expect(formatFecha('2026-11-28')).toBe('28/11/2026'));
  it('usa la fecha de Bolivia (UTC-4)', () => {
    // 28/11 a las 02:00 UTC todavía es 27/11 en La Paz.
    expect(fechaHoyLaPaz(new Date('2026-11-28T02:00:00Z'))).toBe('2026-11-27');
  });
  it('lee IDs de ruta solo si son enteros positivos', () => {
    expect(leerIdPositivo('15')).toBe(15);
    expect(leerIdPositivo('abc')).toBeNull();
    expect(leerIdPositivo('0')).toBeNull();
    expect(leerIdPositivo(['1'])).toBeNull();
  });
});
