// This occupies the instrument's own scroll well. The exhibit stays live.
export const lightGuide = `
<article class="light-guide" id="light-guide" aria-label="Reading the Body of Light" hidden>
  <header>
    <span class="micro-label">An experiment for two wrists</span>
    <p>Start with <b>Signed Ψ</b>, <b>Figure visible</b> and <b>Body lights linked</b>. Bring both wrists close. Turn Lattice down, then flip one wrist. Look between the hands. Where did the light go?</p>
    <p>Waves add before their brightness is measured. Turn one wave through half a cycle and a bright meeting can become a dark seam. Distance and starting phase decide where it happens.</p>
    <button type="button" class="pill" data-guide-target="[data-res-id=rWrist]">Show me the right wrist</button>
  </header>
  <details open><summary>01　Seven sources on one body</summary>
    <p>Tap a joint to reverse its sign (+ or −) and wake it. Choose <b>Mute</b> and tap a joint to silence it (○) or bring it back with its sign intact. Choose <b>Flip</b> to return. Shift-click also toggles silence.</p>
    <p><b>Crown</b> follows the head. <b>Sternum</b> follows the chest. <b>Pelvis</b> travels with the root of the pose. Leave these three on to trace the axis of the body.</p>
    <p><b>Left and right wrists</b> move the upper pair through wide arcs. <b>Left and right ankles</b> spread the lower pair as the legs part. Try matching their signs, then reversing one side. The selected joint carries an outline.</p>
    <p>The projected joints feed the field while the figure is visible and its lights are linked. Free lights can still sing alone. Select Free lights and a placement sign before touching empty space. Use the light list to change a sign, move or remove a source. To isolate a pair manually, use Clear free lights in Studio and mute the other five. Undo can restore the cleared free lights.</p>
  </details>
  <details><summary>02　Light, colour and the lattice</summary>
    <button type="button" class="pill" data-guide-target="[data-el=lat]">Show me Lattice</button>
    <p><b>Gain</b> strengthens the optical response. In the measurement it scales the lattice contribution. Turn <b>Lattice</b> up to mix the triangular and quasiperiodic patterns with the body. At zero you can study the sources alone.</p>
    <p><b>Twist</b> turns the pattern and shifts the relative phase of its waves. Sweep it slowly with Lattice raised and watch the fringes slide past a stationary wrist. Studio’s fold changes the repetition and the spacing of the waves.</p>
    <p><b>Dispersion</b> separates colour channels in V3 Caustic. Follow one bright edge as colours fan out. The measured signed field uses the sources and lattice, so colour separation alone can leave σ unchanged.</p>
  </details>
  <details><summary>03　Where you stand changes the reading</summary>
    <button type="button" class="pill" data-guide-target="[data-el=viewYaw]">Show me the camera</button>
    <p><b>Cam Yaw</b> turns the view around the body. <b>Cam Pitch</b> looks from higher or lower. Both angles are in radians. A joint projects to a new point in the light field as you turn. Studio’s Front, 3/4 and Side recall pairs of these angles.</p>
    <p><b>Acq Gain</b> stretches the trip into Room I. It leaves the projected sources alone. The instrument samples Signed Ψ on a 15 × 15 grid at a common reference time, even under another optical finish. It blends 65% of the intensity centre with 35% of the signed wave’s first moment. A smooth limit keeps the radius below 1.38 as the gain rises.</p>
  </details>
  <details><summary>04　Read the trace</summary>
    <button type="button" class="pill" data-guide-target="[data-el=acqTelemetry]">Show me the trace</button>
    <p>The small line at the top gives paint time in milliseconds, active source count and motion regime. In the trace, <b>regime</b> names the motion, <b>silver_hold</b> reports a held pose and <b>max_bone_length_err</b> measures how far the worst bone has strayed from its length. Smaller is better.</p>
    <p><b>ik_status</b> tells how the body reached for your last drag. <b>active_joint</b> names the selected point. <b>acquired_sigma</b> is the sampled destination. Press Compare in Studio to keep a second reading as <b>compared_sigma</b>.</p>
    <p><b>coherent_intensity</b> measures waves added with their phases. <b>incoherent_reference</b> adds contributions separately. <b>amplitude_sum_upper_bound</b> gives a ceiling for perfect alignment. Compare these to see cancellation or reinforcement.</p>
    <p><b>quadrature_90_ref</b> is a fixed check. Two unit waves a quarter turn apart give 2 for the coherent reading, 2 separately and a ceiling of 4. Equal totals can hide a very precise phase relationship.</p>
  </details>
  <details><summary>05　Carry a pattern across rooms</summary>
    <button type="button" class="pill" data-guide-target="[data-act=acquireCupola]">Find the Cupola acquisition</button>
    <p><b>Acquire → 6D Cupola E⊥</b> samples the pose now and takes you to Room I. The first two internal shifts use 0.42 times the two σ coordinates. The third follows wave cancellation. It unlinks the dome from the floor so the wheel leaves that shift intact. Studio’s <b>Acquire → Floor σ</b> moves the floor itself. Only Set New Home commits a Home.</p>
    <p><b>Source Archive</b> opens the inherited shader and garment previews. Close the preview to return. <b>𝌋‌</b> deals new resonator states, seven slider values and a finish for the whole exhibition. Studio’s Undo recalls the instrument settings within that finish.</p>
    <p><b>🛈</b> opens these notes. Tap it again or press Escape to return to the controls. <b>×</b> closes the instrument.</p>
  </details>
</article>`;
