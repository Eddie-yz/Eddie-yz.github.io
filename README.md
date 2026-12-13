# Eddie Zhao’s Technical Notes

A personal technical blog by Eddie Zhao, written in Markdown and published with Quarto. [Read the blog](https://eddie-yz.github.io/).

## Write a post

Each post lives in its own folder under `site/posts/`. Create an `index.qmd` with a title and a quoted year-month date, such as `date: "2026-08"`. Write the body below the YAML header. Place images alongside the post and reference them with `![Image description](filename.png)`.

English is the default for articles, titles, captions, and interactive controls. Posts inherit the author name Eddie Zhao from `site/posts/_metadata.yml`.

## Preview locally

On macOS, double-click `preview.command`. Alternatively, install Quarto CLI 1.8.27 and run `quarto preview site` from the repository root. The browser refreshes when you save. Press Ctrl+C to stop the preview. Quarto writes the generated site to `site/_site/`, which Git ignores.

## Publish

Push your changes to `master`. The **Publish Quarto blog** workflow builds the site and deploys it to GitHub Pages. In the repository settings, the Pages publishing source should be **GitHub Actions**. The workflow publishes the output from `site/`. The repository root also contains the original homepage.
