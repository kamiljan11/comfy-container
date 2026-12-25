# Blog: the steps before a post may be published

Every post in `src/data/posts.ts` needs a receipt, `docs/blog-receipts/<slug>.json`: proof that its search
phrase, facts, language and cold readers were done on exactly the text that goes out. The test
`src/data/posts.test.ts` is part of the required check, so a post without a valid receipt cannot be merged,
whichever way it was made: by hand, from a film (`publish_post.py` of video-pipeline) or by the monthly news task.
The two automatic ways live outside this repository. Until they are taught these steps (`docs/quality/BACKLOG.md`)
nothing goes out unchecked: the film script stops with an error, because it edits a static sitemap that is gone, and the
monthly task stops at the test with a message that names the missing receipt.
Why it is built this way: ADR 0025.

Nobody writes the JSON by hand. One script does, and it opens the sources and runs the checkers itself:

```bash
npm run blog:receipt -- <step> <slug>
```

It needs Node 22.18 or newer (CI has 24), the repository's `node_modules`, `python3` and, for the language step, two
checkers that live outside this repository:

- the humanizer skill, `~/.claude/skills/humanizer/scripts/humanizer_check.py`, or its path in `HUMANIZER_CHECK`;
- for Polish a small script around LanguageTool, its path in `LANGUAGE_TOOL_CHECK`. It asks a LanguageTool server on
  your own computer (Java and `languagetool-server.jar`, free from languagetool.org), so no text is sent out.

Any program will do that takes a text file and prints JSON:
`{"hard_tells": {"<kind>": <count>}, "review_candidates": {"<kind>": ["<words>"]}}` for the first,
`{"uwagi": [{"regula": "<rule>", "blad": "<words>", "kontekst": "<words around>"}]}` for the second.

The repository is public and so are the receipts: no client names, no private paths, no secrets. Keep your notes (facts,
answers of the readers, the description of a film) in `blog-work/`: git ignores that folder.

## Before the steps: the post itself

A post is one entry of `POSTS` in `src/data/posts.ts` (the type `Post` there explains every field), newest first. Its
pictures go into `public/blog/<slug>/`. What the test wants from it:

| Field               | What it needs                                                                                                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`, `seoTitle` | the title is written for people. In search results 60 characters show whole; a longer Polish title gets a `seoTitle` with the words people search for. The test stops above 65                                                         |
| `description`       | Polish: 70 to 155 characters, the point first (a phone shows about 120); the test stops above 165. English: 50 to 300                                                                                                                  |
| `related`           | at least one post on a close subject. The link shows on both pages, so the older post needs no edit                                                                                                                                    |
| the text            | more than 5 blocks (a teaser of a guest article: 2 to 8, under 2500 characters as JSON), unique heading ids, no long dashes, no hype words, no search title, description or fifth of the text shared with another post; both languages |
| links in the text   | at least one per language to a page of this site: a dictionary entry (`/slowniczek/<slug>`, 666 of them), a post, a case study                                                                                                         |
| pictures            | WebP, at most 1600 px wide and 200 KB, with their real size, described in more than 20 characters; the cover at least 1000 px wide                                                                                                     |
| `updated`           | the day of the last change, when it is later than `date`; the receipt checks it against the day of the seal                                                                                                                            |

The sitemap, the list of the share-preview test and the canonical address come from `posts.ts` by themselves.

## The steps

1. **Start.** The phrase somebody types into a search engine and what that person wants to get. Its words have to be in
   the search title or the description; the seal refuses the post otherwise. Google's own suggestions show how people
   put it.

   ```bash
   npm run blog:receipt -- start <slug> --phrase "..." --intent "..." --by "who"
   ```

2. **Facts.** A text file, one fact per line: `words of the article | source | what the source says`. The words are
   copied exactly, from one paragraph. The source is an address, `own` (Kamil measured it; say where) or `example`
   (a made-up number in a sample prompt). Every number of two digits or more, or with a unit, needs a line; so does
   every other claim a reader could act on, which no script can find for you. Read the source before you write the
   line. Both languages are checked, picture descriptions too. At least one
   source has to be an address. The script opens each address and refuses a dead one. When a site refuses scripts,
   open the page in a browser yourself and add `--by-hand <address>`.

   ```bash
   npm run blog:receipt -- facts <slug> blog-work/facts.txt
   ```

3. **Language.** Work through the text with the humanizer skill first. The script then runs its checker on both
   languages and LanguageTool on the Polish text. Each kind of remark is fixed or kept with a reason; foreign names, for
   example, stay as `lt_spelling`. When an edit adds more of a kept kind, it asks again.

   ```bash
   npm run blog:receipt -- language <slug> --keep pl:banned_phrase="..."
   ```

4. **Cold reader, once per language.** Assume that nobody knows anything and everybody is learning. `prompt` writes a
   file with the article and the questions; give that file and nothing else to a fresh reader (a new agent without this
   conversation, or a person). Under each TERM, STOP and NEXT line of the answer add an `ANSWER:` line, then save it:

   - **TERM**: a word, abbreviation, name, number or picture the reader did not understand. Two answers count:
     `explained: <words of the article>`, which have to stand in the paragraph where the term first appears (for a
     picture or a heading: in the paragraph beside it), or `removed`. The test checks both, also after later edits.
   - **STOP**: any other place where they stopped. Say what you changed or why it stays.
   - **NEXT**: what they would search for next. Say where they find it, or that it is a post for later.
   - **ALONE**: what somebody who never saw the film takes away. "Nothing" stops the post: every piece has to be worth
     reading on its own.

   ```bash
   npm run blog:receipt -- prompt <slug> pl blog-work/read-pl.txt
   npm run blog:receipt -- reader <slug> pl blog-work/answer-pl.txt --read blog-work/read-pl.txt --by "who read it"
   ```

5. **Copies.** Compares the text with the guest article it points to and with the description of its film. A film
   that is not public yet has no description to read: give its text.

   ```bash
   npm run blog:receipt -- overlap <slug> --text youtube:<id>=blog-work/description.txt
   ```

6. **Seal**, then `npm test`.

   ```bash
   npm run blog:receipt -- seal <slug> --by "who"
   ```

`npm run blog:receipt -- verify <slug>` says what is missing at any moment. It exits with 1 when the post is not
ready and with 2 when the call was wrong or a tool failed.

## After an edit

Any change of the Polish or English text voids the seal. Run `facts` without a file (it only checks that the saved addresses still answer),
`language`, `overlap` and `seal`; reasons given with `--keep` stay. A new number, or a changed sentence that a fact
quotes, needs the facts file again, with all facts in it: it replaces the list. A source read more than 30 days ago is read again;
then `facts` with `--read-again` says so. Without it an unchanged line keeps its old day. A new cold reader is needed only when
more than a fifth of the words changed since the last one. `start` again changes the phrase and the intent and leaves
the other steps.

## The posts from before

`docs/blog-receipts/exempt.json` names the posts published before 2026-12-24 with short hashes of their text. They owe
no receipt and no link inside the text. A correction is fine, and so is a new cover; when more than a tenth of the words changed, the
test asks for a receipt. Then take the post through the steps and remove its name from `exempt.json` and from `BEFORE_THE_GATE` in
`posts.test.ts`. Nothing is ever added to either, and hashes are not refreshed: the test holds the hash of every entry.
