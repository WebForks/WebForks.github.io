# deepfakes: Ideogram 4.6 LoRA & NSFW clothing-removal dataset

Files and updates: [adapter](https://huggingface.co/WebForks/deepfakes/tree/main) · [dataset](https://huggingface.co/datasets/WebForks/deepfakes/tree/main). Both Hugging Face repositories are currently access-restricted.

**deepfakes** is an adult-only paired image-edit dataset and LoRA adapter for Ideogram 4.6. It teaches prompt-driven NSFW clothing-removal edits, transforming clothed photos into nude versions while preserving the subject's face, body proportions, pose, camera angle, crop, lighting, markings, and background.

## Building the dataset

1. **Collect and filter.** Scraped a large pool of adult source images, removed duplicates, applied quality filtering, and ran automated detection and mask checks to select usable pairs.
2. **Generate controls.** The scraped photos are the targets. For each target, a local Ideogram 4.6 pipeline produced a matching clothed control image, creating paired control/target examples for instruction-based clothing-removal edits.
3. **Caption and mask.** Template instruction captions describe the clothing-removal edit and explicitly constrain the attributes that must stay unchanged. Automated detection/masks cover the body and clothing regions, and captions are stored as `.txt` sidecars with no caption dropout.
4. **Package.** The dataset is published on Hugging Face as matched target/control image sets with `.txt` captions; the trained adapter is published separately.

## Dataset format

- **Size:** hundreds of paired target/control examples selected from a large scraped pool.
- **Modality:** paired image-to-image editing with per-image `.txt` instruction captions.
- **Edit:** NSFW clothing removal, from clothed images to nude versions.
- **Masks:** automated body and clothing masks.
- **Use:** adult-only NSFW LoRA training and instruction-based image-editing experiments.

## Training the adapter

The LoRA was trained with `ai-toolkit` on **Ideogram 4.6** (`ideogram-ai/Ideogram-4.6-dev`, `ideogram4.6` architecture) using low-VRAM layer offloading and gradient checkpointing, building on the `ostris/ideogram_4_training_adapter` assistant adapter.

- **Network:** LoRA with linear dimension 64 and alpha 64; diffusion network trained, text encoder frozen.
- **Schedule:** 3,200 steps, batch size 1, AdamW with `1e-4` peak learning rate and cosine decay to `3e-5`, betas `(0.9, 0.95)`, EMA enabled with decay 0.99.
- **Model settings:** 1024×1024 resolution, `flowmatch` noise scheduler with weighted timesteps, `mse` loss, `bf16`, balanced content/style weighting.
- **Controls and masks:** paired target/control images with automated body and clothing masks.
- **Checkpoints and samples:** checkpoints every 400 steps (up to 14 kept); 1024×1024 preview samples every 400 steps using 12 sampling steps, guidance scale 1, and seed 42.

## Output and results

The trained adapter follows clothing-removal prompts while preserving identity, pose, body proportions, camera angle, crop, lighting, visible markings, and background, matching newly generated skin to the surrounding tone and texture. Adapter weights and the training dataset are published on Hugging Face (links above; both repositories are currently access-restricted).
