---
title: "Claude Found a Quantum Shortcut. Why Are Cryptographers Still Recommending ML-KEM?"
date: 2026-12-03
author: Nagu Thogiti
tags: post-quantum-cryptography ML-KEM FIPS-203 lattice-cryptography quantum-algorithms Module-LWE cryptography AI
excerpt: "An internal Claude research model discovered a quasi-polynomial quantum algorithm for a scaled Module-LWE family, yet cryptographers still recommend continuing the ML-KEM transition. The gap comes down to which parameter grows in the theorem versus in NIST FIPS 203."
interactive_embed: true
lightbox: false
mathjax: true
mermaid: false
chart: false
---

By the time cryptographers recommended continuing the transition to post-quantum cryptography on November 30, 2026, several of them had already seen the result that seemed to call that advice into question. On November 16, Anthropic had shown them a quantum algorithm discovered by an internal Claude research model. The algorithm tackles certain versions of the problem behind ML-KEM, the NIST standard two computers can use to establish a shared secret over a public network. Anthropic released the research on November 30. On December 2, Anthropic, Amazon, Apple, Cloudflare, Google, Microsoft, OpenAI, and Oracle jointly urged organizations to accelerate the transition. [Research release][release] · [Independent assessment][cirg] · [December 2 statement][statement]

<!--more-->

[What this means for CISOs and CTOs](#what-this-means-for-cisos-and-ctos)

Their advice rested on concrete numbers. When the Cryptography Incident Review Group (CIRG) examined what it would take to use the algorithm against ML-KEM-512, the smallest standardized version, the group judged that even under assumptions favorable to an attacker, a budget of $2^{1000}$ quantum operations would fall far short. An attacker would do better with previously known methods, which are themselves beyond practical reach. [CIRG, footnote 2][cirg]

Why a new algorithm can be a breakthrough in theory yet lose to older attacks in practice turns on the 768 in ML-KEM-768. The secret consists of three polynomials with 256 coefficient slots apiece. NIST’s larger configuration adds a fourth polynomial of the same size. The paper’s speedup appears when the number of polynomials stays fixed and their degree grows. [FIPS 203, Table 2][fips] · [CIRG, footnotes 1 and 3][cirg]

## Why Alice can read a bit that Eve cannot

To see what those 256-coefficient polynomials are doing inside a key exchange, start with Alice’s public key. She chooses a secret vector $s$ and a random error vector $e$, both with small coefficients. Her public key contains a seed from which anyone can reconstruct a matrix $A$, along with an encoded version of

$$
t=As+e\pmod{3329}.
$$

An eavesdropper, Eve, can test a guess $s'$ by computing $t-As'$. For Alice’s secret, the residual is exactly $e$. Every coefficient is close to zero modulo 3,329. Finding a short secret that makes all those discrepancies small at once is the problem called **search Module Learning With Errors** (search Module-LWE). [FIPS 203, §§2 and 5][fips]

Written in integer coefficient coordinates, the pairs satisfying Alice’s public equation form a shifted **lattice** (a repeating set of points formed by integer combinations of basis vectors), and the small coefficients of $s$ and $e$ put the hidden pair close to the origin. [Paper, §§9–12][paper]

Bob can use the same public information to send Alice something she can read. He chooses a random 32-byte value $m$ and combines it with a hash of Alice’s public key to derive a 32-byte shared key and the randomness for encryption. He encodes the 256 bits of $m$ as a polynomial $\mu$. A zero bit becomes 0 and a one bit becomes 1,665, about halfway around the circle of 3,329 residues. [FIPS 203, Algorithms 14 and 17][fips]

Using that randomness, Bob samples two small polynomial vectors $y,e_1$ and a small polynomial $e_2$. Before compressing the ciphertext, he computes

$$
u=A^\top y+e_1,\qquad v=t^\top y+e_2+\mu.
$$

Alice knows $s$, so she can subtract $s^\top u$ from $v$. Substituting $As+e$ for $t$ shows why that works. Both terms in the subtraction contain $s^\top A^\top y$, which cancels, leaving

$$
v-s^\top u=\mu+\underbrace{e^\top y+e_2-s^\top e_1}_{\text{residual error}}.
$$

Alice actually subtracts the decompressed values, so her result includes rounding error too. Suppose one coefficient comes out to 1,712. It lands just 47 above 1,665. Alice can read a one without knowing how much each error contributed. [FIPS 203, Algorithms 14–15][fips]

With the recovered $m$, Alice derives a candidate shared key and reconstructs the ciphertext. If the bytes match, she returns the candidate key. Otherwise she returns a fallback key derived from private data and the received ciphertext. For an honest ML-KEM-768 exchange, NIST puts the probability of a mismatch at about $2^{-164.8}$. That estimate concerns only the two parties’ ability to agree on a key; Eve’s problem, and the new quantum algorithm, turn on the algebra of the polynomials themselves. [FIPS 203, Table 1 and Algorithms 17–18][fips]

## The number the theorem lets grow

In ML-KEM’s polynomial arithmetic, $X^{256}=-1$. A term of degree 256 in a product wraps back to the constant term with its sign reversed. The rule helps make multiplication efficient and gives a cryptanalyst specific relationships among the coefficients to exploit. [FIPS 203, §§2 and 4][fips]

The paper uses those relationships to identify sublattices whose points are unusually closely packed along their own directions. Under the paper’s hypotheses, the quantum algorithm can use this geometry to narrow a random search Module-LWE instance to a short list of secret-error pairs. In the scaled ML-KEM-like families the authors study, once the degree is sufficiently large, coefficient bounds can identify the original pair with high probability. The last row of the table shows how that scaling differs from the three configurations NIST standardized. [Paper, Theorem C and §12.5][paper]

| Setting | Degree $n$ | Module rank $k$ | Encapsulation key | Ciphertext |
|---|---:|---:|---:|---:|
| ML-KEM-512 | 256 | 2 | 800 bytes | 768 bytes |
| ML-KEM-768 | 256 | 3 | 1,184 bytes | 1,088 bytes |
| ML-KEM-1024 | 256 | 4 | 1,568 bytes | 1,568 bytes |
| Family illustrating the speedup | Grows through powers of two | Fixed | Varies | Varies |

<figure class="interactive-figure">
  <div class="interactive-frame">
    <div class="interactive-toolbar">
      <span class="interactive-toolbar-label">Interactive blueprint · ML-KEM vs. quasi-polynomial scaling</span>
      <div class="interactive-toolbar-actions">
        <button type="button" class="interactive-action interactive-expand" data-interactive-src="/assets/interactive/2026/claude-quantum-shortcut-ml-kem/ml-kem-plotter-blueprint.html" data-interactive-title="ML-KEM vs. Quasi-Polynomial Quantum Scaling">Expand</button>
        <a class="interactive-action" href="/assets/interactive/2026/claude-quantum-shortcut-ml-kem/ml-kem-plotter-blueprint.html" target="_blank" rel="noopener">Open in new tab &#x2197;</a>
      </div>
    </div>
    <iframe src="/assets/interactive/2026/claude-quantum-shortcut-ml-kem/ml-kem-plotter-blueprint.html?embed=1&amp;embedId=ml-kem-blueprint" data-embed-id="ml-kem-blueprint" title="Interactive technical blueprint comparing ML-KEM parameter scaling and FIPS 203 modular decoding"></iframe>
  </div>
  <figcaption><strong>Which number grows?</strong> Select 512, 768, and 1024. The stack gains polynomials, but each polynomial keeps 256 coefficient slots. The horizontal arrow shows what grows in the theorem. Then try 2,496 and 2,497 on the decoding compass. One step changes the bit.</figcaption>
</figure>

At fixed rank and under the paper’s hypotheses, the quantum running-time bound is $n^{O(\log n)}$, equivalently $2^{O((\log n)^2)}$, apart from polynomial factors in input length. This growth rate is called *quasi-polynomial*. Its advantage over an exponential cost $2^{cn}$ emerges as $n$ grows, because $(\log n)^2$ eventually grows more slowly than $cn$ for any fixed $c > 0$. All three NIST configurations have $n=256$. The growth rate alone gives no cost comparison at that degree. [FIPS 203, Tables 2–3][fips] · [CIRG, footnotes 1–3][cirg]

At that degree, the concrete numbers explain why the authors call their algorithm *galactic*. For ML-KEM-512, some of its intermediate sampling problems involve lattices with more than $2^{10400}$ dimensions, a measure of the object the algorithm works with. CIRG’s $2^{1000}$ refers to a different quantity, a hypothetical budget of quantum operations the reviewers judged too small for the attack. [Paper, §12.5][paper] · [Independent assessment][cirg]

> Asymptotics show where a wall is thin. Parameters show how thick it still is.

## What I’d ask the migration team

If ML-KEM’s standardized parameters still hold, the remaining question is why an organization shouldn’t pause migration and wait for further cryptanalysis. Suppose we send a chip design to a manufacturing partner today. The design needs to stay secret for fifteen years. We upgrade the connection in year nine. If someone learns to break the old key exchange in year ten, they can go back to any copy they recorded of today’s transfer, while the design still has five years of commercial value to protect. [NIST on “harvest now, decrypt later”][nist]

That exposure window is why I’d keep the migration on schedule. What would change my assessment is a credible estimate that beats the best known attack at degree 256, modulus 3,329, and a standardized rank, using the actual noise distribution. Meanwhile, before we send the design, I’d want to know what key exchange our gateway and our partner’s gateway actually negotiated, and whether we can replace it at both ends if the guidance changes. [Independent assessment][cirg]

### Technical notes

- **Why 3,329 matters.** The paper’s scaled ML-KEM-like families include a requirement that the prime modulus satisfy $q\ge13n$. At degree 256, that floor is 3,328. ML-KEM clears it by exactly one. The theorem has additional hypotheses on the modulus and noise and applies at sufficiently large degree. [Paper, §12.5 and Table 12.1][paper]
- **Why 1,712 decodes to one.** For a coefficient $x$ reduced to $0,\ldots,3328$, FIPS 203 rounds $2x/3329$ to the nearest integer and reduces the result modulo two. It returns one exactly when **$833\le x\le2496$**. An error of $+832$ moves the one-encoding from 1,665 to 2,497, which decodes to zero, even though $832 < 3329/4$. [FIPS 203, Eq. 4.7][fips]
- **Rank, resources, and attribution.** CIRG gives the rank-dependent bound as $n^{\mathrm{poly}(k)\log n}$, apart from polynomial factors in input length. The $2^{1000}$ comparison illustrates scale. A measured gate count and a crossover dimension are both absent from the assessment. Anthropic credits an internal Claude research model with the discoveries and AI models with writing the Lean formalization. The release gives no model identifier or breakdown of human involvement that would establish full autonomy. [CIRG, footnotes 1–2][cirg] · [Anthropic’s research repository][repo]

---

## What this means for CISOs and CTOs

I’d continue the rollout. ML-KEM lets two systems agree on the secret key they need to open a secure connection. The new research gives cryptographers a faster way to solve a related problem at sufficiently large sizes. At the sizes used in products, this method would take far more work than attacks researchers already knew about. The independent reviewers continue to recommend migration. [Independent assessment][cirg]

I’d start with a transfer whose contents will still matter in ten years. Someone can record it now and wait for a way to read it. Once that copy exists, our next upgrade can protect only later transfers. [NIST’s explanation][nist]

- **CISO:** Name the data, who receives it, how long it must stay confidential, and who owns that risk.
- **CTO:** Ask the team to show which protection the connection used on its last transfer. If an upgrade depends on a supplier, confirm that both ends have enabled it and tested it together.

For any long-lived transfer, such as a chip design sent to a manufacturing partner, I’d want the next review to identify the protection observed on the last transfer, any gap, who will close it, and when both partners will test again.

[release]: https://github.com/anthropics/formal-math/pull/66
[repo]: https://github.com/anthropics/formal-math/blob/main/lattices/README.md
[paper]: https://github.com/anthropics/formal-math/blob/main/lattices/papers/01-quasi-polynomial-quantum-algorithms.pdf
[cirg]: https://cirg.org/statements/1/
[statement]: https://openai.com/index/joint-statement-post-quantum-cryptography/
[fips]: https://doi.org/10.6028/NIST.FIPS.203
[nist]: https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography
