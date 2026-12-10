# TSFT V6.1 critical-path repair

The previously merged #1838 witness accepted substantial remaining latency: desktop Room III delivered 55 frames over 1.5 seconds versus 70 on #1837; mobile 66 versus 79. Rooms I and IV retained desktop p95 gaps of about 33.4 ms. Source: run 48430692462, job 148756189320. Non-regression alone is insufficient.

This candidate targets exact finite-difference reuse and certified title membership, with no visual redesign, reduced motion, timestep changes or physics approximation. It also removes redundant interactive repaints. The branch materializer verifies exact physics states and membership decisions before rebuilding the hosted, offline and companion distributions. A physical GPU/compositor witness remains separate from headless CI. No #405 release authority.
