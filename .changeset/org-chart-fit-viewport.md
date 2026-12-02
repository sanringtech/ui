---
'@sanring/cli': patch
---

org-chart block: Fit no longer zooms to the minimum and pushes cards off-screen when the viewport has no size yet (hidden tab, collapsed panel). The initial fit now waits until the viewport can be measured, and a Fit you click is no longer overwritten by the delayed initial fit.
