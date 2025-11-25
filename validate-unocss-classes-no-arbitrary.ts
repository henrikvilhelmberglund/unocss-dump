// validate-unocss-classes-final.ts
import { createGenerator } from "@unocss/core";
import presetWind4 from "@unocss/preset-wind4";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

interface ValidationReport {
  total: number;
  valid: number;
  invalid: number;
  processingTimeMs: number;
  timestamp: string;
  validExamples: string[];
  allInvalid: string[];
}

async function validateAllClasses(
  includeVariants: boolean = true,
  dumpCss: boolean = true
) {
  console.log("Starting UnoCSS PresetWind4 validation...\n");

  const uno = await createGenerator({
    presets: [presetWind4()],
    theme: {},
  });

  // Load classes
  let allClasses: string[] = [];
  const txtPath = "results/presetwind4-classes-no-arbitrary.txt";
  const jsonPath = "results/presetwind4-classes-no-arbitrary.json";

  if (existsSync(txtPath)) {
    console.log(`Loading from ${txtPath}...`);
    allClasses = readFileSync(txtPath, "utf-8")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  } else if (existsSync(jsonPath)) {
    console.log(`Loading from ${jsonPath}...`);
    const data = JSON.parse(readFileSync(jsonPath, "utf-8"));
    allClasses = (data.fullStaticDump || data.exampleWithVariants || []).filter(
      Boolean
    );
  } else {
    console.warn("No dump found. (path: results/presetwind4-classes-no-arbitrary.txt/json)");
    allClasses = [];
    return;
  }

  if (!includeVariants) {
    allClasses = allClasses.filter((c) => !c.includes(":"));
    console.log(`Filtered out variants → ${allClasses.length} classes`);
  }

  console.log(`Validating ${allClasses.length.toLocaleString()} classes...\n`);

  const validClasses: string[] = [];
  const invalidClasses: string[] = [];
  const validWithCss: string[] = [];
  const startTime = Date.now();

  for (let i = 0; i < allClasses.length; i++) {
    const cls = allClasses[i];
    const { css } = await uno.generate(cls, {
      preflights: false,
      minify: true,
    });

    if (css.trim()) {
      validClasses.push(cls);
      if (dumpCss) {
        validWithCss.push(`${cls} → ${css.trim()}`);
      }
    } else {
      invalidClasses.push(cls);
      if (invalidClasses.length <= 5) {
        console.log(`Invalid: "${cls}" → no CSS generated`);
      }
    }

    if ((i + 1) % 500 === 0 || i === allClasses.length - 1) {
      const progress = (((i + 1) / allClasses.length) * 100).toFixed(1);
      console.log(
        `Progress: ${i + 1}/${allClasses.length} (${progress}%) | Valid: ${
          validClasses.length
        } | Invalid: ${invalidClasses.length}`
      );
    }
  }

  const timeMs = Date.now() - startTime;

  // Final Report
  const report: ValidationReport = {
    total: allClasses.length,
    valid: validClasses.length,
    invalid: invalidClasses.length,
    processingTimeMs: timeMs,
    timestamp: new Date().toISOString(),
    validExamples: validClasses.slice(0, 20),
    allInvalid: invalidClasses,
  };

  // Write all outputs
  writeFileSync(
    "results/valid-classes-no-arbitrary.txt",
    validClasses.sort().join("\n") + "\n",
    "utf-8"
  );
  writeFileSync(
    "results/invalid-classes-no-arbitrary.txt",
    invalidClasses.sort().join("\n") + "\n",
    "utf-8"
  );
  writeFileSync(
    "results/valid-classes-no-arbitrary.json",
    JSON.stringify(validClasses.sort(), null, 2),
    "utf-8"
  );
  writeFileSync(
    "results/invalid-classes-no-arbitrary.json",
    JSON.stringify(invalidClasses.sort(), null, 2),
    "utf-8"
  );
  writeFileSync(
    `results/validation-report-no-arbitrary-${new Date().toISOString().replace(/[:.]/g, "-")}.json`,
    JSON.stringify(report, null, 2),
    "utf-8"
  );

  if (dumpCss && validWithCss.length > 0) {
    writeFileSync(
      "results/valid-classes-with-css.txt",
      validWithCss.join("\n") + "\n",
      "utf-8"
    );
  }

  console.log("\nValidation Complete!");
  console.log("=".repeat(60));
  console.log(`Total classes     : ${report.total.toLocaleString()}`);
  console.log(
    `Valid             : ${report.valid.toLocaleString()} (${(
      (report.valid / report.total) *
      100
    ).toFixed(2)}%)`
  );
  console.log(
    `Invalid           : ${report.invalid.toLocaleString()} (${(
      (report.invalid / report.total) *
      100
    ).toFixed(2)}%)`
  );
  console.log(`Time              : ${(timeMs / 1000).toFixed(2)}s`);
  console.log("=".repeat(60));
  console.log("Outputs:");
  console.log("   validated-classes-no-arbitrary.txt");
  console.log("   invalid-classes-no-arbitrary.txt");
  console.log("   valid-classes-no-arbitrary.json");
  console.log("   invalid-classes-no-arbitrary.json");
  console.log("   valid-classes-with-css-no-arbitrary.txt");
  console.log(`   validation-report-no-arbitrary-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);

  if (invalidClasses.length === 0) {
    console.log("\nPerfect! 100% valid classes. Your dump script is solid!");
  } else {
    console.log(
      `\nFound ${invalidClasses.length} invalid classes. Check invalid-classes.txt/json to fix the dumper.`
    );
  }
}

// Run it
validateAllClasses(true, true).catch(console.error);
