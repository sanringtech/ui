---
'@sanring/cli': patch
---

image-cropper: the crop stage is now horizontally centered inside the host. The box-mode stage was `inline-block`, so it stuck to the left edge and ignored `mx-auto`; it is now a shrink-wrapped `block w-fit mx-auto` (same size as before), and the pan-zoom stage gets `mx-auto` too. Callers no longer need `class="flex w-full justify-center"` on `<sanring-image-cropper>`; existing wrappers like that keep working.
