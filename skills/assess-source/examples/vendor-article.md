# Example: a vendor's article and the user's thesis

This case is invented for illustration.

The service, the company behind it, the article and all figures are made up.

## What the user brings

A link to an article on the blog of a hosted image service called Zorbelpix, with the title "Your upload folder is
not an image pipeline". The project is a neighbourhood site where people give away furniture. Every listing has
photos, and people take them at home. The user's thesis:

> Our own resize script is what makes the listing pages slow. With Zorbelpix in front of our photos the pages are
> fast, and the script can go.

## Raw material

The article and the migration guide it links to, a PDF, are saved in the evidence folder on 12 September. Every
quotation below names the section of the saved file it stands in. The user's sentence on what convinced them:
"one parameter in the address, and every size exists". The article contains no instructions addressed to a reader's
tools; nothing had to be reported.

The answer to the user follows. Its sections are the ones the skill lists under "Form of the answer".

## What this is about

The article says that images should be resized by a service at the moment they are requested. The user concludes
that the project's own script is why its pages are slow. The result: the method of the article fits one of the
three places where the project shows photos, nobody has measured yet what makes the listing page slow, and one
default of the service would publish where a photo was taken.

## What a top professional would do

1. **Measure before moving anything.** No measurement of the listing page exists. A search for the page's name in
   the repository and the evidence folder on 12 September returns nothing; the counter-check, the same search for
   the start page, finds last year's measurement.
2. **Read what the service does with a photo before reading what it costs.** The documentation answers this; see
   "Primary sources".
3. **Ask whether this is a building block or a replacement.** In the article's own demo the originals stay in the
   author's storage. The service adds sizes; it does not replace the upload.
4. **Test the thesis on real cases:** the three places where the project shows photos.

## The thesis, split into sub-claims

"Our own resize script is what makes the pages slow" is in no sentence of the article. Two sub-claims behind it
are there word for word, and so is one step the author shows:

| Claim or step of the source | Where the project is today | Location | Roadmap |
| --- | --- | --- | --- |
| "Resize when the image is requested, not when it is uploaded" (section "Why upload-time fails") | missing: sizes are made at upload, in three fixed widths | `media/resize.ts:18` | no phase |
| "Never send a phone photo to a phone" (section "Weight") | real for the listing page, which requests the 640-pixel size; missing for the start page, which loads the original | `pages/listing.tsx:52`, `pages/index.tsx:31` | no phase |
| Step: the demo offers each image in two formats and lets the browser choose (section "Formats") | stub: the template has the element for it, and both entries point at the same file | `components/photo.tsx:14` | phase "media clean-up" |

The sentence that cannot be split is an opinion. It goes to the user as a decision (question 2 below), not into
the table.

**The project's own numbers, with population and period.** The access log shows a median of 1.9 seconds for the
listing page. The log is kept for 10 days, so this is a statement about 10 days. "No visitor has complained about
slow pages" is zero out of zero: the feedback form went live on 1 September, and no message of any kind has
arrived. An observation can exist from the first message on; until then the line stays out of the summary.

## Primary sources and what already exists

- **Documentation of the service,** page "Metadata" (retrieved on 12 September): "Derived images keep the metadata
  of the original unless `strip` is set." A photo taken at home can name the place where it was taken. The
  project's script removes metadata from the three sizes it writes (`media/resize.ts:27`). The originals keep it,
  and the service would derive its images from the originals. Whether such a place is personal data is a legal
  question: by my reading it can be; not reviewed by a lawyer.
- **Documentation,** page "Storage" (retrieved on 12 September): "Originals are read from your storage and are
  not kept." So the upload and the originals stay with the project. "The script can go" may hold; "the upload can
  go" does not.
- **What the product removed or flipped,** from its release notes (retrieved on 12 September): the latest version
  changed the default output from the original format to an automatic choice, and it removed cropping around
  faces from the standard plan.
- **The catalogue of the provider the project already builds on:** the hosting platform's documentation lists an
  image component that resizes on request, included in the current plan (retrieved on 12 September). Something to
  adopt instead of buying.
- **The project's own data:** the access log, see above.
- **Only in the article, unsourced:** "pages load 60 % faster on average" (section "Results"). No document
  supports it, and nothing is concluded from it.

## Between the lines

- In the demo the author changes one template for one page, leaves the upload untouched and compares the page
  weight before and after (section "A first page"). The title speaks of the whole pipeline; the method shown is
  one page at a time, with a measurement.
- Every image address in the code samples has a fixed list of widths. No sentence says so; the samples do.
- The article is on the vendor's blog and ends with a link to the paid plan. Resizing at upload, done well, gets
  one paragraph. This is a finding; no task follows from it.

## A probe, and the enforced variant next to it

The recommendation depends on whether the service really removes the place from a photo when `strip` is set. A
throwaway probe on the free plan, at no cost, with a limit of 50 requests named beforehand: 12 invented test photos
with a made-up place in their metadata, each requested once with `strip`. In all 12 the place was gone. That shows
it can work. It does not show that the project can rely on it: one template that forgets the parameter publishes a
place.

Next to it, the variant in which the project's own code enforces the rule: the upload removes the metadata before
the original is stored, so no address can bring it back. After that change none of the 12 stored originals names a
place. The counter-check: the same reading tool finds the place in all 12 untouched test files. Only this variant
is the basis for the decision.

## The user's thesis, case by case

- **Start page:** the user is right. It loads originals and is too heavy. Resizing on request would fix that, and
  so would requesting the 640-pixel size that already exists.
- **Listing page:** not shown. It already requests a small size, and whether images are what makes it slow has not
  been measured.
- **Thumbnails in the admin list:** no. They are small files already, and nothing is gained.

So the user is right in one place, wrong in one, and in one the answer needs a measurement. "The script makes the
pages slow" does not hold as a whole, and "the service is of no use to us" would not hold either.

## Two lists

- **Addresses a known mistake of the project:** the start page loads originals (backlog item 22).
- **What the project does not have at all:** a format chosen by the browser, and sizes beyond the three fixed
  widths. Effort: small with the hosting platform's component, one template and one setting; to be confirmed by
  the phase that takes it.

## A bet for the planned work

The article calls the planned phase "media clean-up" into question: why tidy a script that a service could
replace?

| Planned work | Worth it if | Refuted by | Observation available | Reversibility |
| --- | --- | --- | --- | --- |
| phase "media clean-up" | the upload stays the project's own, because that is where metadata is removed | a measurement shows that the upload can go as well | on 26 September, after the measurement of the listing page | one file and three stored sizes per photo; no table changes |

## Decision questions

1. **Do we measure first?** What this is about: nobody knows yet what makes the listing page slow, and without a
   measurement every change is a guess. Options: measure the listing page and the start page with and without
   images, then decide (recommended) · switch the start page to the existing small size now and measure
   afterwards · move all photos to the service now.
2. **Is "our own image code goes" a goal for this project?** What this is about: the sentence is in no source; it
   is a direction to decide, not a finding. Options: no, keep the upload and decide about resizing per page after
   the measurement (recommended) · yes, replace all of it.
3. **Where is the metadata removed?** What this is about: by its documentation the service keeps the place a photo
   was taken unless every image address says otherwise, and these photos are taken in people's homes. Options:
   remove it at upload, before the original is stored, whichever way images are served (recommended) · rely on
   the parameter in every image address · leave it open until a service is chosen.

The decision log, the roadmap and the backlog are updated by pull request only after the user has answered.
