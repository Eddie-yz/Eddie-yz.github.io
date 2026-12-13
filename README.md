# Eddie Zhao’s Technical Notes

A personal technical blog by Eddie Zhao, written in Markdown and published with Quarto. [Read the blog](https://eddie-yz.github.io/).

## Write a post

Each post lives in its own folder under `site/posts/`. Create an `index.qmd` with a title and a quoted year-month date, such as `date: "2026-08"`. Write the body below the YAML header. Place images alongside the post and reference them with `![Image description](filename.png)`.

English is the default for articles, titles, captions, and interactive controls. Posts inherit the author name Eddie Zhao from `site/posts/_metadata.yml`.

## Preview locally

On macOS, double-click `preview.command`. Alternatively, install Quarto CLI 1.8.27 and run `quarto preview site` from the repository root. The browser refreshes when you save. Press Ctrl+C to stop the preview. Quarto writes the generated site to `site/_site/`, which Git ignores.

## Publish

Push your changes to `master`. The **Publish Quarto blog** workflow builds the site and deploys it to GitHub Pages. In the repository settings, the Pages publishing source should be **GitHub Actions**. The workflow publishes the output from `site/`. The repository root also contains the original homepage.

## Analytics

The publishing workflow adds GA4 measurement ID `G-R2CNX516R7` to the live site. To switch data streams, set the repository variable `GA4_MEASUREMENT_ID` and rerun the workflow. Local previews omit the tracking script.

Use the Pages and screens report to compare article views by page path and date. The asynchronous RL article sends `demo_interaction` on the first control interaction with each figure per page load. Register `demo_name` as an event-scoped custom dimension in GA4 to break down these events by figure.
