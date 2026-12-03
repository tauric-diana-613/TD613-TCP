# Controlled Acoustic Coupling Note

## 1. Core Claim
The oscillator remains bounded when damping exceeds coupling: $\gamma > \kappa$.

## 2. Executable Witness
```js
const gamma = 0.85, kappa = 0.40;
result = { bounded: gamma > kappa, margin: +(gamma - kappa).toFixed(2) };
```

## 3. Summary
Retaining the fenced witness allows direct numerical verification of the stability margin.
