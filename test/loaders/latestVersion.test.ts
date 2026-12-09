import { describe, expect, it } from 'vitest';
import { fetchLatestLoaderVersion } from '../../src/loaders/latestVersion.js';

const bodies: Record<string, string> = {
  'https://meta.fabricmc.net/v2/versions/loader': JSON.stringify([
    { version: '0.20.0', stable: false },
    { version: '0.19.9', stable: true },
  ]),
  'https://meta.quiltmc.org/v3/versions/loader': JSON.stringify([
    { version: '0.31.0-beta.6' },
    { version: '0.30.1' },
  ]),
  'https://maven.neoforged.net/api/maven/versions/releases/net/neoforged/neoforge': JSON.stringify({
    versions: ['21.1.267', '21.1.268', '21.1.269-beta', '26.3.0.119', '26.4.0.0-beta'],
  }),
  'https://maven.minecraftforge.net/net/minecraftforge/forge/maven-metadata.xml':
    '<versions><version>1.20.1-47.3.0</version><version>1.21.1-52.0.1</version><version>1.21.1-52.1.0</version></versions>',
};
const fakeFetch = async (url: string) =>
  url in bodies ? new Response(bodies[url]) : new Response('', { status: 404 });

describe('fetchLatestLoaderVersion', () => {
  it.each([
    ['fabric', '1.21.1', '0.19.9'],
    ['quilt', '1.21.1', '0.30.1'],
    ['neoforge', '1.21.1', '21.1.268'],
    ['neoforge', '26.3', '26.3.0.119'],
    ['forge', '1.21.1', '52.1.0'],
    ['forge', '1.19.2', undefined],
  ] as const)('%s on %s → %s', async (loader, mc, expected) => {
    expect(await fetchLatestLoaderVersion(loader, mc, fakeFetch)).toBe(expected);
  });
});
