import * as Fs from "node:fs"
import * as Path from "node:path"
import type * as Preset from "@docusaurus/preset-classic"
import type { Config, Plugin } from "@docusaurus/types"
import { themes as prismThemes } from "prism-react-renderer"

// https://docusaurus.io/docs/api/docusaurus-config

/**
 * the datasets the live examples need, in ./data at the repository root.
 * Git ignores ./data (see data/readme.md), so datasets are never committed:
 * the build takes them from there. What the examples import, webpack
 * bundles by itself; what they request by URL is copied into the site
 */
const EXAMPLE_DATA = {
  imported: ["small.json"],
  served: ["spectrogram_plots", "srkw-calls"],
}

const DATA = Path.resolve(__dirname, "../../data")

/** where the served data is copied, for the site to serve; git ignores it */
const STAGED = Path.resolve(__dirname, ".example-data")

/**
 * copies the served data into STAGED, before the site is built or served
 * by the dev server. Fails, naming every missing file, when ./data does not
 * hold what the examples need: the site would build, with broken examples
 */
function exampleData(): Plugin {
  return {
    name: "example-data",
    loadContent() {
      const missing = [...EXAMPLE_DATA.imported, ...EXAMPLE_DATA.served]
        .filter(path => !Fs.existsSync(Path.join(DATA, path)))
        .map(path => `  data/${path}`)
      if (missing.length > 0)
        throw Error(
          `The live examples need these files, which are not in ./data:\n${missing.join("\n")}\nSee data/readme.md.`,
        )
      Fs.rmSync(STAGED, { force: true, recursive: true })
      for (const path of EXAMPLE_DATA.served)
        Fs.cpSync(Path.join(DATA, path), Path.join(STAGED, path), {
          recursive: true,
        })
    },
  }
}

/**
 * one React for the site and every package it imports. A package linked
 * from another checkout, such as specviz while it is linked, would
 * otherwise bring that checkout's own copy, and hooks fail across copies
 */
/**
 * Every package uses the site's React, including a local specviz checkout,
 * which has its own copy.
 */
function oneReact(): Plugin {
  const dir = (name: string) =>
    Path.dirname(require.resolve(`${name}/package.json`))
  return {
    name: "one-react",
    configureWebpack: () => ({
      resolve: {
        alias: { react: dir("react"), "react-dom": dir("react-dom") },
      },
    }),
  }
}

// settings for this checkout, in .env at the repository root: see .env.example
const ENV = Path.resolve(__dirname, "../../.env")
if (Fs.existsSync(ENV)) process.loadEnvFile(ENV)

/**
 * A local specviz checkout to use in place of the published package, in the
 * dev server only: `docusaurus build` sets NODE_ENV to production, and always
 * uses the published package. The path is relative to the repository root.
 * The checkout must be built.
 */
function localSpecviz(): Plugin {
  return {
    name: "local-specviz",
    configureWebpack() {
      const specviz = process.env.SPECVIZ || undefined
      if (specviz == null || process.env.NODE_ENV === "production") return {}
      const dir = Path.resolve(__dirname, "../..", specviz)
      const entry = Path.join(dir, "dist/index.js")
      if (!Fs.existsSync(entry))
        throw Error(`SPECVIZ: ${entry} does not exist; build specviz first`)
      return {
        resolve: {
          alias: {
            "@meridian-analytics/specviz$": entry,
            "@meridian-analytics/specviz": dir,
          },
        },
      }
    },
  }
}

const preset: Preset.Options = {
  blog: false,
  docs: {
    sidebarPath: "./sidebars.ts",
  },
  theme: {
    customCss: "./src/css/custom.css",
  },
}

const themeConfig: Preset.ThemeConfig = {
  image: "img/example-annotation.png",
  navbar: {
    title: "SpecCluster",
    logo: {
      alt: "SpecCluster logo",
      src: "img/logo.svg",
    },
    items: [
      { to: "docs/category/guides", label: "Guides", position: "left" },
      { to: "docs/category/api", label: "API", position: "left" },
      { to: "docs/category/examples", label: "Examples", position: "left" },
      {
        href: "https://github.com/meridian-analytics/spec-cluster",
        label: "GitHub",
        position: "right",
      },
    ],
  },
  footer: {
    style: "dark",
    links: [
      {
        title: "API",
        items: [
          { label: "Scene", to: "docs/api/scene" },
          { label: "Point", to: "docs/api/point" },
          { label: "Label", to: "docs/api/label" },
          { label: "Selection", to: "docs/api/selection" },
          { label: "Scale", to: "docs/api/scale" },
          { label: "Camera", to: "docs/api/camera" },
        ],
      },
      {
        title: "Examples",
        items: [
          {
            label: "Spec Visualization",
            to: "docs/examples/spec-visualization",
          },
          {
            label: "Shape Visualization",
            to: "docs/examples/shape-visualization",
          },
          { label: "Annotation", to: "docs/examples/annotation" },
        ],
      },
      {
        title: "More",
        items: [
          {
            label: "GitHub",
            href: "https://github.com/meridian-analytics/spec-cluster",
          },
          {
            label: "Specviz",
            href: "https://meridian-analytics.github.io/specviz/",
          },
        ],
      },
    ],
  },
  prism: {
    theme: prismThemes.github,
    darkTheme: prismThemes.dracula,
  },
}

const config: Config = {
  baseUrl: "/spec-cluster/",
  favicon: "img/favicon.ico",
  i18n: { defaultLocale: "en", locales: ["en"] },
  onBrokenLinks: "throw",
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
  },
  organizationName: "meridian-analytics",
  plugins: [exampleData, oneReact, localSpecviz],
  presets: [["classic", preset]],
  projectName: "spec-cluster",
  staticDirectories: ["static", ".example-data"],
  tagline: "Explore clusters of spectrograms in 3D",
  themeConfig,
  title: "SpecCluster",
  trailingSlash: false,
  url: "https://meridian-analytics.github.io",
}

export default config
