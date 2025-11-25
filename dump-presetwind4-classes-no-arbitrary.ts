// indepth dump by chatgpt, pretty slow, no arbitrary values

import { createGenerator } from "@unocss/core";
import presetWind4 from "@unocss/preset-wind4";
import { writeFileSync } from "node:fs";

// ---- Progress helpers ------------------------------------------------------

function spinnerFrames() {
  return ["⠋","⠙","⠹","⠸","⠼","⠴","⠦","⠧","⠇","⠏"];
}

function createSpinner(prefix: string) {
  const frames = spinnerFrames();
  let idx = 0;
  let lastMsg = "";
  return {
    update(extra: string = "") {
      process.stdout.write("\r" + " ".repeat(lastMsg.length));
      const msg = `${prefix} ${frames[idx]} ${extra}`;
      process.stdout.write("\r" + msg);
      idx = (idx + 1) % frames.length;
      lastMsg = msg;
    },
    stop(extra = "") {
      process.stdout.write("\r" + " ".repeat(lastMsg.length));
      console.log("\r" + prefix + " ✔️ " + extra);
    }
  };
}

function progressCounter(total: number) {
  let n = 0;
  return {
    step() {
      n++;
      return `${n}/${total}`;
    }
  };
}

// ---- NEW: Full variant extraction -----------------------------------------

function extractAllVariantPrefixes(variants: any[]) {
  const out = new Set<string>();

  for (const v of variants) {
    // Normal prefix variant (hover:, sm:, dark:, etc.)
    if (typeof v.prefix === "string") out.add(v.prefix + ":");

    // Fallback pseudo-variants: { matcher: "dark", selector(...) }
    if (typeof v.matcher === "string") out.add(v.matcher + ":");

    // Some variants include name for data/aria: aria-checked, data-open, etc.
    if (v.name && typeof v.name === "string") out.add(v.name + ":");

    // short versions (rare but supported in UnoCSS v4)
    if (v.short && typeof v.short === "string") out.add(v.short + ":");
  }

  return Array.from(out);
}

// ----------------------------------------------------------------------------

async function dumpAllPresetWind4Classes_NoArbitrary() {
  console.log("Generating finite (no-arbitrary) PresetWind4 classes (FULL variants)...\n");

  const uno = await createGenerator({ presets: [presetWind4()], theme: {} });
  const config = uno.config;
  const theme = config.theme || {};
  const { rulesStaticMap } = config;

  const final = new Set<string>();

  // ---- Step 1: static rules -------------------------------------------------
  console.log("Step 1: Collecting static class rules...");
  for (const [cls] of Object.entries(rulesStaticMap)) final.add(cls);
  console.log(` → static rules: ${final.size}`);

  // ---- Step 2–7: gather theme values --------------------------------------
  console.log("Step 2–7: Preparing theme keys, prefixes, and value lists...");

  const gather = (k: string) => Object.keys((theme as any)[k] || {});

  const spacingKeys = gather("spacing");
  const fontSizeKeys = gather("fontSize");
  const radiusKeys = gather("borderRadius");
  const borderWidthKeys = gather("borderWidth");
  const gapKeys = gather("gap").length ? gather("gap") : spacingKeys;
  const lineHeightKeys = gather("lineHeight");
  const letterSpacingKeys = gather("letterSpacing");
  const widthKeys = gather("width");
  const heightKeys = gather("height");
  const minWidthKeys = gather("minWidth");
  const maxWidthKeys = gather("maxWidth");
  const minHeightKeys = gather("minHeight");
  const maxHeightKeys = gather("maxHeight");
  const zIndexKeys = gather("zIndex");
  const opacityKeys = gather("opacity");

  const screens = (theme as any).screens ? Object.keys((theme as any).screens) : [];

  const colorPalettes = Object.keys((theme as any).colors || {}).filter(
    (c) => !["black", "white", "transparent", "current", "inherit"].includes(c)
  );

  const shades = ["50","100","200","300","400","500","600","700","800","900","950"];
  const flatColors = ["black","white","transparent","current","inherit"];

  // numeric ranges
  const nums0to12 = Array.from({length:13}, (_,i)=>String(i));
  const nums1to12 = Array.from({length:12}, (_,i)=>String(i+1));
  const nums1to6 = Array.from({length:6}, (_,i)=>String(i+1));
  const orderRange = Array.from({length:25}, (_,i)=>String(i-12));
  const rotateVals = ["0","45","90","135","180","-45","-90","-135"];
  const scaleVals = ["50","75","90","95","100","105","110","125","150"];

  const fractionCommon = [
    "full","screen","auto","1/2","1/3","2/3","1/4","2/4","3/4","1/5","2/5","3/5","4/5","1/6","5/6"
  ];

  const aspectRatios = ["none","square","video","16/9","4/3","3/2","21/9"];
  const shadowKeys = ["sm","DEFAULT","md","lg","xl","2xl","none"];
  const cursorKeys = ["auto","default","pointer","wait","text","move","help","not-allowed"];
  const displayKeys = ["block","inline-block","inline","flex","inline-flex","grid","inline-grid","table","table-row","table-cell","contents","hidden"];
  const whiteSpaceKeys = ["normal","nowrap","pre","pre-line","pre-wrap","break-spaces"];
  const overflowKeys = ["auto","hidden","visible","scroll","clip"];
  const objectFitKeys = ["contain","cover","fill","none","scale-down"];
  const selectKeys = ["none","text","all","auto"];
  const placeItems = ["start","end","center","stretch","baseline"];
  const placeContent = ["start","end","center","stretch","between","around","evenly"];
  const placeSelf = ["auto","start","end","center","stretch"];
  const animations = ["none","spin","ping","pulse","bounce"];
  const transitionProps = [
    "transition","transition-colors","transition-opacity","transition-shadow","transition-transform"
  ];
  const easeFns = ["linear","in","out","in-out","ease-in","ease-out","ease-in-out"];
  const durationVals = ["75","100","150","200","300","500","700","1000"];
  const ringWidths = ["0","1","2","4","8"];
  const ringOffsetWidths = ["0","1","2","4"];
  const opacityRange = Array.from({length:11}, (_,i)=>String(i*10));

  // prefix list
  const prefixes = [
    "p","px","py","pt","pr","pb","pl","m","mx","my","mt","mr","mb","ml",
    "gap","gap-x","gap-y","space-x","space-y",
    "w","h","min-w","min-h","max-w","max-h",
    "top","right","bottom","left","inset","inset-x","inset-y",
    "bg","text","border","ring","fill","stroke","from","via","to",
    "text","font","leading","tracking",
    "container","block","inline-block","inline","flex","inline-flex","grid","inline-grid",
    "grid-cols","grid-rows","col-span","row-span","col-start","col-end","row-start","row-end",
    "order","row","col",
    "flex-wrap","flex-row","flex-col","flex-grow","flex-shrink","basis",
    "translate-x","translate-y","-translate-x","-translate-y",
    "rotate","scale","skew-x","skew-y","origin",
    "border","border-x","border-y","border-t","border-b","border-l","border-r",
    "divide-x","divide-y","divide-x-reverse","divide-y-reverse",
    "rounded","rounded-t","rounded-b","rounded-l","rounded-r","rounded-full",
    "shadow","opacity","z",
    "relative","absolute","fixed","sticky","static",
    "inset","inset-x","inset-y",
    "overflow","overscroll",
    "cursor","select","pointer-events",
    "blur","brightness","contrast","grayscale","hue-rotate","invert","saturate","sepia",
    "backdrop-blur","backdrop-brightness","backdrop-contrast","backdrop-grayscale",
    "transition","duration","ease","delay","animate",
    "content","list-inside","list-outside","columns","aspect","object","order",
    ...screens.map((s) => `@${s}`)
  ];

  // gather candidate values
  const candidateValues = new Set<string>();

  [
    spacingKeys, gapKeys, fontSizeKeys, radiusKeys, borderWidthKeys,
    lineHeightKeys, letterSpacingKeys, widthKeys, heightKeys,
    minWidthKeys, maxWidthKeys, minHeightKeys, maxHeightKeys
  ].forEach(arr => arr.forEach(v => candidateValues.add(v)));

  [
    fractionCommon, nums0to12, nums1to12, nums1to6,
    rotateVals, scaleVals, aspectRatios, shadowKeys, cursorKeys,
    displayKeys, whiteSpaceKeys, overflowKeys, objectFitKeys,
    selectKeys, placeItems, placeContent, placeSelf, animations,
    transitionProps, easeFns, durationVals, ringWidths,
    ringOffsetWidths, opacityRange
  ].forEach(arr => arr.forEach(v => candidateValues.add(v)));

  const colorCandidates: string[] = [];
  for (const p of colorPalettes) for (const s of shades) colorCandidates.push(`${p}-${s}`);
  for (const f of flatColors) colorCandidates.push(f);

  // ---- step 8: prefix-value expansions -----------------------------------

  console.log("Step 8: prefix-value expansions...");
  const candidateArr = Array.from(candidateValues);
  const totalPV = prefixes.length * candidateArr.length;
  const pvCounter = progressCounter(totalPV);
  const pvSpinner = createSpinner(" prefix/value ");

  async function tryAdd(t: string) {
    try { if (await uno.parseToken(t)) final.add(t); } catch {}
  }

  for (const pr of prefixes) {
    if (pr.startsWith("@")) continue;

    for (const v of candidateArr) {
      pvSpinner.update(pvCounter.step());

      const tok = `${pr}-${v}`;
      await tryAdd(tok);

      if ([
        "m","mt","mr","mb","ml","mx","my",
        "inset","top","right","bottom","left"
      ].some(k => pr === k || pr.startsWith(k))) {
        await tryAdd(`-${tok}`);
      }

      await tryAdd(`${pr}-auto`);
      await tryAdd(`${pr}-full`);
      await tryAdd(`${pr}-screen`);
    }
  }

  pvSpinner.stop(`expanded ${final.size.toLocaleString()} so far`);

  // ---- step 9: colors ------------------------------------------------------

  console.log("Step 9: color classes...");
  const colorPrefixes = ["bg","text","border","ring","fill","stroke","from","via","to"];
  const totalColor = colorPrefixes.length * colorCandidates.length;
  const cc = progressCounter(totalColor);
  const cs = createSpinner(" colors ");

  for (const cp of colorPrefixes) {
    for (const c of colorCandidates) {
      cs.update(cc.step());
      await tryAdd(`${cp}-${c}`);
    }
  }

  cs.stop(`colors done (${final.size})`);

  // ---- step 10: FULL variant expansion ------------------------------------

  console.log("Step 10: Applying ALL discovered variants...");

  const fullVariants = extractAllVariantPrefixes(config.variants || []);

  const finalArr = Array.from(final);
  const totalVar = fullVariants.length * finalArr.length;
  const vc = progressCounter(totalVar);
  const vs = createSpinner(" variants ");

  for (const v of fullVariants) {
    for (const t of finalArr) {
      vs.update(vc.step());
      await tryAdd(`${v}${t}`);
    }
  }

  vs.stop(`variants done (${final.size})`);

  // ---- write --------------------------------------------------------------

  const sorted = Array.from(final).sort();
  writeFileSync("results/presetwind4-classes-no-arbitrary.txt", sorted.join("\n"), "utf-8");
  writeFileSync(
    "results/presetwind4-classes-no-arbitrary.json",
    JSON.stringify({ total: sorted.length, generatedAt: new Date().toISOString(), classes: sorted }, null, 2),
    "utf-8"
  );

  console.log(`\nSUCCESS! ${sorted.length.toLocaleString()} finite valid classes generated (FULL variants).`);
  console.log("→ results/presetwind4-classes-no-arbitrary.txt");
  console.log("→ results/presetwind4-classes-no-arbitrary.json");
}

dumpAllPresetWind4Classes_NoArbitrary().catch(console.error);
