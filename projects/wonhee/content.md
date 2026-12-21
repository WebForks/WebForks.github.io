# Faceswap LoRA — Wonhee

Files and updates: [dataset](https://huggingface.co/datasets/WebForks/Wonhee) · [LoRA adapter](https://huggingface.co/WebForks/Wonhee-faceswap-Lora).

**Faceswap LoRA — Wonhee** is a paired image-edit dataset and trained LoRA adapter for swapping a subject's face and hair to match [Illit member Wonhee](https://en.wikipedia.org/wiki/Wonhee) while preserving pose, expression, lighting, glasses, headwear, clothing, and background. It was built as an end-to-end pipeline: scrape and filter candidate images, generate synthetic controls, label each batch, package the pairs on Hugging Face, and train a masked adapter on Qwen-Image 2.1.

<figure class="figure-portrait">
<img src="wonhee-reference.webp" alt="Wonhee, member of the South Korean girl group ILLIT">
<figcaption><a href="https://en.wikipedia.org/wiki/Wonhee" target="_blank" rel="noreferrer">Wonhee</a> of ILLIT &mdash; the identity the adapter is trained to edit toward.</figcaption>
</figure>

## Building the dataset

1. **Collect and filter.** Scraped 20,000+ candidate images from public sources, then removed duplicates and filtered out low-quality images down to 11,359 source images. The filtered pool ships in `unprocessed_images/` in numbered `part-*` folders.
2. **Generate controls.** The scraped, cleaned images are the targets. For each target, a local segmentation-mask and Qwen-Image-Edit pipeline generated a matching control image with the face and hair swapped away, producing paired control/target examples for instruction-based editing.
3. **Caption and label.** Instruction captions use a fixed template, such as "Replace the person's face and hair with wonhee's face and hair. Keep the expression, pose, lighting, and anything on the face the same." Batch-level persona descriptions capture facial structure, hair, skin tone, and makeup so identity details stay consistent. Automated scripts checked batch counts, filenames, and missing labels, followed by manual spot checks.
4. **Package the batches.** Pairs are packed into 345 control/target grid sheets with matching caption and description files per batch, then published as an imagefolder dataset on Hugging Face (5.11 GB; 12,049 image rows across the 345 control/target grids and 11,359 source images).

## Dataset layout

- `batch_control/` — 345 composite control grids generated locally.
- `batch_target/` — matching scraped target grids with Wonhee's face and hair.
- `batch_captions/` — per-batch instruction text following the swap template.
- `batch_descriptions/` — persona descriptions used to keep identity features consistent across batches.
- `unprocessed_images/` — the filtered source image pool in numbered `part-*` folders.

## Training the adapter

The dataset was used to train a masked **LoKr** adapter with `ai-toolkit` on **Qwen-Image 2.1** (`qwen_image_2.1_bf16`). Training ran on a single 24 GB-class GPU using low-VRAM layer offloading and gradient checkpointing.

- **Network:** full-rank LoKr, factor 4; diffusion network trained, text encoder frozen.
- **Schedule:** 3,000 steps, batch size 1, constant learning rate `1e-4`, `automagic3` optimizer, weight decay `0.0002`.
- **Model settings:** `flowmatch` noise scheduler with sigmoid timesteps, `bf16`, 512 / 768 / 1024 resolution buckets.
- **Masks:** segmentation masks on the target/control pairs (`mask_min_value: 0.2`) focus training on the face and hair regions.
- **Checkpoints and samples:** checkpoints every 250 steps; preview samples every 300 steps (28 sampling steps, CFG 4, trigger word `wonhee`).

## Output and results

The trained adapter transfers Wonhee's face and hair while keeping the original pose, expression, lighting, and background intact. The dataset and pipeline can be reused for other identities. The trained adapter weights are available on Hugging Face at [WebForks/Wonhee-faceswap-Lora](https://huggingface.co/WebForks/Wonhee-faceswap-Lora).

The examples below show held-out inputs and the adapter's outputs. In each pair, pose, expression, lighting, clothing, and background are preserved while the face and hair are replaced.

<div class="figure-row">
<figure>
<img src="input-1.jpg" alt="Input portrait before the Wonhee face and hair swap">
<figcaption>Example 1 &mdash; Input</figcaption>
</figure>
<figure>
<img src="output-1.png" alt="Output portrait after applying Wonhee's face and hair">
<figcaption>Example 1 &mdash; Output</figcaption>
</figure>
</div>

<div class="figure-row">
<figure>
<img src="input-2.jpg" alt="Second input portrait before the Wonhee face and hair swap">
<figcaption>Example 2 &mdash; Input</figcaption>
</figure>
<figure>
<img src="output-2.png" alt="Second output portrait after applying Wonhee's face and hair">
<figcaption>Example 2 &mdash; Output</figcaption>
</figure>
</div>
