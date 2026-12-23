# Public upstream models (references only)

These are permissively licensed models found via public model lists and model cards. They are **references, not mirrored artifacts**: this prototype does not download weights, create torrents, or seed anything for them. Verify each license and terms on the model card before redistributing.

| Model | Params | License (as reported) | Upstream |
|---|---|---|---|
| Mistral-7B-v0.1 | 7B | Apache 2.0 | https://huggingface.co/mistralai/Mistral-7B-v0.1 |
| Mistral-7B-v0.2 | 7B | Apache 2.0 | https://huggingface.co/mistral-community/Mistral-7B-v0.2 |
| Falcon-RW-1B | 1B | Apache 2.0 | https://huggingface.co/tiiuae/falcon-rw-1b |
| Falcon-7B | 7B | Apache 2.0 | https://huggingface.co/tiiuae/falcon-7b |
| Falcon-40B | 40B | Apache 2.0 | https://huggingface.co/tiiuae/falcon-40b |
| TinyLlama (intermediate step) | 1.1B | Apache 2.0 | https://huggingface.co/TinyLlama/TinyLlama-1.1B-intermediate-step-1431k-3T |
| MPT-7B | 7B | Apache 2.0 | https://huggingface.co/mosaicml/mpt-7b |
| Pythia | up to 12B | Apache 2.0 | https://huggingface.co/EleutherAI/pythia-160m |
| SmolLM (small family) | varies | Apache 2.0 | https://huggingface.co/HuggingFaceTB/SmolLM-135M |
| OLMo | varies | Apache 2.0 | https://huggingface.co/allenai/OLMo-7B-HF |
| GPT-J / GPT-NeoX | varies | Apache 2.0 | https://huggingface.co/EleutherAI/gpt-j-6b |
| OpenHermes 2.5 | 7B | Apache 2.0 (per model list) | https://huggingface.co/teknium/OpenHermes-2.5 |

Caveats: licenses vary by release and revision; Falcon 3/H1 use a different TII license; some lists are community-maintained. Treat this file as a starting index, not legal advice. To add a model as a downloadable here, place its weights in `data/models/`, confirm redistribution rights, and use the catalog's local-folder registration (it builds metadata only; it does not seed).
