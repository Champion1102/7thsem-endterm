window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-15-01', block: '15', topic: 'Forward process: adding noise',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which statement describes the forward process of a diffusion model?',
    options: [
      'A learned encoder that compresses the image into a latent',
      'A fixed schedule that adds Gaussian noise step by step; nothing is learned',
      'A discriminator that labels how noisy each image is',
      'A U-Net that removes noise one step at a time'
    ],
    answer: 1,
    why: 'The forward process is a controlled, fixed way to destroy an image with Gaussian noise over T steps. It needs no learning; its job is to create free training pairs (noisy image + the exact noise added). The learned part is the reverse denoiser.',
    wrong: {
      0: 'That is the autoencoder of latent diffusion, a separate component.',
      2: 'There is no discriminator in diffusion; that idea comes from GANs (generative adversarial networks).',
      3: 'Removing noise is the reverse process, and that is the part that is learned.'
    },
    source: 'Contest 2 Q8'
  },
  {
    id: 'cv-15-02', block: '15', topic: 'Reverse process and noise prediction',
    skill: 'recognize', type: 'mcq',
    prompt: 'What is the training objective of a standard (DDPM-style) diffusion model?',
    options: [
      'Fool a discriminator into thinking generated images are real',
      'Classify each noisy image into its original class',
      'Predict the noise that was added to x_t, with a mean squared error (MSE) loss against the true noise',
      'Maximise the CLIP similarity between the image and its caption'
    ],
    answer: 2,
    why: 'Pick a real image, a random timestep t and random noise; build x_t with the closed form; the U-Net predicts the noise; the loss is MSE to the true noise. Plain regression with a fixed target, so training is stable.',
    wrong: {
      0: 'That is the adversarial GAN objective, which diffusion avoids.',
      1: 'Diffusion is generative; it does not classify.',
      3: 'CLIP similarity is CLIP\'s contrastive objective; diffusion only uses a CLIP-style text encoder for conditioning.'
    },
    source: 'Contest 2 Q13'
  },
  {
    id: 'cv-15-03', block: '15', topic: 'Classifier-free guidance',
    skill: 'produce', type: 'input',
    prompt: 'Classifier-free guidance: noise_uncond = 0.3, noise_cond = 0.5, guidance weight w = 5. Compute noise_guided = noise_uncond + w × (noise_cond − noise_uncond).',
    accept: ['1.3'],
    why: 'Difference = 0.5 − 0.3 = 0.2; × 5 = 1.0; + 0.3 = 1.3. The guided value is pushed well past the plain conditional 0.5, so the output sticks tightly to the prompt.',
    source: 'Contest 2 Q24'
  },
  {
    id: 'cv-15-04', block: '15', topic: 'Editing (inpainting, img2img, ControlNet) and synthetic-data risks',
    skill: 'explain', type: 'mcq',
    prompt: 'A factory has 40 real images of a rare crack and generates 5,000 synthetic cracks with diffusion. The detector trained on both scores much higher on a synthetic-heavy validation split. What must happen before trusting it?',
    options: [
      'Deploy now; the validation jump proves the augmentation worked',
      'Evaluate only on held-out REAL crack images, with and without the synthetic data',
      'Generate 5,000 more synthetic images',
      'Use the synthetic images to certify which real parts are defective'
    ],
    answer: 1,
    why: 'Synthetic images can teach diffusion artifacts or an unreal distribution, so a synthetic-inflated validation score can hide failure in deployment. Only a real held-out set is an honest judge; if the real-data metric does not improve, drop the synthetic data.',
    wrong: {
      0: 'This is exactly the synthetic-data trap: the score may reflect artifacts, not real cracks.',
      2: 'More synthetic data increases the risk; it does not test anything.',
      3: 'Generated images are fiction, never evidence about a specific real part.'
    },
    source: 'Contest 2 Q25'
  },
  {
    id: 'cv-15-05', block: '15', topic: 'Forward process: adding noise',
    skill: 'produce', type: 'input',
    prompt: 'Using x_t = √(ᾱ_t)·x_0 + √(1 − ᾱ_t)·noise, compute x_t for x_0 = 0.8, ᾱ_t = 0.36 and noise = 0.5.',
    accept: ['0.88', '.88'],
    why: '√0.36 = 0.6 and √(1 − 0.36) = √0.64 = 0.8. x_t = 0.6 × 0.8 + 0.8 × 0.5 = 0.48 + 0.40 = 0.88. The noise weight (0.8) exceeds the signal weight (0.6), so this pixel is mostly noise.',
    source: 'L18 worksheet Part 2 worked example'
  },
  {
    id: 'cv-15-06', block: '15', topic: 'Forward process: adding noise',
    skill: 'produce', type: 'mcq',
    prompt: 'Compute x_t for x_0 = 0.5, ᾱ_t = 0.36 and noise = 1.0, using x_t = √(ᾱ_t)·x_0 + √(1 − ᾱ_t)·noise.',
    options: ['0.3', '0.8', '1.1', '1.4'],
    answer: 2,
    why: '√0.36 = 0.6 and √0.64 = 0.8. x_t = 0.6 × 0.5 + 0.8 × 1.0 = 0.3 + 0.8 = 1.1.',
    wrong: {
      0: 'Only the signal term (0.6 × 0.5); the noise term is missing.',
      1: 'That is just the noise coefficient √(1 − ᾱ_t), not the result.',
      3: 'Adds the two square roots (0.6 + 0.8) instead of using them as weights.'
    },
    source: 'L18 worksheet MCQ 3'
  },
  {
    id: 'cv-15-07', block: '15', topic: 'DDPM vs DDIM sampling',
    skill: 'produce', type: 'mcq',
    prompt: 'One U-Net denoising step takes 30 ms. DDPM samples in 1,000 steps and DDIM in 50. Total time for each, and the speed-up?',
    options: [
      'DDPM 30 s, DDIM 1.5 s, about 20× faster',
      'DDPM 30 s, DDIM 1.5 s, about 50× faster',
      'DDPM 1,000 s, DDIM 50 s, about 20× faster',
      'Both 30 s, since they use the same model'
    ],
    answer: 0,
    why: '1,000 × 30 ms = 30,000 ms = 30 s; 50 × 30 ms = 1,500 ms = 1.5 s; 1,000 / 50 = 20× faster. Each step is one full U-Net pass, so step count sets the cost.',
    wrong: {
      1: 'The times are right but 30 / 1.5 = 20, not 50.',
      2: 'Treats each step as one second; the step costs 30 ms.',
      3: 'Fewer steps means fewer U-Net passes, so it is faster.'
    },
    source: 'L18 worksheet MCQ 4'
  },
  {
    id: 'cv-15-08', block: '15', topic: 'Latent diffusion',
    skill: 'produce', type: 'input',
    prompt: 'Latent diffusion compresses a 512 × 512 image to a 64 × 64 latent before running the denoising loop. How many times fewer spatial elements does each U-Net step work on?',
    accept: ['64'],
    why: '512 × 512 = 262,144 and 64 × 64 = 4,096; 262,144 / 4,096 = 64. (The per-side factor is 8; the area factor is 8² = 64.)',
    source: 'L18 worksheet Part 3 / S5'
  },
  {
    id: 'cv-15-09', block: '15', topic: 'Classifier-free guidance',
    skill: 'explain', type: 'mcq',
    prompt: 'A designer raises the guidance weight to w = 8 with noise_uncond = 0.3 and noise_cond = 0.5. What is the guided value and the likely visual effect?',
    options: [
      '0.5; w only matters when it equals 1',
      '0.2; a large w pulls toward the unconditional prediction',
      '1.9; the image becomes more diverse',
      '1.9; sharper and more prompt-adherent, but less diverse and at risk of over-saturation'
    ],
    answer: 3,
    why: '0.3 + 8 × 0.2 = 1.9, far past the conditional 0.5. Large w pushes hard toward the prompt: tighter adherence, less diversity, possible over-saturation.',
    wrong: {
      0: 'w = 1 is just the plain conditional case; other values change the result.',
      1: 'The formula pushes away from the unconditional prediction, toward the prompt.',
      2: 'The number is right, but larger w reduces diversity.'
    },
    source: 'L18 worksheet MCQ 5'
  },
  {
    id: 'cv-15-10', block: '15', topic: 'Classifier-free guidance',
    skill: 'recognize', type: 'mcq',
    prompt: 'When a diffusion U-Net is conditioned on text through cross-attention, which features are the queries and which are the keys and values?',
    options: [
      'Text embeddings are the queries; image features are keys and values',
      'U-Net image features are the queries; text embeddings are the keys and values',
      'Both act as queries, keys and values in one self-attention block',
      'The guidance weight w is the query'
    ],
    answer: 1,
    why: 'The image is being built, so its features ask ("query") the prompt; the CLIP-style text embeddings supply keys and values. At every step the image attends to the text and is pulled toward it.',
    wrong: {
      0: 'Roles reversed: that would make the text attend to the image.',
      2: 'Cross-attention takes queries from one source and keys/values from another; that is self-attention.',
      3: 'w is a scalar used after the two noise predictions, not part of attention.'
    },
    source: 'L18 worksheet MCQ 9'
  },
  {
    id: 'cv-15-11', block: '15', topic: 'Editing (inpainting, img2img, ControlNet) and synthetic-data risks',
    skill: 'recognize', type: 'mcq',
    prompt: 'A photo editor must remove a parked car while keeping the rest of the street photo pixel-for-pixel identical. Which approach fits?',
    options: [
      'img2img from the photo with heavy noise',
      'ControlNet with a depth map',
      'Inpainting, with a SAM mask marking the car',
      'Raise the guidance weight with the prompt "no car"'
    ],
    answer: 2,
    why: 'Inpainting keeps everything outside the mask fixed and regenerates only inside it; a SAM mask marks exactly the car region.',
    wrong: {
      0: 'img2img regenerates the whole image loosely; nothing stays pixel-identical.',
      1: 'ControlNet follows a layout but does not protect pixels outside a region.',
      3: 'Guidance is global prompt strength; it cannot confine changes to one region.'
    },
    source: 'L18 worksheet MCQ 6'
  },
  {
    id: 'cv-15-12', block: '15', topic: 'Reverse process and noise prediction',
    skill: 'explain', type: 'mcq',
    prompt: 'Why can a diffusion model be trained with no labels beyond the raw images themselves?',
    options: [
      'Humans label the noise level of each image',
      'The fixed forward process, applied to any real image, gives a noisy image paired with the exact noise added, which is the denoiser\'s target',
      'A discriminator supplies the labels',
      'The forward process must first be run through every timestep in order to build a labelled set'
    ],
    answer: 1,
    why: 'Because the forward process is fixed, noising any image for free produces (x_t, noise) pairs. The denoiser regresses onto that known noise, so no annotation is needed. The closed form builds x_t for any random t in one shot.',
    wrong: {
      0: 'No human labelling is involved.',
      2: 'There is no discriminator; that is the GAN setup diffusion avoids.',
      3: 'The closed form jumps straight to any t; no sequential pass is needed.'
    },
    source: 'L18 worksheet MCQ 2'
  },
  {
    id: 'cv-15-13', block: '15', topic: 'Editing (inpainting, img2img, ControlNet) and synthetic-data risks',
    skill: 'explain', type: 'mcq',
    prompt: 'A diffusion model upscales a blurry chest X-ray and the sharpened output shows a small nodule, which a radiologist records as a confirmed finding. What is wrong?',
    options: [
      'Nothing: super-resolution is an approved use',
      'The guidance weight was too low',
      'DDIM should have been replaced with DDPM',
      'Diffusion invents plausible detail; a generated image must never be used as diagnostic evidence'
    ],
    answer: 3,
    why: 'Hallucination is diffusion\'s defining risk: a generated nodule is fiction. Restoration is fine for viewing, but any finding must be confirmed from the original or a verified source, never from generated output.',
    wrong: {
      0: 'Super-resolution is a use, but not as evidence for a diagnosis.',
      1: 'Guidance controls prompt adherence; it does not make invented detail trustworthy.',
      2: 'More sampling steps improve quality, not truthfulness; any output can still invent detail.'
    },
    source: 'L18 worksheet MCQ 10'
  },
  {
    id: 'cv-15-14', block: '15', topic: 'Latent diffusion',
    skill: 'produce', type: 'mcq',
    prompt: 'A 384 × 384 image is compressed to a 48 × 48 latent. How many times fewer spatial elements does diffusion run on?',
    options: ['8', '36', '64', '147,456'],
    answer: 2,
    why: '384 × 384 = 147,456; 48 × 48 = 2,304; 147,456 / 2,304 = 64 (per side 8, area 8² = 64).',
    wrong: {
      0: '8 is the per-side factor; elements scale with area.',
      1: '36 = 6², a wrong per-side ratio.',
      3: 'That is the pixel count itself, not a ratio.'
    },
    source: 'L18 worksheet MCQ 8'
  },
  {
    id: 'cv-15-15', block: '15', topic: 'Classifier-free guidance',
    skill: 'produce', type: 'input',
    prompt: 'noise_uncond = 0.2, noise_cond = 0.5, guidance weight w = 3. Compute the classifier-free-guided noise prediction.',
    accept: ['1.1'],
    why: '0.2 + 3 × (0.5 − 0.2) = 0.2 + 0.9 = 1.1, well past the plain conditional 0.5.',
    source: 'L18 worksheet Part 4 worked example'
  },
  {
    id: 'cv-15-16', block: '15', topic: 'Forward process: adding noise',
    skill: 'produce', type: 'input',
    prompt: 'x_0 = 0.5, ᾱ_t = 0.64, noise = 1.0. Compute x_t = √(ᾱ_t)·x_0 + √(1 − ᾱ_t)·noise.',
    accept: ['1.0', '1'],
    why: '√0.64 = 0.8 and √0.36 = 0.6. x_t = 0.8 × 0.5 + 0.6 × 1.0 = 0.4 + 0.6 = 1.0.',
    source: 'L18 worksheet P1'
  }
);
