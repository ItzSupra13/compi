const esbuild = require("esbuild")
const path = require("path")
const fs = require("fs")

const extensionDir = path.join(__dirname, "../extension")
const distDir = path.join(extensionDir, "dist")

// Create dist directory
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true })
}

// Copy static files
const publicDir = path.join(extensionDir, "public")
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, distDir, { recursive: true })
}

// Build popup
esbuild
  .build({
    entryPoints: [path.join(extensionDir, "src/popup.tsx")],
    bundle: true,
    outfile: path.join(distDir, "popup.js"),
    jsx: "transform",
    external: [":react", "react-dom"],
    define: {
      "process.env.REACT_APP_BACKEND_URL": JSON.stringify(process.env.REACT_APP_BACKEND_URL || "http://localhost:3000"),
    },
  })
  .catch(() => process.exit(1))

// Build options
esbuild
  .build({
    entryPoints: [path.join(extensionDir, "src/options.tsx")],
    bundle: true,
    outfile: path.join(distDir, "options.js"),
    jsx: "transform",
    external: [":react", "react-dom"],
  })
  .catch(() => process.exit(1))

// Build service worker
esbuild
  .build({
    entryPoints: [path.join(extensionDir, "src/service-worker.ts")],
    bundle: true,
    outfile: path.join(distDir, "service-worker.js"),
    define: {
      "process.env.BACKEND_URL": JSON.stringify(process.env.BACKEND_URL || "http://localhost:3000"),
    },
  })
  .catch(() => process.exit(1))

console.log("[v0] Extension built to", distDir)
