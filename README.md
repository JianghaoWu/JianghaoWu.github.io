# Jianghao Wu · 伍江浩

Personal academic website at [jianghao.site](https://jianghao.site/). The home page is built with Jekyll and Jekyll Scholar. Fonts, illustrations, icons and the portrait are served locally.

## Local preview

Use Ruby 3.3 and Bundler, matching the Pages workflow.

```sh
bundle install
bundle exec jekyll serve
```

Open [localhost:4000](http://localhost:4000/). Run `JEKYLL_ENV=production bundle exec jekyll build` to check the production output in `_site/`.

## Updating content

- Edit both biographies in `_pages/about.md`. Contact details and profile links are in `_config.yml`.
- Add news to the top of `_data/updates.yml` using a month in YYYY-MM format and English and Chinese Markdown. The first four items are visible by default.
- Add papers to `_bibliography/papers.bib` in display order. Use unique keys, `Last, First` author names, a venue abbreviation in `abbr`, and a DOI or direct URL. Use `selected = {true}` for the shortlist. Optional fields include `code`, `arxiv`, `alias` for search, and `preview` for an original figure in `assets/img/publication_preview/`. The `art` field selects one of six decorative illustrations in `assets/img/home/research.webp`. Omit it for other works. An unpublished submission uses `@unpublished` until a publication record is available.
- Edit research experience, honors and reviewer service in `_includes/academic-history.html`. The home page uses `_layouts/about.html`, `assets/css/home.css` and `assets/js/home.js`.
- The typography uses DM Sans, Newsreader and Birthstone. Icons include Lucide and Simple Icons. Their licenses are in `assets/fonts/` and `assets/img/home/`.

Pushing to `main` triggers the existing GitHub Actions workflow. It publishes the built site to `gh-pages` with the custom domain `jianghao.site`.
