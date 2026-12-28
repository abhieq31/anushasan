# Gita Sandesh — 40-Query Evaluation Report

- **Concerns:** 40 curated entries in `data/sandesh-concerns.json`
- **Queries:** 40 natural-language cases in `tests/sandesh-eval.json`
- **Embedding model:** `TaylorAI/bge-micro-v2` (`q8`, rev `3edf6d7de0faa426b09780416fe61009f26ae589`, MIT)
- **BM25 + Concern Map Top-3 Accuracy:** **39/40 (97.5%)** (target >= 80%)
- **Hybrid (BM25 + Concern + bge-micro-v2) Top-3 Accuracy:** **39/40 (97.5%)** (target >= 80%)

| # | Query | Expected (any) | BM25 + Map Top-3 | Hybrid Top-3 |
|---:|---|---|---|---|
| 1 | I keep procrastinating on my most important work | `3.8, 2.47, 3.4` | `3.27, 5.21, 18.48` (MISS) | `18.45, 3.27, 5.21` (MISS) |
| 2 | I am postponing a tough decision and cannot choose | `2.41, 18.63, 18.73` | `2.14, 2.41, 2.15` (PASS) | `2.41, 18.73, 2.14` (PASS) |
| 3 | I lost my temper and snapped at a teammate | `2.62, 2.63, 16.21` | `2.62, 2.63, 16.21` (PASS) | `2.62, 2.63, 16.21` (PASS) |
| 4 | I feel terrified and afraid of failing in front of everyone | `2.3, 16.1, 2.40, 2.38` | `2.3, 16.1, 2.40` (PASS) | `2.3, 16.1, 2.40` (PASS) |
| 5 | I cannot stop worrying about the outcome and results | `2.47, 2.48, 2.56` | `2.47, 2.56, 2.48` (PASS) | `2.48, 2.56, 2.47` (PASS) |
| 6 | My mind is constantly distracted and cannot focus | `6.26, 6.35, 6.34` | `6.35, 6.26, 6.34` (PASS) | `6.35, 6.34, 6.26` (PASS) |
| 7 | I am doubting myself and questioning everything | `4.40, 4.42, 18.73` | `4.40, 4.42, 18.73` (PASS) | `4.40, 4.42, 18.73` (PASS) |
| 8 | I feel discouraged and keep sabotaging myself | `6.5, 6.6, 6.40` | `6.5, 6.6, 6.40` (PASS) | `6.5, 6.6, 6.40` (PASS) |
| 9 | I want to shirk my uncomfortable duty today | `2.31, 2.33, 3.19` | `2.31, 2.33, 3.19` (PASS) | `2.31, 2.33, 3.19` (PASS) |
| 10 | I am jealous and comparing my path to someone else | `3.35, 18.47, 16.3` | `3.35, 16.3, 18.47` (PASS) | `16.3, 3.35, 18.47` (PASS) |
| 11 | I oversleep, overeat, and have no routine | `6.16, 6.17, 17.8` | `6.16, 6.17, 17.8` (PASS) | `6.16, 6.17, 17.8` (PASS) |
| 12 | I cannot resist temptation and late-night cravings | `3.37, 3.41, 2.58` | `3.37, 3.41, 2.58` (PASS) | `3.37, 3.41, 2.58` (PASS) |
| 13 | Someone I love died and I am consumed by grief | `2.11, 2.27, 2.22` | `2.11, 2.27, 2.22` (PASS) | `2.27, 2.11, 2.22` (PASS) |
| 14 | I failed badly and feel defeated by this setback | `2.38, 18.26, 2.48` | `2.38, 18.26, 2.48` (PASS) | `2.38, 2.48, 18.26` (PASS) |
| 15 | People are criticizing me harshly and I crave praise | `14.24, 12.19, 14.25` | `14.24, 12.19, 14.25` (PASS) | `14.24, 12.19, 14.25` (PASS) |
| 16 | I spoke harsh words and gossiped unnecessarily | `17.15, 12.19, 16.2` | `17.15, 12.19, 16.2` (PASS) | `17.15, 12.19, 16.2` (PASS) |
| 17 | My pride and arrogance are stopping me from listening | `16.4, 13.7, 18.58` | `16.4, 18.58, 13.7` (PASS) | `16.4, 18.58, 13.7` (PASS) |
| 18 | How should I lead my team and set a good example | `3.21, 3.25, 17.14` | `3.21, 3.25, 17.14` (PASS) | `3.21, 3.25, 17.14` (PASS) |
| 19 | I need to be fair and impartial without favoritism | `6.9, 5.18, 13.28` | `6.9, 5.18, 13.28` (PASS) | `6.9, 5.18, 13.28` (PASS) |
| 20 | I want to practice kindness, mercy, and forgiveness | `12.13, 16.2, 12.15` | `12.13, 16.2, 12.15` (PASS) | `12.13, 16.2, 12.15` (PASS) |
| 21 | How do I commit to lifelong study and wisdom | `4.38, 4.39, 4.34` | `4.38, 4.39, 4.34` (PASS) | `4.34, 4.38, 4.39` (PASS) |
| 22 | Greed and obsession with money are distracting me | `16.21, 14.24, 16.2` | `16.21, 14.24, 16.2` (PASS) | `16.21, 14.24, 16.2` (PASS) |
| 23 | I feel overwhelmed by stress and want peace of mind | `2.66, 2.70, 2.64` | `2.66, 2.70, 2.64` (PASS) | `2.66, 2.70, 2.64` (PASS) |
| 24 | How do I endure physical pain, heat, cold, and hardship | `2.14, 2.15, 6.7` | `2.14, 6.7, 2.15` (PASS) | `2.14, 6.7, 2.15` (PASS) |
| 25 | My room and habits are sloppy and lack cleanliness | `16.1, 17.14, 17.16` | `16.1, 17.14, 17.16` (PASS) | `16.1, 17.14, 17.16` (PASS) |
| 26 | Perfectionism stops me from finishing flawed work | `18.48, 18.45, 2.50` | `18.48, 18.45, 2.50` (PASS) | `18.45, 18.48, 2.50` (PASS) |
| 27 | How can I build willpower and daily self-control | `6.36, 18.33, 18.37` | `6.36, 18.37, 18.33` (PASS) | `6.36, 18.33, 18.37` (PASS) |
| 28 | I made a mistake and feel guilty about admitting wrong | `9.30, 2.63, 16.23` | `9.30, 2.63, 16.23` (PASS) | `2.63, 9.30, 16.23` (PASS) |
| 29 | I keep chasing instant gratification and short-term pleasure | `5.22, 18.37, 5.23` | `18.37, 5.22, 5.23` (PASS) | `18.37, 5.22, 5.23` (PASS) |
| 30 | I want to stay loyal and keep my commitments | `9.22, 3.35, 12.14` | `9.22, 3.35, 12.14` (PASS) | `9.22, 12.14, 3.35` (PASS) |
| 31 | I am acting like a yes-man instead of speaking up on principle | `2.33, 3.35, 4.7` | `2.33, 3.35, 4.7` (PASS) | `2.33, 3.35, 4.7` (PASS) |
| 32 | How do I discern right from wrong in an ethical dilemma | `18.30, 2.7, 18.9` | `18.30, 2.7, 18.9` (PASS) | `18.30, 2.7, 18.9` (PASS) |
| 33 | I feel lonely and unsupported working in solitude | `5.21, 13.10, 6.5` | `5.21, 13.10, 6.5` (PASS) | `5.21, 13.10, 6.5` (PASS) |
| 34 | How should I give charity without expecting anything back | `17.20, 9.26, 16.1` | `17.20, 9.26, 16.1` (PASS) | `17.20, 9.26, 16.1` (PASS) |
| 35 | I feel lazy, lethargic, and completely unmotivated | `18.35, 11.33, 3.5` | `18.35, 11.33, 3.5` (PASS) | `18.35, 3.5, 11.33` (PASS) |
| 36 | Nothing ever feels like enough and I lack contentment | `12.14, 2.71, 12.16` | `12.14, 12.16, 2.71` (PASS) | `12.14, 12.16, 2.71` (PASS) |
| 37 | I am impatient with slow progress and want fast results | `6.25, 12.13, 6.35` | `6.25, 12.13, 6.35` (PASS) | `6.25, 6.35, 12.13` (PASS) |
| 38 | My thoughts keep spiraling and I am overthinking everything | `2.52, 17.16, 6.26` | `17.16, 2.52, 6.26` (PASS) | `17.16, 2.52, 6.26` (PASS) |
| 39 | Nobody recognizes my effort and I want credit | `3.27, 18.23, 5.10` | `3.27, 18.23, 5.10` (PASS) | `3.27, 18.23, 5.10` (PASS) |
| 40 | I fear aging, sickness, and inevitable change | `2.20, 13.8, 2.27` | `2.27, 13.8, 2.20` (PASS) | `2.27, 13.8, 2.20` (PASS) |
