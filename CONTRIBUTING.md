# Contributing to `sharablework` (Website & Documentation)

Thank you for helping improve Sharable's documentation and website!

## Licensing

This repository uses a directory-scoped license (see [`LICENSE.md`](LICENSE.md)):

- `docs/**` is licensed under **CC BY-SA 4.0**.
- `release-kit/**` is licensed under the **MIT License**.
- Marketing pages, styles, scripts, brand assets, and business briefs are **All Rights Reserved**.

## Contributor License Agreement (CLA)

Before we can merge a pull request, you must agree to the Sharable Contributor License Agreement ([`CLA.md`](CLA.md)). By submitting a pull request, you confirm that you have read and agree to the CLA (or will sign it via the automated CLA check on your PR).

## Local build & verification

After editing any partial, page metadata, or adding a page, run the build and check script:

```sh
python3 release-kit/build.py
python3 release-kit/build.py --check
```

(Or `npm run stamp && npm run check`.)
