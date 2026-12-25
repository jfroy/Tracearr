import { afterEach, expect, it, vi } from 'vitest';
import { geoipService, NULL_LOCATION } from '../geoip.js';
import { peerGeo, usesPeerGeo } from '../siloPeerGeo.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it('only resolves configured Silo overlays', () => {
  const server = { id: 'one', type: 'silo' };
  vi.stubEnv('SILO_PEER_GEO_URL', 'https://example.test');
  vi.stubEnv('SILO_PEER_GEO_SERVER_ID', 'one');
  expect(usesPeerGeo(server, '100.64.0.1')).toBe(true);
  expect(usesPeerGeo(server, 'fd7a:115c:a1e0::1')).toBe(true);
  expect(usesPeerGeo(server, '100.128.0.1')).toBe(false);
  expect(usesPeerGeo({ ...server, type: 'plex' }, '100.64.0.1')).toBe(false);
  expect(usesPeerGeo({ ...server, id: 'two' }, '100.64.0.1')).toBe(false);
  vi.stubEnv('SILO_PEER_GEO_URL', '');
  expect(usesPeerGeo(server, '100.64.0.1')).toBe(false);
});

it('uses local MaxMind only for a direct address and drops unavailable paths', async () => {
  const lookup = vi
    .spyOn(geoipService, 'lookup')
    .mockReturnValue({ ...NULL_LOCATION, city: 'Paris' });
  const ip = '100.64.0.1';
  expect(await peerGeo(ip, async () => '1.1.1.1')).toMatchObject({ city: 'Paris', isLocal: false });
  expect(lookup).toHaveBeenCalledWith('1.1.1.1');
  for (const result of [undefined, 'invalid', '10.0.0.1', ip]) {
    expect(await peerGeo(ip, async () => result)).toEqual({ ...NULL_LOCATION, isLocal: false });
  }
  expect(
    await peerGeo(ip, async () => {
      throw Error();
    })
  ).toMatchObject({ city: null, isLocal: false });
  expect(lookup).toHaveBeenCalledTimes(1);
});
