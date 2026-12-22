# facial: Ideogram 4.6 LoRA & NSFW paired image-edit dataset

Files and updates: [adapter](https://huggingface.co/WebForks/facial/tree/main) · [dataset](https://huggingface.co/datasets/WebForks/facial/tree/main). Both Hugging Face repositories are currently access-restricted.

**facial** is an adult-only paired image-edit dataset and LoRA adapter for Ideogram 4.6. It teaches prompt-driven NSFW edits that add explicit detail to a subject's face and upper body while preserving identity, facial features, pose, expression, body, clothing, accessories, background, lighting, and composition.

## Building the dataset

1. **Collect and filter.** Scraped roughly 11,000 candidate images, then applied duplicate removal, quality filtering, and automated face/mask checks to select 93 high-quality target images.
2. **Generate controls.** The scraped photos are the targets. For each target, a local Ideogram 4.6 pipeline produced a matching control image without the NSFW edit, creating paired control/target examples for instruction-based image editing.
3. **Caption and mask.** Template instruction captions describe where the edit should appear and explicitly constrain what must stay unchanged. Automated masks isolate the relevant face and upper-body regions, and captions are stored as `.txt` sidecars with no caption dropout.
4. **Package.** Training uses two paired subsets: `facial_target` / `facial_control` for facial edits and `facial_target_body` / `facial_control_body` for upper-body edits. The dataset and final adapter are published on Hugging Face.

## Dataset format

- **Size:** 93 paired control/target examples selected from ~11,000 scraped candidates.
- **Modality:** paired image-to-image editing with per-image `.txt` instruction captions.
- **Subsets:** face-focused pairs and upper-body-focused pairs.
- **Masks:** automated region masks for the face and upper-body edit areas.
- **Use:** adult-only NSFW LoRA training and instruction-based image-editing experiments.

## Training the adapter

The LoRA was trained with `ai-toolkit` on **Ideogram 4.6** (`ideogram-ai/Ideogram-4.6-dev`, `ideogram4.6` architecture) on a single ≤24 GB GPU using low-VRAM layer offloading and gradient checkpointing. Training builds on the `ostris/ideogram_4_training_adapter` assistant adapter.

- **Network:** LoRA with linear dimension 64 and alpha 64; diffusion network trained, text encoder frozen.
- **Schedule:** 2,400 steps, batch size 1, AdamW optimizer with `1e-4` peak learning rate and cosine decay to `3e-5`, betas `(0.9, 0.95)`, EMA enabled with decay 0.99.
- **Model settings:** 1024×1024 resolution, `flowmatch` noise scheduler with weighted timesteps, `mse` loss, `bf16`, balanced content/style weighting.
- **Inputs:** paired control images and automated masks for face and upper-body edits.
- **Checkpoints and samples:** checkpoints every 200 steps (up to 14 kept); 1024×1024 preview samples every 200 steps using 12 sampling steps, guidance scale 1, and seed 42.

## Output and results

The trained adapter follows NSFW edit prompts for facial and upper-body regions while preserving the subject's identity, pose, expression, clothing, lighting, and background. Adapter weights and the training dataset are published on Hugging Face (links above). Before/after sample outputs will be added here when available.
