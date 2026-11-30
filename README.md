# Oxford AI portfolio

Katherine Kehoe’s portfolio of applied AI and product development projects.

- [E-commerce sentiment analysis](https://github.com/kehoekatherine/ecommerce-sentiment-analysis)
- [Original Colab research notebook](https://colab.research.google.com/drive/1Q9W_kmUsiglc0ZrNsxUhGaNdMtlVKkhS)
- [Reusable project publication template](template/PROJECT.md)

## Website

The static site is in `docs/`. Preview it with `python -m http.server 8000 --directory docs`. After publishing the two repositories, set **Settings → Pages → Source → GitHub Actions** in each, then run their Pages workflows. The project workflow deploys the independent SentimentIQ app after repository checks. Confirm both public pages load and the links on the portfolio point to the published artifacts.
