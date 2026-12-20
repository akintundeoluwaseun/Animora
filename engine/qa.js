// Runs on every assembled plan before it's ever rendered or shown. This is not a taste
// check (it doesn't judge whether the video is *good*) — it only catches concrete defects.
// Fail here means "regenerate silently," never "show the user a broken video."

/** @returns {{ ok: boolean, issues: string[] }} */
export function qaPlan(plan, brief) {
  const issues = [];
  const assetsById = new Map(brief.assets.map((a) => [a.id, a]));

  if (!plan.scenes.length) issues.push('plan has no scenes');

  for (const scene of plan.scenes) {
    for (const layer of scene.layers) {
      if (layer.type === 'text') {
        const text = String(layer.text || '').trim();
        if (!text) issues.push(`${scene.blockId}: empty text in "${layer.role}" slot`);
        if (layer.maxChars && text.length > layer.maxChars) {
          issues.push(`${scene.blockId}: "${layer.role}" text is ${text.length} chars, over the ${layer.maxChars} limit (would overflow)`);
        }
        // the exact bug this was built to prevent: a style/vibe note leaking in as content
        if (brief.style.vibe && text.toLowerCase() === brief.style.vibe.toLowerCase()) {
          issues.push(`${scene.blockId}: "${layer.role}" is just the style note, not real content`);
        }
      }
      if (layer.type === 'image') {
        if (!String(layer.src || '').trim()) issues.push(`${scene.blockId}: missing image in "${layer.role}" slot`);
      }
    }

    // image/caption binding: both must point back to the one same asset, and that
    // asset's own stored values must match what's about to be shown.
    const photoLayer = scene.layers.find((l) => l.type === 'image' && l.assetId);
    const captionLayer = scene.layers.find((l) => l.role === 'caption' && l.assetId);
    if (photoLayer && captionLayer) {
      if (photoLayer.assetId !== captionLayer.assetId) {
        issues.push(`${scene.blockId}: photo and caption come from different assets (${photoLayer.assetId} vs ${captionLayer.assetId})`);
      } else {
        const asset = assetsById.get(photoLayer.assetId);
        if (!asset) issues.push(`${scene.blockId}: references unknown asset "${photoLayer.assetId}"`);
        else {
          if (asset.image !== photoLayer.src) issues.push(`${scene.blockId}: shown photo doesn't match the asset's own photo`);
          if (asset.caption !== captionLayer.text) issues.push(`${scene.blockId}: shown caption doesn't match that photo's own caption`);
        }
      }
    }
  }

  return { ok: issues.length === 0, issues };
}
