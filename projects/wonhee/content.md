# Wonhee: paired face & hair swap dataset for LoRA training

**Wonhee** is a paired image-edit dataset published on Hugging Face for training face- and hair-swap LoRA adapters. It packages control images, target edits, instruction captions, and batch-level persona descriptions so an instruction-driven image-editing model learns to swap a subject's face and hair while preserving pose, expression, lighting, and other details.

## Dataset layout

- `batch_control/` — 345 composite control image grids (PNG).
- `batch_target/` — matching target grids with the face and hair swapped.
- `batch_captions/` — per-batch instruction text, e.g. "Replace the person's face and hair with wonhee's face and hair. Keep the expression, pose, lighting, and anything on the face the same."
- `batch_descriptions/` — persona descriptions covering facial structure, hair, skin tone, and makeup so edits stay consistent across batches.
- `unprocessed_images/` — raw collected source images stored in numbered `part-*` folders.

## At a glance

- **Format:** Hugging Face imagefolder dataset, also auto-converted to Parquet for the dataset viewer.
- **Size:** 12,049 viewer rows, 345 batches, roughly 5.1 GB total.
- **Use case:** supervised image-to-image LoRA training for instruction-based face and hair editing.

Files and updates: [huggingface.co/datasets/WebForks/Wonhee](https://huggingface.co/datasets/WebForks/Wonhee).
