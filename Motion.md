# Ashfall • Forms

These seven original motions were authored procedurally for the Ashfall player and duellist. They share one 22-joint skeleton and loop back to the same guard. Each BVH is editable skeletal data. The movements are stylised for the game and have no actor or mocap source.

| File | Motion | Frames at 120 Hz | Duration |
| --- | --- | ---: | ---: |
| diagonal.bvh | Zornhau-inspired descending cut | 97 | 0.80 s |
| reverse.bvh | Backhand diagonal | 89 | 0.73 s |
| overhead.bvh | Stepping overhead strike | 111 | 0.92 s |
| rising.bvh | Low-to-high cut | 93 | 0.77 s |
| sweep.bvh | Horizontal cut | 85 | 0.70 s |
| thrust.bvh | Forward extension and recovery | 101 | 0.83 s |
| riposte.bvh | Deflection into return | 79 | 0.65 s |

## Retargeting

- Use a scale of 0.01 for centimetres to metres. The character faces −Z with +Y up. Root channels are XYZ translation and ZXY Euler rotations in degrees. All child channels use local ZXY rotations.
- Preserve the file frame time of 1/120 s. A 97-frame action has 96 intervals. Keep the final sample as a guard key or remove the duplicate boundary when sequencing.
- Match the rest pose from the hierarchy offsets, with the arms extended laterally. Frame 1 is an active guard. Map Hips, Spine, Chest, Neck, Head and both chains from Shoulder to Hand and UpLeg to ToeBase. Some target rigs need rest-pose and twist-bone adjustments.
- The leading hand is RightHand. The Saber child lies 7.3 cm along its local +Y and continues 90 cm to the end site. Align your hilt to this axis. Use LeftHand as the support grip, 8.8 cm below RightHand. For a different arm span, constrain the support hand to the hilt after retargeting.
- The rear foot stays on the ground. The right foot advances, plants through contact, then returns. Keep local Hips travel. Apply world locomotion separately. The planned contact beat is 43.5% of each clip. In the game, hit detection follows the moving blade.
- The full-body Study motion view plays these joint curves on the armoured training rig. Fight and Practice adapt the clips for first-person framing and aim. Opponent movement, interruptions and blade contacts are blended in-game. The BVHs contain the unmodified actions.

## Editing and checking

The source archive includes author.cjs, verify.cjs and the same seven files under motion. Edit the form definitions, regenerate the BVHs and run the verifier. Regeneration overwrites the seven files. Keep a copy of hand edits. To substitute an externally edited clip, keep the joint names, offsets, axes and units, and update its entry in index.json to match its timing.

The verifier reloads the BVHs, checks start and end poses, limits joint jumps and samples four times per frame interval. Across 2,599 samples, the largest measured grip-spacing or alignment error was 0.314 mm or less, and the largest tested planted-foot deviation was below 0.026 mm. Those measurements describe the source clips. Retargeting onto another rig may change them.
