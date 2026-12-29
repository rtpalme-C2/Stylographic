# Stylo pen image standard

Confirmed with Beau on December 29, 2026, by reviewing metadata for all 56 assets in Cloudinary's Stylo folder and visually inspecting representative pen images. This is the canonical standard for future Stylo pen image corrections.

## Required output

| Property | Standard |
| --- | --- |
| Canvas | 900 × 900 pixels; square (1:1) |
| Format | JPEG (.jpg) |
| Background | Clean white |
| Orientation | Diagonal from lower left to upper right, nib pointing upper right |
| Framing | Entire pen visible and centered, filling most of the canvas with clear edge margins; no clipping |
| Cap | Preserve the supplied configuration: posted or alongside; use the closest approved reference |
| Appearance | Sharp, natural product detail and accurate color; subtle soft contact shadow matching references |
| Added graphics | No captions, borders, watermarks, or collages |

Preserve the actual pen's proportions, finish, nib, engravings, trim, clip, hardware, and branding. Do not invent missing details or change the product variant. If the source cannot support a faithful correction, explain what is missing before proceeding.

The references do not establish a fixed margin percentage, exact diagonal angle, JPEG quality setting, or color profile. Match their appearance; do not describe guessed values as established requirements. Existing standardized JPEGs are approximately 55–164 KB; that is an observed range, not a hard limit.

## Approved visual references

- [Sailor 1911S Trinity — posted cap, dark finish](https://res.cloudinary.com/drbkhakzv/image/upload/v1791240217/01_-_Sailor_1911S_Trinity_kothsf.jpg)
- [Platinum 3776 dark green/rhodium — posted cap](https://res.cloudinary.com/drbkhakzv/image/upload/v1796606611/Platinum_3776_Dark_Green_Rhodium_Trim_-_Stylo_ijqeed.jpg)
- [Diplomat Viper silver — cap alongside](https://res.cloudinary.com/drbkhakzv/image/upload/v1791240213/46_-_Diplomat_Viper_Silver_Guilloche_Fountain_Pen_ebklog.jpg)

The newest black/gold Platinum is 900 × 900 JPEG and matches the orientation, but has a flatter background without the older examples' soft shadow. Use the references above for the target finish.

## Library and workflow

Cloudinary is the single managed image library for Stylo; use its Stylo asset folder. GitHub stores app code, collection data, and this standard, not a duplicate image collection. ChatGPT Library uploads and local originals may serve as inputs or backups; a second synchronized library is unnecessary.

1. Read this standard and inspect the closest approved reference.
2. Correct the supplied original while preserving product identity.
3. Verify 900 × 900 JPEG output, full product visibility, direction, background, margins, detail, color, and shadow.
4. Present the corrected image for Beau's review before uploading, unless he has explicitly authorized upload for that task.
5. Upload the approved result to Cloudinary's Stylo folder with a descriptive maker/model/finish name.
6. Read the current inventory and update only the intended record's images array with the returned secure HTTPS URL. Preserve unrelated fields and records; use the current GitHub file SHA.
7. Confirm the URL loads and the intended record references it. Report what changed.

Do not delete or overwrite existing Cloudinary assets as part of routine correction. Retire old assets only when requested and after checking references. Do not change app seed data as a substitute for updating the live inventory.

## Scope and evidence

The folder contained 51 JPEGs at 900 × 900, four older PNGs at 1254 × 1254, and one accessory WebP at 1500 × 1500. Older uploads are exceptions, not alternative output standards. This document covers pen images; accessory and ink imagery require their own applicable references.

The 2400 × 1350 / 16:9 specification previously mentioned in chat does not apply to Stylo pen images.
