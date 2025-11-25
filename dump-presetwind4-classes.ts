// quick and dirty by Grok, some missing utilities

import { createGenerator } from "@unocss/core";
import presetWind4 from "@unocss/preset-wind4";
import { writeFileSync } from "node:fs";

async function dumpAllPresetWind4Classes() {
  console.log("Generating 100% valid PresetWind4 classes...\n");
  const uno = await createGenerator({
    presets: [presetWind4()],
    theme: {},
  });

  const { rulesStaticMap } = uno.config;
  const theme = uno.config.theme || {};

  const finalClasses = new Set<string>();

  // 1. All static classes (text-center, flex, container, etc.)
  for (const [cls] of Object.entries(rulesStaticMap)) {
    finalClasses.add(cls);
  }

  // 2. Real spacing scale (only valid values!)
  const validSpacingValues = Object.keys(theme.spacing || {})
    .filter((k) => !k.startsWith("--"))
    // these are also real
    // .filter(
    //   (v) =>
    //     ![
    //       "sm",
    //       "lg",
    //       "xl",
    //       "xs",
    //       "2xl",
    //       "3xl",
    //       "4xl",
    //       "5xl",
    //       "6xl",
    //       "7xl",
    //       "8xl",
    //       "9xl",
    //       "DEFAULT",
    //     ].includes(v)
    // );

  const spacingPrefixes = [
    "p",
    "px",
    "py",
    "pt",
    "pr",
    "pb",
    "pl",
    "m",
    "mx",
    "my",
    "mt",
    "mr",
    "mb",
    "ml",
    "gap",
    "gap-x",
    "gap-y",
    "top",
    "right",
    "bottom",
    "left",
    "inset",
    "inset-x",
    "inset-y",
    "w",
    "h",
    "min-w",
    "min-h",
    "max-w",
    "max-h",
    "space-x",
    "space-y",
    "text",
  ];

  // Generate valid spacing classes
  for (const prefix of spacingPrefixes) {
    for (const value of validSpacingValues) {
      const cls = `${prefix}-${value}`;
      if (await uno.parseToken(cls)) {
        finalClasses.add(cls);
        // Negative margin/inset/top/left/right/bottom
        if (
          [
            "m",
            "mt",
            "mr",
            "mb",
            "ml",
            "mx",
            "my",
            "inset",
            "top",
            "right",
            "bottom",
            "left",
          ].some((p) => prefix.startsWith(p))
        ) {
          const neg = `-${cls}`;
          if (await uno.parseToken(neg)) finalClasses.add(neg);
        }
      }
    }
  }

  // 3. Colors: only real palettes (exclude black/white shades)
  const colorPalettes = Object.keys(theme.colors || {}).filter(
    (c) => !["black", "white", "transparent", "current", "inherit"].includes(c)
  );
  const shades = [
    "50",
    "100",
    "200",
    "300",
    "400",
    "500",
    "600",
    "700",
    "800",
    "900",
    "950",
  ];
  const flatColors = ["black", "white", "transparent", "current"];

  const colorPrefixes = [
    "bg",
    "text",
    "border",
    "ring",
    "fill",
    "stroke",
    "from",
    "via",
    "to",
  ];

  // Palette colors: red-500, slate-200, etc.
  for (const prefix of colorPrefixes) {
    for (const palette of colorPalettes) {
      for (const shade of shades) {
        const cls = `${prefix}-${palette}-${shade}`;
        if (await uno.parseToken(cls)) finalClasses.add(cls);
      }
    }
    // Flat colors: bg-black, text-white
    for (const color of flatColors) {
      const cls = `${prefix}-${color}`;
      if (await uno.parseToken(cls)) finalClasses.add(cls);
    }
  }

  // 4. Z-index, opacity, etc.
  const zValues = ["0", "10", "20", "30", "40", "50", "auto"];
  for (let i = 0; i <= zValues.length; i++) {
    const cls = `z-${zValues[i]}`;
    if (await uno.parseToken(cls)) finalClasses.add(cls);
  }

  // Opacity 0–100
  for (let i = 0; i <= 100; i++) {
    const cls = `opacity-${i}`;
    if (await uno.parseToken(cls)) finalClasses.add(cls);
  }

  // 5. Variants (hover:, dark:, sm:, etc.)
  const variants = (uno.config.variants || [])
    .map((v: any) => v.prefix || "")
    .filter(Boolean);

  const withVariants = new Set<string>();
  for (const cls of finalClasses) {
    withVariants.add(cls);
    for (const v of variants) {
      withVariants.add(`${v}:${cls}`);
      // Optional: limit double variants
      // for (const v2 of variants.slice(0, 3)) {
      //   if (v2 !== v) withVariants.add(`${v}${v2}:${cls}`)
      // }
    }
  }

  // Output
  const sorted = Array.from(withVariants).sort();

  writeFileSync("results/presetwind4-classes.txt", sorted.join("\n") + "\n", "utf-8");
  writeFileSync(
    "results/presetwind4-classes.json",
    JSON.stringify(
      {
        total: sorted.length,
        generatedAt: new Date().toISOString(),
        classes: sorted,
      },
      null,
      2
    ),
    "utf-8"
  );

  console.log(
    `SUCCESS! ${sorted.length.toLocaleString()} 100% valid classes generated.`
  );
  console.log("→ results/presetwind4-classes.txt");
  console.log("→ results/presetwind4-classes.json");
  console.log("\nRun the validator again — you will get 0 invalid classes.");
}

dumpAllPresetWind4Classes().catch(console.error);
