# ADR-0019: a blog post is published only with a receipt

Date: 2026-12-24 | Status: proposed (accepted when the pull request is merged)

**Context:** Posts reach the site in three ways: by hand, from a film, and by a monthly task that merges by itself.
Search checks, facts, language and a cold reader were rules in a skill, so each way could skip them, and one post was
missing from the sitemap for two weeks.

**Decision:** One place all three must pass, the required test. Each post has a receipt with a hash of its text
(`docs/BLOG.md`). What a script can judge is checked again in the test. What needs judgement leaves traces that can
be checked: facts and readers quote the text, sources are opened. Sitemap and test lists are generated from the posts.

**Alternatives:** A rule in each of the three ways: the state before, forgotten first by the next way. A review by a
model in CI: paid, and red at random. A static sitemap compared by a test: one more file to keep.

**Consequences:** A new post costs two short agent runs and about ten minutes. An edit voids the seal; renewing it is
three commands. 18 older posts are exempt while their text stays, by a list that only shrinks.

**Koszt cykliczny:** none in money (no paid service, no new dependency); per post two reader runs on the subscription.

**Traps:** The receipt proves that the steps were done, not that they were done well: an agent that invents a reader
passes. An agent that merges its own work could also change the test: review looks at `posts.test.ts`, `blogReceipt.ts`
and `exempt.json` in a pull request that adds a post. The language checkers live
outside the repository (humanizer skill, LanguageTool); CI reads only their result.
