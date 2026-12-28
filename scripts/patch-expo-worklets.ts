import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TARGET_VERSION = "0.15.0";

function patchAndroidCmake(): void {
  const filePath = path.join(
    ROOT,
    "node_modules",
    "expo-modules-core",
    "android",
    "cmake",
    "worklets.cmake"
  );
  if (!fs.existsSync(filePath)) {
    console.log("Skipping Android patch: worklets.cmake not found.");
    return;
  }
  const content = fs.readFileSync(filePath, "utf8");
  if (content.includes("WORKLETS_STABLE_API_TARGET")) {
    console.log("Android worklets.cmake already defines WORKLETS_STABLE_API_TARGET.");
    return;
  }
  const addition = `
target_compile_definitions(
  expo-modules-worklets
  PRIVATE
  "WORKLETS_STABLE_API_TARGET=\\"${TARGET_VERSION}\\""
)
`;
  fs.writeFileSync(filePath, `${content.trimEnd()}\n${addition}`, "utf8");
  console.log(`Patched ${path.relative(ROOT, filePath)} with WORKLETS_STABLE_API_TARGET="${TARGET_VERSION}".`);
}

function patchIosPodspec(): void {
  const filePath = path.join(
    ROOT,
    "node_modules",
    "expo-modules-core",
    "ExpoModulesWorkletsAdapter.podspec"
  );
  if (!fs.existsSync(filePath)) {
    console.log("Skipping iOS patch: ExpoModulesWorkletsAdapter.podspec not found.");
    return;
  }
  const content = fs.readFileSync(filePath, "utf8");
  if (content.includes("WORKLETS_STABLE_API_TARGET")) {
    console.log("iOS ExpoModulesWorkletsAdapter.podspec already defines WORKLETS_STABLE_API_TARGET.");
    return;
  }
  const anchor = "'CLANG_CXX_LANGUAGE_STANDARD' => 'c++20',";
  if (!content.includes(anchor)) {
    throw new Error(`Could not find insertion anchor in ${filePath}`);
  }
  const replacement = `${anchor}\n    'OTHER_CPLUSPLUSFLAGS' => '$(inherited) -DWORKLETS_STABLE_API_TARGET=\\"${TARGET_VERSION}\\"',`;
  fs.writeFileSync(filePath, content.replace(anchor, replacement), "utf8");
  console.log(`Patched ${path.relative(ROOT, filePath)} with WORKLETS_STABLE_API_TARGET="${TARGET_VERSION}".`);
}

patchAndroidCmake();
patchIosPodspec();
