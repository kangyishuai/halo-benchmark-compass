# Halo Benchmark Compass

Build a small interactive benchmark explainer for four public Halo optimization submissions. Use the supplied result records verbatim. Do not use any remote API, authentication, database, or model request.



Show a model selector and a before/after chart for the selected model. Label the axis with the unit in that record and keep before/after on the same linear scale. When displaying the models together, compare only indexed throughput (the baseline is 100 in each row), and keep the exact values available as a table. Include the hardware label, measured repeats per side, reference row, commit SHA, and direct links to the public code and writeup. The benchmark runs on H100-equipped nodes and measures pinned CPU workloads. Label results as measurements by the team. The race organizer has its own independent evaluation.



Use a clear responsive light layout. The user can select any row by keyboard, read exact values and follow the links. Set the visible team lead to @kangyishuai. Do not publish the project as part of this build.



Source records:

```json

[

  {

    "name": "Qwen3 4B",

    "track": "opt-hf",

    "model": "Qwen/Qwen3-4B-Instruct-2507",

    "gpu": "H100",

    "row": "qwen3-4b-tokenization-cpu16",

    "category": "tokenization",

    "baseline": 3161831.2,

    "candidate": 3598009.4,

    "unit": "text-tokens/s",

    "gain_percent": 13.8,

    "repeats_per_side": 3,

    "submission_sha": "8e3a0801286b51199d1f80bfc907c11c2dd00b53",

    "public_branch": "https://github.com/kangyishuai/halo/tree/codex/halo-opt-hf-qwen-tokenization",

    "writeup": "https://huggingface.co/spaces/kang0110/halo-opt-qwen-tokenization"

  },

  {

    "name": "Ministral 3",

    "track": "opt-mistral",

    "model": "mistralai/Mistral-Small-4-119B-2603",

    "gpu": "H100",

    "row": "mistral-small-4-data-processing-cpu16",

    "category": "data-processing",

    "baseline": 3629.9,

    "candidate": 5632.5,

    "unit": "rows/s",

    "gain_percent": 55.17,

    "repeats_per_side": 3,

    "submission_sha": "46e5c071191b971501857e74b5a319bf37a42d83",

    "public_branch": "https://github.com/kangyishuai/halo/tree/codex/halo-opt-mistral-preprocessing",

    "writeup": "https://huggingface.co/spaces/kang0110/halo-opt-mistral-preprocessing"

  },

  {

    "name": "Muse Glimmer 30B",

    "track": "opt-meta",

    "model": "meta-models/Muse-Glimmer-30B",

    "gpu": "H100",

    "row": "muse-glimmer-30b-data-processing-cpu16",

    "category": "data-processing",

    "baseline": 3607.8,

    "candidate": 4893.3,

    "unit": "rows/s",

    "gain_percent": 35.63,

    "repeats_per_side": 3,

    "submission_sha": "5a3b7b3357e3586fda63273b4314b8ba77a03512",

    "public_branch": "https://github.com/kangyishuai/halo/tree/codex/halo-opt-meta-glimmer-preprocessing",

    "writeup": "https://huggingface.co/spaces/kang0110/halo-opt-meta-glimmer-preprocessing"

  },

  {

    "name": "Inkling 2 Small",

    "track": "opt-inkling",

    "model": "thinkingmachines/Inkling-2-Small",

    "gpu": "H100",

    "row": "inkling2-small-tokenization-cpu16",

    "category": "tokenization",

    "baseline": 3924267.5,

    "candidate": 4837783.4,

    "unit": "text-tokens/s",

    "gain_percent": 23.28,

    "repeats_per_side": 3,

    "submission_sha": "cd539cc52af97cb78e5ff9ae171ac8fe7f80ebfd",

    "public_branch": "https://github.com/kangyishuai/halo/tree/codex/halo-opt-inkling-tokenization",

    "writeup": "https://huggingface.co/spaces/kang0110/halo-opt-inkling-tokenization"

  }

]

```

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/05b95cd9-eb1a-491f-8238-41e458946af8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
