# Eddie Zhao’s Technical Notes

A personal technical blog by Eddie Zhao, written in Markdown and published with Quarto. [Read the blog](https://eddie-yz.github.io/).

## Write a post

Each post lives in its own folder under `site/posts/`. Copy `site/posts/curvature/` to start from a working example with equations, a table, and an interactive figure. Edit the title, description, date, categories, and body in `index.qmd`. Place images alongside the post and reference them with `![Image description](filename.png)`.

English is the default for articles, titles, captions, and interactive controls. Posts inherit the author name Eddie Zhao from `site/posts/_metadata.yml`.

## Preview locally

On macOS, double-click `preview.command`. Alternatively, install Quarto CLI 1.8.27 and run `quarto preview site` from the repository root. The browser refreshes when you save. Press Ctrl+C to stop the preview. Quarto writes the generated site to `site/_site/`, which Git ignores.

## Publish

Push your changes to `master`. The **Publish Quarto blog** workflow builds the site and deploys it to GitHub Pages. In the repository settings, the Pages publishing source should be **GitHub Actions**. The workflow publishes the output from `site/`. The repository root also contains the original homepage.

## Analytics

Create a GA4 web data stream for `https://eddie-yz.github.io`. In the repository, open **Settings → Secrets and variables → Actions → Variables** and save the measurement ID (beginning with `G-`) as `GA4_MEASUREMENT_ID`. Run the publishing workflow again to enable analytics. The site can publish without an ID, and local previews omit the tracking script by default.

After publishing, open the GA4 Realtime report and check for `page_view` and `demo_interaction`. Each interactive figure sends its event the first time a reader moves its slider during a page view. To compare figures by name, create an event-scoped custom dimension for the `demo_name` event parameter. Use the Pages and screens report to explore article views and trends by page path and date.
