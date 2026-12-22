# Ashfall Forms · Player guide

[Installation and first run](../README.md) · [Assembly](#on-the-bench) · [Meditation](#meditation-and-force-assembly) · [Practice](#first-person-practice) · [Combat](#first-person-combat) · [Saves](#saves-and-export)

Open the generated **Ashfall-Forms.html** in a desktop browser with WebGL 2. Choose a stone, then start at the bench, meditate, practise or fight. The game runs locally.

## Forms and slow motion

Choose a crystal, then **Practice**. The upper-left menu selects mixed attacks, a seven-form drill, or a single form to repeat. Use 1–7 to pick an individual form and 0 to return to mixed attacks. Set the pace to full, half or quarter speed. In mixed mode, successive clicks cycle through the seven motions. A drag chooses a cut by direction. A downward drag calls an overhead strike, a level drag makes a cross cut and a diagonal motion selects a rising, descending or backhand action. Aim slightly ahead of the remote.

**Seven-form drill** starts with a bolt. Hold Shift, the right mouse button or Guard to deflect. Release and aim at the moving remote. When the strike cue appears you have 2.24 seconds of practice time to connect. Missing the opening repeats that form. After all seven, press Strike to repeat. The clock measures practice time, so slow motion also slows the timer. Choose another form or toggle the remote to leave the drill.

**Study motion** pauses practice and shows the full-body action on an armoured training model. Drag to orbit, scroll to zoom or double-click to reset the view. Switch between Front and Side, toggle Skeleton, scrub the timeline or set the speed as low as one eighth. The label shows the movement phase, frame number and lead-foot contact. Save BVH downloads the selected joint animation. Use Practice or Esc to return to the first-person view. A drill resumes the same step. In free practice, the studied form becomes the selected attack.

**Fight** uses these same clips. Watch the shoulder turn and lead step before the strike. A clean parry opens a fast riposte. Both combat and practice adjust the motion to your aim and use the position of the live blade for hit tests. The duellist blends into guard and recoil when blades meet.

The game reads seven embedded BVHs locally. See the [motion guide](../Motion.md) for retargeting and the [development guide](../AGENTS.md) for regenerating clips.

## First-person combat

![Duel with Veyra on the landing deck](duel.jpg)

Choose your crystal and select **Fight**. You can also enter from the bench. An incomplete hilt is fitted temporarily so your assembly progress is preserved. Your actual parts, wear, finishes, colour, blade length and sound settings carry into combat.

**Crossfire** puts three waves of the Ash Guard on the landing deck. Their single shots turn into two- and three-shot bursts. Keep the reticle on the guard as they strafe. Aim for the head for a stronger sidearm hit. Regular blocks send a bolt along your aim. Time a guard just before impact for a stronger return that follows the shooter. Watch for the red muzzle flash and incoming bolt. Side steps and dodges can make a shot miss.

**Blade duel** pits you against Veyra. Her attack sequences build from two cuts to four. A quick parry opens a counterattack. Alternatively, press her guard until the narrow bar breaks, or push her off balance and advance. Watch your distance. Your first cuts can miss if you stay too far back. She can retreat after two counters. Her blade turns violet against a red player blade for contrast.

**Veteran** shortens the parry window from 310 to 185 milliseconds. Opponents deal more damage, apply more pressure and have more health. Read their stance and weapon movement without the timing prompts.

| Input | Action |
| --- | --- |
| WASD | Advance, retreat or circle the opponent |
| Mouse or arrow keys | Aim |
| Drag | Cut along the stroke |
| Click or Space | Attack through the reticle |
| Hold Shift or right mouse button | Raise the two-handed guard |
| Q with optional A or D | Dodge |
| E | Fire the sidearm in Crossfire |
| F | Push the opponent away |
| T | Throw the saber and recall it automatically |
| I | Retract or ignite |
| Esc | Pause or resume during a fight, or return to the bench from mode selection |

The **Vitality** bar tracks damage. Cutting, dodging and blocking cost guard energy. Lower your weapon between attacks to recover it faster. The game pauses when the window loses focus. **Practice** keeps the original training remote and free-swing room available.

## Motion and graphics

The practice arms and the duellist use the same set of authored movements. Forms uses procedural poses, inverse kinematics for the limbs, swept blade tests, timed defensive windows and contact-directed weapon alignment. It is a desktop game with assisted targeting. The camera, impact response and stagger use authored motion. It has no headset tracking, motion capture or full rigid-body physics.

The deck uses a planar reflection, a procedural sky with drifting particles, dynamic shadows and blade illumination. Bright flashes occur on hits. The system’s reduced motion setting softens camera movement and removes the blade trails. The HTML is large and the first entry into combat may briefly pause while shaders compile.


## Choose your stone

Choose a cut and colour first. The three Ashfall cuts change the mesh. The colour drives the crystal, blade, light spill and automatic recording selection. Choose **Begin assembly** to work by hand, or **Meditate** to assemble with the Force. The **Kyber** button reopens the picker. **Lore** opens the archive. A saved hilt can be resumed or changed here.

**Crimson** starts with an unbled crystal. Choose **Bleed the crystal**. Hold Space or press and hold **Channel rage**. Release inside the gold band. The three stages recall loss, anger and rage, with a shorter window each time. An early or late release makes you retry the current stage. Watch the red front advance through the facets. The room moves as resistance builds. **Room shake** disables that movement and starts off when your system requests reduced motion. The ritual also has bright light effects, moving fragments and impact sounds. Choose **Let go** to return to the picker.

After the third release the crystal is marked as bled. That flag is included in local saves and build JSON. Changing away from crimson or changing the cut starts a new bond. Previously saved red builds that lack a completed ritual prompt for one when loaded. White represents a previously healed stone.

The Gathering and colour responses draw on [Lucasfilm’s lightsaber guide](https://www.starwars.com/news/star-wars-inside-intel-lightsabers), the [Jedi Temple Guard entry](https://www.starwars.com/databank/jedi-temple-guard) and Wookieepedia’s [kyber crystal](https://starwars.fandom.com/wiki/Kyber_crystal) and [bleeding](https://starwars.fandom.com/wiki/Bleeding) articles. The exiles, ferries, three cuts, stages and timing rules are original Ashfall fiction.

## First-person practice

Choose **Practice** at the crystal picker or above the bench. The room and blade use your current bench, parts, finishes, crystal and length. An incomplete build is temporarily fitted for practice. Bench positions and assembly progress are preserved.

- Move the pointer or use the arrow keys to aim. Drag across the remote for a slash. Click, tap, press Space or use **Strike** for a cut through the reticle. Move with WASD.
- Hold Shift, the right mouse button or **Guard** when a bolt approaches. A deflection sends the shot back. Missing one resets the streak. The remote fires more often as the streak grows.
- **T** throws the blade and recalls it automatically. **I** retracts or ignites. **C** plays a test clash without awarding a hit.
- **R** or the remote button switches between training and free swing. **Esc** or **Bench** leaves practice and retracts the blade.

Contact uses a swept line along the blade and a spherical target. The remote is a practice aid with simplified deflection timing. The two-handed grip drives separate shoulder, elbow and wrist chains. Walking is confined to the practice area.

## On the bench

1. Drag each of the three loose parts onto its matching socket. From left to right on the default bench, the focusing lens sits in the neck, the kyber crystal in the chamber, and the cell under the grip. Release when the socket turns green. Alternatively, select a part on the bench or bottom strip and press F. Select a fitted part and press F again to remove it.
2. Choose **Fit hilt** after all three internal parts are seated. Fit the six exterior pieces in any order. The driver can fit the emitter and switch, the wrench the neck and pommel, the pliers the chamber and the hammer the grip. Drag a tool to a lit socket. The gauge tracks all nine steps. Click the inspection lamp to switch it on or off.
3. Press I or use the switch to ignite or retract. Retract before removing parts. **Open core** lifts the shell out of view while keeping its current fittings. Fit hilt restores it. **Reset** lays everything out again. You can undo a reset.
4. In **Customise**, explore three cuts of kyber, three cells and three lenses in Core. The two optional power crystals and the emitter insert are menu settings. Choose the colour of the main crystal and blade under Blade. The cards use fixed studio previews. The scene shows your actual colour and wear settings.
5. Open the name in the header for presets. **The Solstice** uses all six new silver, gold and black sections. Any can be mixed with the Fourth Mark. Mass and handling figures are fictional catalogue values.

Drag empty space to orbit, right-drag to pan and scroll to zoom. In Explore use WASD to move, Q and E to change height and drag to look. Esc returns to the bench. A tool or loose part turns 15 degrees with R, or in the other direction with Shift-R. Leave room to land it. The workbench uses guided placement. Furniture and decorative hardware are fixed.

## Meditation and Force assembly

Open **Meditate** and select **Focus**. Use the mouse anywhere over the scene, the arrow keys or WASD to bring the diamond into the small inner circle. On a touchscreen, drag to steer. Keep making small corrections while the blue ring fills. When it turns gold, tap Space, click in the scene or tap the pulse button. Holding Space does not repeat pulses.

First complete three breaths. The camera pulls back from the crystal and the same input guides one part at a time. Keep the diamond inside the smaller gauge below the hilt and pulse to lock. A short wobble pauses progress. More than 0.42 seconds outside the circle or missing the gold window sends only the current piece back. An early tap drains a little charge. Each successive pulse window gets shorter, from 1.28 seconds to about 0.86 seconds.

**Guided** is the calmer alternative. Hold the crystal, button or Space until the ring turns gold. Release, rest and repeat for three breaths. Hold to assemble. Release to pause. The movement continues gently while suspended.

Switching modes restarts the exercise. Esc or **Return to bench** cancels. If the window loses focus during Focus mode, tap Space to resume. The ritual uses a temporary exploded layout of your selected parts, even when you start with a partial hilt. Completing the ritual applies all nine fittings in one undoable edit. Ignition is manual. Everything responds to game input. There is no microphone, camera or biometric tracking.

### How the pieces fit

The three inserts turn horizontal and descend between contacts on the open rail. The chamber enters from the emitter end, the grip from the pommel end, then the switch and neck slide on from the front. The pommel and emitter close the ends. Each outer piece aligns with the rail before the sliding stroke. A short turn seats the joint. The 16 interchangeable sleeves have 28 mm clear bores. This is animated guided fitting for the fictional hilt, with no general rigid-body simulation. The manual bench still allows fitting in any order.

## Sound

The sliders beside the speaker open **Workshop audio**. Auto selects a recording family for your colour, switches between light and heavy swings, accents motion with a more intense hum and rotates through three impacts. Colours that lack dedicated clips share a family. Choose an individual recording from the menu to override it. Use **Play** to audition, **Save WAV** to export or **Reset** to restore Auto. Pick a specific impact before export if you want a particular take.

The supplied videoplayback.mp4 provided seven ignition and shutdown pairs, seven swings, three impacts, a throw, a return, a deflection and six pairs of normal and intense idle loops. The caption groups are indexed in data/takes.json, with source times in seconds. The one-shots have silence trimming, short edge fades and level adjustments. The idle recordings use a 4.75-second excerpt per caption, crossfaded over 250 ms for 4.5-second loops. The files in data/takes are stereo 16-bit PCM at 44.1 kHz. The [audio index](../data/takes.json) lists all 39 recordings. The blade recordings are for this private project. No external media service is required.

**Import** assigns an audio clip up to 14 MB and 60 seconds. Imported sound and take overrides stay in the current tab until reset or reload. They are never uploaded or included in saved builds. Meditation, Force and mechanical cues continue to use local Web Audio synthesis unless overridden. New shot, footstep and impact layers are synthesised in the browser.

### References

- [Lightsaber assembly by Zola](https://www.youtube.com/watch?v=hT0QBrRnTK8) informed the open cage and the order of the sliding outer sections. [Phorge's assembly](https://www.youtube.com/watch?v=vuMDJvaPKQM) and [the construction sequence](https://www.youtube.com/watch?v=ENikSZMTsGg) were additional visual references.
- [Sean Marino's Old Republic study](https://marino.artstation.com/projects/9m2RlR) and the supplied reference image informed the Solstice's metal finishes, hood and grip. The geometry and surface maps are procedural.

## Saves and export

Save build keeps a named copy in the current browser when storage is available. Download JSON for a portable backup of the design, scene and loose parts. Open the build name and choose Open build file to restore it. Previous JSON builds with exterior parts already seated load with the core fitted. Camera position, meditation progress and imported audio are excluded.

The GLB option exports a complete hilt with nine part nodes and Ignite and Retract clips. The blade starts retracted. The live crystal shader, light spill, temporary bench jig, tools, room and audio belong to the workshop. The camera icon exports a PNG.
