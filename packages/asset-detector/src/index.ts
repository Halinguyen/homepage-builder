export * from './types.js';
export { detectStatic, orderSections, pageKeyOfRoute, slotKeyOf } from './static/detect.js';
export {
  assetNameUnits,
  assetShortName,
  assignSlotNames,
  fileStem,
  FACTIONS,
  fitUnits,
  MODIFIERS,
  NOUNS,
  PHRASES,
  PREFIXES,
  slotDisplayName,
  slotSectionLabel,
  type SlotNameSource,
  type SlotPosition,
} from './slot-name.js';
export { findSimilarGroups } from './similar.js';
export {
  FINGERPRINT_LONG_SIDE,
  hammingDistance,
  looksSame,
  PERCEPTUAL_HASH_MAX_DISTANCE,
  PIXEL_TOLERANCE,
  VISUAL_MISMATCH_MAX,
  visualMismatch,
  visualPrint,
  type VisualPrint,
} from './visual.js';
export { DETECTOR_NAME, DETECTOR_VERSION, toAssetMap, type OriginalKeyOf } from './asset-map.js';
export { buildInventory, folderPlacement, roleOf, splitName } from './static/inventory.js';
export { extractFallbackUrls, extractReferences, normalizeColor, patternToRegExp, scanSource } from './static/source-scan.js';
export { HUB_CDN_HOSTS, isHubCdnUrl } from './conventions.js';
export { captureRuntime, DEFAULT_VIEWPORTS, type RuntimeCapture, type ViewportSpec } from './runtime/capture.js';
export { groupVertically, mergeRuntime, normalizeRuntimeUrl, pickBands, scoreVertical } from './group.js';
export { buildManifestDraft, type ManifestDraft } from './manifest-draft.js';
export { buildReport, toMarkdown, type GroupedReport } from './report.js';
