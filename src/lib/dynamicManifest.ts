/**
 * Dynamic Web App Manifest for per-quest PWA support.
 *
 * Quest pages override the default manifest so "Add to Home Screen"
 * uses the current quest path and a quest-specific display name.
 */

const DEFAULT_MANIFEST = {
  name: 'LevelUp',
  short_name: 'LevelUp',
  description: 'Discover trending projects, complete quests, and earn rewards.',
  start_url: '/',
  display: 'standalone' as const,
  background_color: '#ffffff',
  theme_color: '#000000',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/favico.svg', sizes: 'any', type: 'image/svg+xml' },
  ],
};

let currentBlobUrl: string | null = null;

function getOrCreateManifestLink(): HTMLLinkElement {
  let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'manifest';
    document.head.appendChild(link);
  }
  return link;
}

function applyManifest(manifest: typeof DEFAULT_MANIFEST) {
  if (currentBlobUrl) {
    URL.revokeObjectURL(currentBlobUrl);
  }

  const blob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
  currentBlobUrl = URL.createObjectURL(blob);

  const link = getOrCreateManifestLink();
  link.href = currentBlobUrl;
}

function updateAppleMeta(title: string) {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'apple-mobile-web-app-title';
    document.head.appendChild(meta);
  }
  meta.content = title;
}

export function setQuestManifest(questName: string, questPath: string) {
  const displayName = `LevelUp ${questName}`;
  const shortName = displayName.length <= 12 ? displayName : 'LevelUp';

  applyManifest({
    ...DEFAULT_MANIFEST,
    name: displayName,
    short_name: shortName,
    start_url: questPath,
  });

  updateAppleMeta(displayName);
}

export function resetManifest() {
  applyManifest(DEFAULT_MANIFEST);
  updateAppleMeta('LevelUp');
}
