window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-14-01', block: '14', topic: 'SAM architecture: encode once, decode per prompt',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which part of SAM (Segment Anything Model) runs once per image, with its output cached for every later prompt?',
    options: [
      'The mask decoder',
      'The prompt encoder',
      'The image encoder',
      'All three parts run again on every click'
    ],
    answer: 2,
    why: 'The image encoder is a large ViT and the expensive step, so it runs once per image and its embedding is cached. The light prompt encoder and the two-layer mask decoder re-run for every prompt, which is why later clicks cost only milliseconds.',
    wrong: {
      0: 'The mask decoder needs the prompt as input, so it must run per prompt; it is the light part.',
      1: 'The prompt encoder turns each new click or box into tokens, so it runs per prompt.',
      3: 'Re-encoding on every click is the naive design SAM avoids (20 clicks would cost 9,100 ms instead of 550 ms in the worksheet example).'
    },
    source: 'Contest 2 Q2'
  },
  {
    id: 'cv-14-02', block: '14', topic: 'SAM: promptable class-agnostic segmentation',
    skill: 'recognize', type: 'mcq',
    prompt: 'You click on an object in an image and SAM responds. What does SAM return?',
    options: [
      'A mask together with the object\'s class name',
      'A bounding box and a class probability',
      'A class-agnostic mask (with a confidence score) and no class name',
      'A caption describing the object'
    ],
    answer: 2,
    why: 'SAM knows where object boundaries are, not what the object is. It returns masks with predicted IoU confidence scores but no label. To name masks, pair it with CLIP.',
    wrong: {
      0: 'SAM never names anything; naming needs a second model such as CLIP.',
      1: 'SAM outputs pixel masks, not boxes with class probabilities; that is a detector.',
      3: 'Captions come from an MLLM, not from SAM.'
    },
    source: 'Contest 2 Q6'
  },
  {
    id: 'cv-14-03', block: '14', topic: 'Multimodal LLM: vision encoder, projector, LLM',
    skill: 'recognize', type: 'mcq',
    prompt: 'In a multimodal LLM, which component maps the vision encoder\'s patch embeddings into the LLM\'s token-embedding space?',
    options: [
      'The vision encoder\'s last attention layer',
      'The projector (a linear layer or small MLP)',
      'The LLM\'s text tokenizer',
      'The LLM\'s output softmax'
    ],
    answer: 1,
    why: 'Patch embeddings live in the vision encoder\'s space and usually have the wrong dimension. The projector (connector) translates each one into a visual token with the LLM\'s embedding size, so the LLM reads it like a word token.',
    wrong: {
      0: 'The encoder\'s layers stay in the vision space; they do not know the LLM\'s embedding dimension.',
      2: 'The tokenizer splits text into tokens; it never sees image features.',
      3: 'The softmax picks the next output word; it is at the other end of the LLM.'
    },
    source: 'Contest 2 Q7'
  },
  {
    id: 'cv-14-04', block: '14', topic: 'Two-stage training: alignment then instruction tuning',
    skill: 'recognize', type: 'mcq',
    prompt: 'What happens in Stage 1 (feature alignment) of training a multimodal LLM?',
    options: [
      'The whole model, encoder, projector and LLM, is trained end to end on instruction data',
      'Only the projector is trained, on image–caption pairs, with the vision encoder and the LLM frozen',
      'Only the vision encoder is trained, to detect edges and corners',
      'The LLM is trained on (image, question, answer) triples with the projector frozen'
    ],
    answer: 1,
    why: 'Stage 1 is cheap and safe: only the small projector learns to turn patch embeddings into tokens the frozen LLM already understands. Stage 2 (visual instruction tuning) then trains the projector plus the LLM on instruction triples.',
    wrong: {
      0: 'Training everything at once from the start risks wrecking both pretrained models and sends garbage tokens into the LLM.',
      2: 'The vision encoder is already pretrained (often CLIP) and stays frozen.',
      3: 'That is Stage 2, and the projector is trained there too, not frozen.'
    },
    source: 'Contest 2 Q15'
  },
  {
    id: 'cv-14-05', block: '14', topic: 'Composing SAM with CLIP or a detector',
    skill: 'recognize', type: 'mcq',
    prompt: 'You need named masks for an open vocabulary ("coral", "barnacle", …) and you have no mask labels and no time to train. Which combination fits?',
    options: [
      'A U-Net trained on the vocabulary',
      'SAM + CLIP: SAM proposes masks, CLIP names each masked region from the text labels',
      'SAM alone, because its masks come with names',
      'CLIP alone, because it can draw masks from text'
    ],
    answer: 1,
    why: 'SAM supplies the precise "where" with no training; CLIP supplies the "what" by matching each masked region to the text labels. Together: open-vocabulary segmentation with no segmentation training.',
    wrong: {
      0: 'Training a U-Net needs labelled masks, which do not exist.',
      2: 'SAM is class-agnostic: it never returns names.',
      3: 'CLIP scores whole images against text; it cannot localise or draw masks.'
    },
    source: 'Contest 2 Q16'
  },
  {
    id: 'cv-14-06', block: '14', topic: 'Visual token budget and tiling',
    skill: 'produce', type: 'input',
    prompt: 'A 448 × 448 image is tiled into a 2 × 2 grid of 224 × 224 crops, plus one 224 × 224 global thumbnail. The vision encoder uses 14 × 14 patches. How many visual tokens in total?',
    accept: ['1280', '1,280'],
    why: 'Each 224 crop: 224 / 14 = 16 per side, 16 × 16 = 256 tokens. Four crops + one thumbnail = 5 × 256 = 1,280 tokens.',
    source: 'Contest 2 Q17'
  },
  {
    id: 'cv-14-07', block: '14', topic: 'Hallucination and evaluation',
    skill: 'explain', type: 'mcq',
    prompt: 'An MLLM reads a low-resolution photo of a receipt and confidently reports a total that is not actually legible. What is the best diagnosis and fix?',
    options: [
      'The vision encoder crashed; restart the service',
      'The language prior hallucinated a plausible total; tile at higher resolution and check the number with OCR',
      'The CLIP similarity was too low; lower the temperature',
      'The projector used the wrong patch size; retrain stage 1'
    ],
    answer: 1,
    why: 'Too few visual tokens on small text plus the LLM\'s strong language prior produce a fluent, plausible but invented value. Raise resolution or tile so the text is legible, and verify exact numbers with a dedicated OCR or parser instead of trusting free text.',
    wrong: {
      0: 'A crash would give an error or nothing, not a confident specific number.',
      2: 'An MLLM generates text; it does not rely on a CLIP similarity threshold at inference.',
      3: 'Nothing points to a projector fault; the symptom is the classic hallucination pattern on illegible small text.'
    },
    source: 'Contest 2 Q18'
  },
  {
    id: 'cv-14-08', block: '14', topic: 'SAM architecture: encode once, decode per prompt',
    skill: 'explain', type: 'mcq',
    prompt: 'For an ambiguous prompt SAM predicts several masks, but during training it backpropagates the loss only through the best-matching one. Why?',
    options: [
      'To save memory, since only one mask fits on the GPU',
      'So it can cover every valid reading (part, object, group) without being penalised for the masks that match other valid readings',
      'Because the other masks are always wrong',
      'Because the IoU head cannot score more than one mask'
    ],
    answer: 1,
    why: 'A click on a shirt may mean the shirt, the person or the group, and each is a correct mask for some intent. Penalising all outputs against one ground truth would force them to the same answer. Training only the best match lets each output specialise in one valid interpretation.',
    wrong: {
      0: 'Memory is not the reason; the reason is ambiguity.',
      2: 'The other masks are often valid for a different intent; that is the point of the multi-mask output.',
      3: 'The IoU head scores every mask; that is how the best one is picked at inference.'
    },
    source: 'Contest 2 Q21'
  },
  {
    id: 'cv-14-09', block: '14', topic: 'Multimodal LLM: vision encoder, projector, LLM',
    skill: 'explain', type: 'mcq',
    prompt: 'A user asks a CLIP-style model, "How many people are waiting at the red light in this photo?" Why can CLIP not answer?',
    options: [
      'CLIP needs a projector before any inference',
      'CLIP was trained on grayscale images only',
      'CLIP produces a similarity score against a fixed set of prompts, not a sentence, and treats the image holistically',
      'CLIP can only count objects inside labelled boxes'
    ],
    answer: 2,
    why: 'CLIP scores how well an image matches each prompt you supply; it cannot compose a new answer or reason about parts and counts. An MLLM fixes this by feeding the image as visual tokens to an LLM that reasons and writes.',
    wrong: {
      0: 'The projector belongs to MLLMs; CLIP has no such part.',
      1: 'CLIP is trained on colour web images.',
      3: 'CLIP has no box mechanism at all.'
    },
    source: 'L16 worksheet MCQ 1'
  },
  {
    id: 'cv-14-10', block: '14', topic: 'Visual token budget and tiling',
    skill: 'produce', type: 'input',
    prompt: 'An image of 336 × 336 pixels goes through a ViT with 14 × 14 patches. How many visual tokens does it produce?',
    accept: ['576'],
    why: '336 / 14 = 24 patches per side; 24 × 24 = 576 visual tokens, all used before any text. They fill the context window, and attention cost grows with the square of the sequence length.',
    source: 'L16 worksheet Part 4 / S5'
  },
  {
    id: 'cv-14-11', block: '14', topic: 'Visual token budget and tiling',
    skill: 'produce', type: 'input',
    prompt: 'An 896 × 896 image is tiled into a 2 × 2 grid of 448 × 448 crops plus one 448 × 448 global thumbnail, patch 14 × 14. Total visual tokens?',
    accept: ['5120', '5,120'],
    why: '448 / 14 = 32 per side → 1,024 tokens per crop. 4 crops + 1 thumbnail = 5 × 1,024 = 5,120. Forgetting the thumbnail gives 4,096.',
    source: 'L16 worksheet P1(b) / MCQ 8'
  },
  {
    id: 'cv-14-12', block: '14', topic: 'Visual token budget and tiling',
    skill: 'explain', type: 'mcq',
    prompt: 'Why does doubling an image\'s resolution more than double the attention cost in an MLLM?',
    options: [
      'Patches per side double and attention is linear, so cost exactly doubles',
      'Tokens scale with area, so they roughly quadruple, and attention cost grows with the square of the token count',
      'Higher resolution forces a bigger patch size',
      'Attention cost is fixed; only the thumbnail adds cost'
    ],
    answer: 1,
    why: 'Double the side → 2 × 2 = 4 times the patches (tokens). Self-attention compares every token with every other, so cost grows with tokens squared: the increase compounds.',
    wrong: {
      0: 'Tokens grow with area, not side, and attention is quadratic, not linear.',
      2: 'Patch size stays fixed (14 × 14); that is why the count grows.',
      3: 'Attention cost depends on the sequence length, which grows with resolution.'
    },
    source: 'L16 worksheet MCQ 9'
  },
  {
    id: 'cv-14-13', block: '14', topic: 'Hallucination and evaluation',
    skill: 'recognize', type: 'mcq',
    prompt: 'A factory needs an audited, high-accuracy count of defective units per hour on a conveyor belt. The defect list is fixed and no explanations are needed. Which tool fits best?',
    options: [
      'An MLLM, for its detailed free-text descriptions',
      'A fine-tuned specialist detector, because precise counting and localisation are its strength',
      'CLIP zero-shot, because it needs no labels',
      'A resampler, because fewer tokens improve counting'
    ],
    answer: 1,
    why: 'Audited counting needs localisation and precision with a fixed label set, which a fine-tuned task model does well and cheaply. MLLMs count poorly and can hallucinate; CLIP cannot count or localise.',
    wrong: {
      0: 'MLLMs are weak at precise counting and cannot certify accuracy.',
      2: 'CLIP scores whole images; it cannot count objects.',
      3: 'Token reduction is about cost, and it can drop detail; it does not improve counting.'
    },
    source: 'L16 worksheet MCQ 7'
  },
  {
    id: 'cv-14-14', block: '14', topic: 'SAM architecture: encode once, decode per prompt',
    skill: 'produce', type: 'input',
    prompt: 'SAM\'s image encoder takes 400 ms (once per image) and its mask decoder 10 ms (per prompt). What is the total cost, in ms, of 15 clicks on the same image?',
    accept: ['550'],
    why: '400 + 15 × 10 = 400 + 150 = 550 ms. Re-encoding on every click would cost 15 × 410 = 6,150 ms.',
    source: 'L17 worksheet MCQ 4'
  },
  {
    id: 'cv-14-15', block: '14', topic: 'SAM architecture: encode once, decode per prompt',
    skill: 'produce', type: 'input',
    prompt: 'SAM encoder 300 ms, decoder 8 ms. What would 10 clicks cost, in ms, if the image were naively re-encoded on every click?',
    accept: ['3080', '3,080'],
    why: 'Naive: 10 × (300 + 8) = 3,080 ms. The cached design costs 300 + 10 × 8 = 380 ms, which is why clicks after the first feel instant.',
    source: 'L17 worksheet P1(c)'
  },
  {
    id: 'cv-14-16', block: '14', topic: 'SAM: promptable class-agnostic segmentation',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which SAM prompt type gives the strongest, least ambiguous localisation on its own?',
    options: [
      'A single foreground point',
      'A single background point',
      'A rough box around the target',
      'No prompt at all'
    ],
    answer: 2,
    why: 'A box constrains the region tightly, so SAM rarely faces the part/object/group ambiguity that a single click causes.',
    wrong: {
      0: 'One click is the worksheet\'s own example of ambiguity: shirt, person or group.',
      1: 'A background point only says what to exclude; it has the same point-level ambiguity.',
      3: 'Without a prompt SAM has no target (the automatic mode uses a grid of point prompts).'
    },
    source: 'L17 worksheet MCQ 9'
  },
  {
    id: 'cv-14-17', block: '14', topic: 'Composing SAM with CLIP or a detector',
    skill: 'recognize', type: 'mcq',
    prompt: 'A team has an accurate car detector, but its boxes are too coarse to measure each car\'s exact area. They have no labelled masks. What is the most direct fix?',
    options: [
      'Retrain as Mask R-CNN from scratch',
      'Feed each detector box to SAM as a box prompt to get a precise mask',
      'Replace the detector with CLIP',
      'Lower the detector\'s confidence threshold'
    ],
    answer: 1,
    why: 'Detector + SAM: the detector decides what and where, each box becomes a prompt, and SAM supplies the exact boundary, with no new labels.',
    wrong: {
      0: 'Mask R-CNN needs labelled masks, which they do not have.',
      2: 'CLIP has no box or mask output.',
      3: 'A threshold changes which boxes survive, not their pixel accuracy.'
    },
    source: 'L17 worksheet MCQ 5'
  },
  {
    id: 'cv-14-18', block: '14', topic: 'SAM: promptable class-agnostic segmentation',
    skill: 'explain', type: 'mcq',
    prompt: 'SAM segments unseen objects zero-shot. Which part of how it was built explains this?',
    options: [
      'It was trained on ImageNet class labels',
      'A model-in-the-loop data engine (assisted-manual → semi-automatic → fully automatic) built SA-1B, over a billion masks, so it learned general object boundaries',
      'Its mask decoder has a billion parameters',
      'It uses CLIP internally to name each object'
    ],
    answer: 1,
    why: 'Model and data co-evolved: a better model labelled more and harder data, and more diverse data made a better model. The final point-grid stage gave such variety that SAM learned "object-boundary-ness" in general rather than a class list.',
    wrong: {
      0: 'SAM has no class labels at all; it is class-agnostic.',
      2: 'The decoder is deliberately tiny (two layers); the heavy part is the image encoder.',
      3: 'Original SAM uses no text and names nothing; naming is done by pairing with CLIP.'
    },
    source: 'L17 worksheet S5'
  }
);
