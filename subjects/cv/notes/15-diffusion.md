# 15 · L18 · Making images from noise

> Sources: L18 worksheet ("Worksheet 17: Making Images From Noise", diffusion models), the L18 worksheet MCQs (10), Contest 2 Q8, Q13, Q24, Q25.
> Exam weight evidence: Contest 2 asked **4 of 25** questions here: the forward process is fixed and learns nothing (1 mark), the training objective is noise prediction with MSE (2 marks), a classifier-free guidance numerical (1.3, 3 marks), and evaluating synthetic-trained models on real data (3 marks). The worksheet adds three numericals the exam can reuse: x_t by the closed form, sampling cost (DDPM vs DDIM), and latent size.

## Big picture

Every model so far was **discriminative**: image in, meaning out (label, box, mask). A **diffusion model** is **generative**: it learns what real images look like well enough to make brand-new ones. Making an image in one leap is impossibly hard, so diffusion learns to **remove a little noise** and repeats: start from pure noise and denoise step by step into a clean image [L18 P1]. It reassembles the course: the denoiser is the **U-Net** (L10), text steering uses **attention** (L13) and **CLIP** (L15), editing uses **SAM** masks (L17), and the payoff is **augmentation** (L11).

> **Analogy:** A sculptor does not create a statue in one blow. They chip away a little stone at a time. Diffusion "chips away" a little noise at a time until an image is left.

> **Yaad rakho:** Forward = noise daalo (fixed, kuch seekhna nahi). Reverse = noise hatao (U-Net seekhta hai). Generated image = fiction, evidence nahi.

Spell-outs: DDPM = Denoising Diffusion Probabilistic Models; DDIM = Denoising Diffusion Implicit Models; CFG = classifier-free guidance; MSE = mean squared error; GAN = generative adversarial network; U-Net = the U-shaped encoder–decoder with skip connections (L10); CLIP = Contrastive Language–Image Pre-training; SAM = Segment Anything Model; FID = Fréchet Inception Distance; img2img = image-to-image; ControlNet = a control network that conditions on a structure map; ms = milliseconds.

## Concepts

### Forward process: adding noise

[L18 P2; Contest 2 Q8]
- Take a real image x_0 and add a small amount of **Gaussian noise**, again and again over timesteps t = 1 … T, until at t = T it is pure noise.
- The forward process is **fixed, not learned**: a controlled way to destroy an image. Its job is to **make free training pairs** (noisy image + the exact noise that was added).
- **Closed form** (jump to any t in one shot, no need to add noise t times):

    x_t = √(ᾱ_t) · x_0 + √(1 − ᾱ_t) · noise

  - x_0 = clean image; ᾱ_t ("alpha-bar") = how much signal survives, near 1 early and near 0 late; noise = standard Gaussian.
  - As t → T, √ᾱ_t → 0 and x_t becomes pure noise; as t → 0, it is the clean image.
- Why the closed form matters: training samples a **random** t for each image, so the noisy input is built instantly instead of with up to ~1,000 sequential steps.

### Reverse process and noise prediction

[L18 P2–P3; Contest 2 Q13]
- **Reverse process (learned):** a network takes x_t and t, **predicts the noise**, subtracts a step's worth, and gets a slightly cleaner x_{t−1}. Run from t = T down to 0.
- **Training objective:** pick a random real image, a random t and random noise; build x_t; ask the network to predict the noise that was added; **loss = MSE between predicted and true noise**. That is all.
- **Why it is stable:** it is plain regression to a fixed, known target. There is **no adversarial game** (unlike GANs, where a generator and a discriminator fight and training is fragile).
- **The network is a U-Net** (L10 callback): the segmentation encoder–decoder, now outputting a **noise image** instead of a mask, with t fed in so it knows how much noise to expect.
- **Generative vs discriminative:** a classifier only needs a decision boundary; a generator must capture the full structure of natural images.

### DDPM vs DDIM sampling

[L18 P3]
- **Sampling:** start from pure noise x_T; repeat "predict noise → subtract a step" down to 0. Each step is **one full U-Net pass**, so **step count = cost**.
- **DDPM** (the original) uses about **1,000** steps. **DDIM** and other faster samplers reach similar quality in **20–50** steps. This is the main speed lever.
- Worked: one step 25 ms → DDPM 1,000 × 25 = **25 s**; DDIM 50 × 25 = **1.25 s** → **20× faster**.
- Even faster: few-step distillation and consistency models (L19).

### Latent diffusion

[L18 P3]
- Running the U-Net on full-resolution pixels is expensive. **Latent diffusion** (Stable Diffusion) first uses an **autoencoder** to compress the image into a small **latent** (512 × 512 → 64 × 64), runs **the whole diffusion loop in latent space**, then decodes once back to pixels.
- 512 × 512 = 262,144 values vs 64 × 64 = 4,096 → **64× fewer** spatial elements per step.
- Same instinct as the visual-token budget (L16) and SAM's encode-once (L17): do the expensive work in a compressed space.

### Classifier-free guidance

[L18 P4; Contest 2 Q24]
- **Text conditioning:** a **CLIP-style text encoder** turns the prompt into embeddings, fed into the U-Net through **cross-attention**: the U-Net's **image features are the queries**, the **text embeddings are the keys and values**. At every step the image "attends to" the prompt.
- **CFG:** run the denoiser **twice** per step, with the prompt (conditional) and without it (unconditional), then push in the direction the prompt adds:

    noise_guided = noise_uncond + w × (noise_cond − noise_uncond)

  - **w = 1** → plain conditional. Larger w → sharper, more prompt-adherent, **less diverse**, risk of **over-saturation**. Small w → loose and diverse.
  - Cost: about **2×** compute per step (two U-Net passes); worth it for a tunable prompt-strength knob.
- Worked: uncond 0.2, cond 0.5, w = 3 → 0.2 + 3 × 0.3 = **1.1**, pushed well past 0.5.

### Editing (inpainting, img2img, ControlNet) and synthetic-data risks

**Spatial control** [L18 P4]:
- **Inpainting:** keep the image **outside a mask fixed** and generate only **inside** it. A **SAM mask** marks exactly the region (remove a parked car, add a defect).
- **img2img:** start from a real image with **some** noise added (not pure noise), so structure is kept and style/detail changes.
- **ControlNet:** condition on a structural map (edges, depth, pose, segmentation map) so the output follows a layout precisely.

**Uses** [L18 P5]: data augmentation and synthetic data for rare classes (or private data), editing and inpainting, super-resolution and restoration, simulation of scenes.

**Failure modes:**
- **Hallucination:** invents plausible detail that is not real. Fine for art, **dangerous as evidence**. A generated nodule, defect or measurement is fiction.
- **The synthetic-data trap:** synthetic images can teach the model **diffusion artifacts** or an unreal distribution; a model can look better on synthetic-inflated validation and fail in deployment (L11 distribution shift, L5 leakage).
- **Slow** (many U-Net passes); inherits **bias**; **memorisation and copyright** concerns.
- **Evaluation is hard:** **FID** compares feature distributions of real vs generated images, but no single number captures fidelity, diversity and prompt-adherence.

**Trust boundary:** make and edit images, **never measure the world**. Use diffusion to augment, edit, restore or simulate; **always validate downstream on real held-out data** [Contest 2 Q25]; if synthetic data does not move the real-data metric, drop it.

## Worked examples

### 1. One forward step by the closed form [L18 P2, P1, S3; MCQ 3]

Formula: x_t = √ᾱ_t · x_0 + √(1 − ᾱ_t) · noise.
- x_0 = 0.8, ᾱ_t = 0.36, noise = 0.5: √0.36 = 0.6; √0.64 = 0.8; x_t = 0.6 × 0.8 + 0.8 × 0.5 = 0.48 + 0.40 = **0.88**. The noise weight (0.8) beats the signal weight (0.6): mostly noise.
- P1: x_0 = 0.5, ᾱ_t = 0.64, noise = 1.0: 0.8 × 0.5 + 0.6 × 1.0 = **1.0**.
- S3: x_0 = 0.6, ᾱ_t = 0.25, noise = 0.4: 0.5 × 0.6 + √0.75 (0.866) × 0.4 = 0.30 + 0.346 = **0.646**.
- MCQ: x_0 = 0.5, ᾱ_t = 0.36, noise = 1.0: 0.6 × 0.5 + 0.8 × 1.0 = **1.1**.
- Slips: forgetting the square roots (using 0.36 directly); stopping after the signal term; adding the two roots.

### 2. Sampling cost and latent size [L18 P3, P2; MCQ 4, 8]

- 25 ms/step: DDPM 1,000 steps = 25,000 ms = **25 s**; DDIM 50 = 1,250 ms = **1.25 s**; 1,000 / 50 = **20×**.
- P2, 20 ms/step: **20 s** vs **1 s**, **20×**. MCQ, 30 ms/step: **30 s** vs **1.5 s**, 20×.
- Latent: 512² / 64² = 262,144 / 4,096 = **64×**. 256 → 32: (256/32)² = 8² = **64×**. 384 → 48: 147,456 / 2,304 = **64×**.
- Slips: reporting the per-side factor (8) instead of the area factor (64); dividing step counts but forgetting ms → s.

### 3. Classifier-free guidance [L18 P4, P3; Contest 2 Q24; MCQ 5]

Formula: guided = uncond + w × (cond − uncond).
- 0.2, 0.5, w = 3 → 0.2 + 0.9 = **1.1**.
- P3: 0.1, 0.4, w = 4 → 0.1 + 1.2 = **1.3**.
- Contest 2 Q24: 0.3, 0.5, w = 5 → 0.3 + 5 × 0.2 = **1.3**.
- MCQ: 0.3, 0.5, w = 8 → 0.3 + 1.6 = **1.9**: sharper, prompt-locked, less diverse, risk of saturation.
- Slips: multiplying w by cond instead of by the difference; adding the difference to cond instead of uncond; "larger w = more diverse".

## How it is asked

**Pattern 1: "What is the forward process?" (1 mark)** [Contest 2 Q8] → **a fixed schedule that adds Gaussian noise; nothing is learned.** Traps: "the forward process is a learned encoder", "a discriminator labels noise levels".

**Pattern 2: "What is the training objective?" (2 marks)** [Contest 2 Q13] → **predict the added noise; MSE against the true noise.** Traps: adversarial loss (that is GANs), "reconstruct the clean image with a classifier", "maximise CLIP similarity".

**Pattern 3: CFG numerical (3 marks)** [Contest 2 Q24] → 0.3 + 5 × (0.5 − 0.3) = **1.3**. Worksheet versions: 1.1, 1.3, 1.9. Also "what does w = 1 mean" and "what happens to diversity as w grows".

**Pattern 4: synthetic data (3 marks)** [Contest 2 Q25]: 40 real cracks + 5,000 synthetic → **evaluate only on held-out REAL images.** Traps: "validation on the synthetic split proves it", "more synthetic data always helps", "certify parts with synthetic images".

Also asked (worksheet MCQs): generative vs discriminative, why the forward/reverse split needs no labels, x_t numerical, DDPM vs DDIM time, latent factor, cross-attention roles (image = queries, text = keys/values), which editing mode removes a car (inpainting + SAM mask), a diffusion-sharpened X-ray used as evidence (never).

Written: S1 (generation vs recognition, the core idea), S2 (forward equation and each term), S4 (objective and U-Net), S5 (latent diffusion), S6 (CFG), S7 (uses and failure modes), S8 (use / never use).

## Exam recipe

**x_t**
1. √ᾱ_t and √(1 − ᾱ_t).
2. Signal term = √ᾱ_t × x_0; noise term = √(1 − ᾱ_t) × noise.
3. Add. Comment: which weight is bigger (signal- or noise-dominated).

**Sampling cost**
1. Time = steps × ms per step; convert to seconds.
2. Speed-up = step ratio.
3. Latent factor = (pixel side ÷ latent side)².

**CFG**
1. Difference = cond − uncond.
2. Multiply by w.
3. Add to uncond. Say: past cond → stronger prompt adherence, less diversity.

**Synthetic-data question**
1. How it helps: augment the rare class (conditioned generation or inpainting on real defect-free parts), mix a modest amount with real data.
2. Danger: artifacts / unreal distribution.
3. Rule: validate and test on **real held-out** data only; compare with and without synthetic.
4. Never use generated images as evidence or to certify a specific real case.

## Traps

- "The forward process is learned." **Fix:** fixed schedule; only the reverse denoiser learns.
- "Diffusion trains adversarially." **Fix:** MSE noise regression; no GAN game, so stable.
- "The network predicts the clean image / a label." **Fix:** it predicts the added noise.
- Forgetting square roots in x_t.
- Latent factor 8 instead of 64. **Fix:** square the per-side ratio.
- "Fewer steps = same time." **Fix:** each step is one U-Net pass; time ∝ steps.
- CFG: w × cond, or more diversity at large w. **Fix:** uncond + w(cond − uncond); larger w = less diverse.
- Cross-attention roles swapped. **Fix:** image features query; text gives keys and values.
- img2img or ControlNet to remove one object exactly. **Fix:** inpainting with a mask.
- Validating on synthetic data; using generated images as evidence.

## Practice

1. x_0 = 0.4, ᾱ_t = 0.81, noise = −0.5. Compute x_t and say whether it is signal- or noise-dominated.

<details><summary>Answer</summary>

√0.81 = 0.9; √0.19 ≈ 0.436. x_t = 0.9 × 0.4 + 0.436 × (−0.5) = 0.36 − 0.218 = **0.142**. Signal weight 0.9 > noise weight 0.436: an **early, signal-dominated** step.

</details>

2. One U-Net step takes 40 ms. Time for 1,000 DDPM steps and for 25 DDIM steps? Speed-up?

<details><summary>Answer</summary>

DDPM: 40,000 ms = **40 s**. DDIM: 1,000 ms = **1 s**. 1,000 / 25 = **40× faster**.

</details>

3. noise_uncond = 0.25, noise_cond = 0.45, w = 6. Guided value? What changes if w = 1?

<details><summary>Answer</summary>

0.25 + 6 × 0.20 = 0.25 + 1.2 = **1.45**. With w = 1: 0.25 + 0.20 = 0.45 = plain conditional (no extra push).

</details>

4. (Written) A hospital wants to train a rare-nodule classifier using diffusion-generated scans. What is allowed and what is not?

<details><summary>Answer</summary>

Allowed: synthesise extra training examples of the rare presentation (conditioned on text or a segmentation map) and mix a modest amount with real data; the final model is validated and used on **real** held-out scans, and synthetic data stays only if it improves the real-data metric (recall on the rare class). Not allowed: generated scans as diagnostic evidence, shown as a real patient's image, or used as the validation/test set; diffusion hallucinates plausible detail, so generated images are fiction.

</details>

5. Why is latent diffusion cheaper? Give the factor for a 512 image compressed to a 64 latent.

<details><summary>Answer</summary>

The autoencoder compresses once, the whole multi-step loop runs on the small latent, and the decoder runs once at the end. 512² = 262,144 vs 64² = 4,096: **64× fewer** elements per U-Net step.

</details>

## One-day revision

- **Generative vs discriminative:** model what images look like (sample new ones) vs map image → label. Diffusion: many small denoising steps instead of one impossible leap.
- **Forward:** fixed Gaussian noising over T steps, no learning; makes free training pairs. x_t = √ᾱ_t x_0 + √(1−ᾱ_t) noise; ᾱ near 1 early, near 0 late. 0.8, 0.36, 0.5 → 0.88.
- **Reverse:** learned U-Net predicts the noise given x_t and t; subtract; repeat T → 0.
- **Objective:** MSE between predicted and true noise; stable because no adversarial game.
- **Sampling:** each step = one U-Net pass; DDPM ~1,000 steps, DDIM 20–50; 25 ms → 25 s vs 1.25 s (20×).
- **Latent diffusion:** autoencoder → small latent → diffuse → decode; 512 → 64 latent = 64× fewer elements.
- **Text conditioning:** CLIP text encoder + cross-attention (image = queries; text = keys, values).
- **CFG:** uncond + w(cond − uncond); w = 1 plain; bigger w = sharper, prompt-locked, less diverse, saturation; ~2× compute. 0.2, 0.5, 3 → 1.1; C2: 1.3.
- **Editing:** inpainting (mask, SAM), img2img (partial noise on a real image), ControlNet (edges/depth/pose/segmentation map).
- **Uses:** augmentation, editing, super-resolution/restoration, simulation. **Failures:** hallucination, synthetic-data trap, slow, bias, memorisation/copyright, hard evaluation (FID imperfect).
- **Rule:** never evidence; always validate on real held-out data.

## Two-hour revision

- Contest 2: Q8 forward = fixed noising, nothing learned; Q13 predict the noise, MSE; Q24 0.3 + 5 × 0.2 = 1.3; Q25 evaluate only on real held-out images.
- x_t: take square roots first. Latent factor: square the side ratio. CFG: push from uncond.
- DDPM 1,000 vs DDIM 50 steps → 20× faster.

## Thirty-minute revision

- Forward process: fixed, adds Gaussian noise, learns nothing.
- Training: predict the added noise, MSE loss, U-Net denoiser.
- x_t = √ᾱ·x_0 + √(1−ᾱ)·noise.
- DDIM ~50 steps vs DDPM ~1,000; latent diffusion 64× cheaper per step at 512 → 64.
- CFG = uncond + w(cond − uncond); w up → adherence up, diversity down.
- Inpainting + SAM mask to edit one region.
- Synthetic data: test on REAL data only; generated images are never evidence.
