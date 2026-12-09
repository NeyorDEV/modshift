import type { FetchLike } from '../modrinth/client.js';
import type { Loader } from '../types.js';

const FABRIC_META = 'https://meta.fabricmc.net/v2/versions/loader';
const QUILT_META = 'https://meta.quiltmc.org/v3/versions/loader';
const NEOFORGE_VERSIONS =
  'https://maven.neoforged.net/api/maven/versions/releases/net/neoforged/neoforge';
const FORGE_METADATA =
  'https://maven.minecraftforge.net/net/minecraftforge/forge/maven-metadata.xml';

async function get(fetchImpl: FetchLike, url: string): Promise<string> {
  const response = await fetchImpl(url, { headers: { Accept: 'application/json, text/xml' } });
  if (!response.ok) throw new Error(`${url} answered HTTP ${response.status}`);
  return response.text();
}

// Préfixe des versions NeoForge d'une version de Minecraft : 1.21.1 → « 21.1. », 26.3 → « 26.3.0. ».
function neoForgePrefix(mc: string): string | undefined {
  const parts = mc.split('.').map(Number);
  if (parts.some((n) => !Number.isInteger(n))) return undefined;
  if (parts[0] === 1) return parts.length >= 2 ? `${parts[1]}.${parts[2] ?? 0}.` : undefined;
  return `${parts[0]}.${parts[1] ?? 0}.${parts[2] ?? 0}.`;
}

// Dernière version stable (sinon la dernière tout court) parmi des versions triées par ordre croissant.
function newest(versions: string[]): string | undefined {
  return [...versions].reverse().find((v) => !v.includes('-')) ?? versions.at(-1);
}

// Dernière version du loader pour une version de Minecraft, d'après les services officiels
// (Fabric/Quilt meta, Maven de NeoForge/Forge). Renvoie undefined si aucune ne convient.
export async function fetchLatestLoaderVersion(
  loader: Loader,
  minecraftVersion: string,
  fetchImpl: FetchLike,
): Promise<string | undefined> {
  if (loader === 'fabric' || loader === 'quilt') {
    // Les listes sont triées de la plus récente à la plus ancienne ; le loader est indépendant de
    // la version de Minecraft.
    const list = JSON.parse(
      await get(fetchImpl, loader === 'fabric' ? FABRIC_META : QUILT_META),
    ) as {
      version: string;
      stable?: boolean;
    }[];
    const stable = list.find((v) => v.stable ?? !v.version.includes('-'));
    return (stable ?? list[0])?.version;
  }
  if (loader === 'neoforge') {
    const prefix = neoForgePrefix(minecraftVersion);
    if (!prefix) return undefined;
    const { versions } = JSON.parse(await get(fetchImpl, NEOFORGE_VERSIONS)) as {
      versions: string[];
    };
    return newest(versions.filter((v) => v.startsWith(prefix)));
  }
  if (loader === 'forge') {
    const xml = await get(fetchImpl, FORGE_METADATA);
    const prefix = `${minecraftVersion}-`;
    const versions = [...xml.matchAll(/<version>([^<]+)<\/version>/g)]
      .map((m) => m[1] as string)
      .filter((v) => v.startsWith(prefix))
      .map((v) => v.slice(prefix.length));
    return newest(versions);
  }
  return undefined;
}
