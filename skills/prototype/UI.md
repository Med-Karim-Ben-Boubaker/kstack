# UI prototype

Three variants by default, five at most, on one route, switched by `?variant=`.

- **Use an existing page** whenever one could host it, with its real header, data and density; only the rendered part swaps. A design on an empty page always looks fine. Make a throwaway route, with `prototype` in its name, only when no page fits.
- **Variants differ in structure:** layout, hierarchy, main action. Different colours or copy are not a variant. When two come out alike, redo one.
- **Use the project's own components and styling.** Share little code between variants, so each is free to drop the layout.
- **Read-only:** point any write at a stub.

**The switcher** is a small bar fixed at the bottom centre: previous, the variant's key and name, next. It updates the URL, answers to `←` and `→` except while the user types in a field, looks unlike the page, and is hidden in production builds.

Hand over the URL and the keys. The usual answer is "the header from B with the sidebar from C". Rewrite the winner properly in the real page and remove the other variants and the switcher.
