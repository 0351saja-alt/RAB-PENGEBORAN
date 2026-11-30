import { describe, expect, it } from 'vitest';
import { kebutuhanAir, titikTransit } from '../water';

describe('suplai air', () => {
  it('jarak dalam jangkauan: tanpa transit', () => expect(titikTransit(300, 500)).toBe(0));
  it('jarak tepat = jangkauan: tanpa transit', () => expect(titikTransit(500, 500)).toBe(0));
  it('jarak 1.200 m, jangkauan 500 m: 2 transit', () => expect(titikTransit(1200, 500)).toBe(2));
  it('2 rig, 2 shift, jarak 1.200 m: 8 pompa, 4 bak, 8 waterman, 2.400 m selang', () => {
    expect(kebutuhanAir(1200, 500, 2, 1, 2)).toEqual({ jalur: 2, transitPerJalur: 2, pompa: 8, bak: 4, waterman: 8, panjangSelangM: 2400 });
  });
  it('tanpa transit: 2 pompa per jalur, tanpa bak dan waterman', () => {
    expect(kebutuhanAir(300, 500, 1, 1, 1)).toMatchObject({ pompa: 2, bak: 0, waterman: 0 });
  });
});
