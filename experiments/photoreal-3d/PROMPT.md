# Photoreal 3D prompt

Use this prompt to rebuild Malia: Collecting Little Pieces as a small photoreal 3D game: a real character model, real-world places, and natural lighting. Keep the same story and path as the 2D game.

```text
You are building a small photoreal 3D version of an existing 2D browser platformer. Keep the same game, story beats, and three-place journey. Change the look: this version should feel like a real filmed world with a real character, not a painted storybook.

PROJECT
Title: Malia: Collecting Little Pieces
Slogan: There's a little bit of everywhere growing inside of me
Credit: Song / Game by Mr. Robot
Audience: a warm, personal gift game for Malia, age 14
Tone: gentle, bright, a little adventurous, never grim, sexualized, or scary
Format: short side-scrolling 3D platformer, playable from start to finish in a few minutes
Tools: use a real character pipeline such as MetaHuman, Character Creator, or an equivalent Blender/Unreal character workflow. Use Blender for environment kitbash, cleanup, and look-dev. Use Unreal Engine for lighting, camera, materials, and gameplay. If a tool cannot do a step, keep the same design and finish it in the other tool.

CORE IDEA
Malia walks from left to right through three real places: a Hawaiian shore, a Tokyo night, and the Welsh hills. She collects little keepsakes: hearts, notes, and letters. At the end she meets a red dragon, rides away, and the game closes on her name.

Keep the world compact. Three connected biomes on one path is enough. No extra continents, no combat campaign, no inventory menus. Photoreal does not mean open world.

AESTHETIC
This is the photoreal experiment. Aim for believable people, places, cloth, hair, water, and light.
- Real-world scale, natural materials, physically based lighting
- Hawaii: sun, wet sand, clear shallow water, palm shadows, humid air
- Tokyo: night streets, practical city lights, wet reflections, distant traffic
- Wales: overcast rain, wet grass and stone, valley mist, soft grey-green light
- Skin, hair, and cloth should look like a modern game character, not plastic or porcelain
- Lighting should feel photographed: key light from sun or moon, bounce from sky and ground, contact shadows
- Avoid horror grading, beauty-filter skin, fashion-editorial posing, or combat VFX spectacle
- The dragon may stay slightly mythic, but it should still sit in the same real light as the hills

MALIA
Create an actual 3D character model of Malia, age 14.
She is a teenage girl, not a child and not an adult fashion model.
Blonde hair with lighter and darker blonde variation.
Green shirt, bright/white bottoms, barefoot.
She holds a small handheld game or phone in one hand; the hand sits at the center of the device.
Use a production character workflow: body, face, hair cards or groom, cloth, and a game-ready rig.
Idle, walk, run, jump, fall, land, and sit/ride animations are required.
Hair and cloth should move. Keep the performance natural and age-appropriate.
She faces the direction she walks, including walking left.
When she walks right, the front arm, torso, and silhouette must read correctly in profile.

WORLD AND CAMERA
Side-scrolling 3D: the path runs left to right, with a little depth.
Camera follows from the side, slightly behind and above, so platforms and gaps stay readable.
Use real camera behavior: gentle follow, slight lag, no wild handheld shake.
The world is one continuous journey:
1. Hawaiian shore
2. Tokyo night
3. Welsh hills
Biome changes should blend through light, weather, and terrain, not hard cuts.
Water gives way to a city street. In Wales, mist fills the valley.

HAWAII
A real sunny beach: sand, palms, shoreline water, distant sailboat, birds, bright sky.
Background surfers can appear far out on the water.
Platforms can be beach rock, driftwood, low walls, or stylized-but-real ledges that still read as a platformer path.
NPCs look like real people in beach clothes, with flower leis.
HUD place name: Hawaiian shore · Aloha

A small ice-cream event happens a few platforms in, not on the first screen:
- A bucket of ice cream sits on a clear platform with no other NPCs or keepsakes
- Two pickle-costumed or pickle-masked figures stand by it, playful rather than grotesque
- When the left figure is fully visible, he says: I'm Pickle Rick
- When Malia passes them, the right figure says: Let's steal this. Go go!
- They lift the bucket with a short animation, wait briefly, then run away

TOKYO
A real night city: rooftops, lit windows, moon, distant train, small cars or kei trucks on the street below.
Platforms are rooftops, ledges, and piano-key platforms that still feel physical.
NPCs wear casual night clothes and hold glowsticks.
HUD place name: Tokyo night · Kon'nichiwa

Bomb event:
- On the rooftop after the first piano, a bomb larger than Malia blocks the path
- No other NPCs or keepsakes share that platform
- Standing on the platform shows a shaky DEFUSE button in front of everything else
- The button relocates around the bomb 10 times
- The bomb counts down from 10 with large numbers
- If the timer fails, Malia falls/resets like a missed jump, and the bomb resets
- When defused, the bomb stays, shows SAFE, stops sparking, and no longer blocks the path
- Keep the bomb readable and game-like; do not turn this into a realistic explosion scene

WALES
Real wet hills, standing stones, rain, valley mist, moving stone platforms.
Background can suggest distant historical reenactment or festival knights, small in the landscape. No treasure chest, sword, shield, or tiny dragon props.
Thin platforms move back/forth or up/down in fixed paths. Malia and keepsakes ride them.
NPCs can wear a simple helm, cape, or hill-walking clothes with a heroic accent.
HUD place name: Welsh hills · Cariad

KEEPSAKES AND NPCS
Collectibles can be small physical objects with a soft glow: hearts, musical notes, letters.
NPCs stand still and speak short remarks, never questions.
Speech bubbles stay readable over the photoreal scene, and hide when they would touch the screen edge.
Use these lines:

Hawaii beach friends:
- Aloha, that sun is so nice!
- The waves look amazing today.
- This breeze is everything.
- Wauw, those palm trees!

Hawaii ukulele players:
- This sunshine is everything.
- Island vibes forever!
- The ocean is so pretty today.
- I could stay here all day.

Tokyo pianists:
- These keys feel like stars.
- Kon'nichiwa, love this night!
- The city lights are glowing.

Tokyo taiko players:
- That beat is everything!
- Tokyo nights are alive!
- Wauw, those drums are so cool.

Tokyo city friends:
- The lights are glowing!
- New friends everywhere!
- This night feels electric.

Wales singers:
- Cariad, what a pretty view!
- The hills look so peaceful.
- This rain feels kind of cozy.
- The mist makes everything soft.
- These old stones feel ancient.
- A little song for the valley.
- The grass shines after rain.
- I love this quiet hillside.
- Listen, the wind is humming.
- Every hill holds a story.

Wales mothers / guardians:
- Keep your head up.
- Keep your heart open.
- You'll figure out the way.
- Every little piece matters.
- The hills are rooting for you.
- Brave steps, one at a time.
- You carry so much light.
- Home is wherever you grow.
- Take the next stone gently.
- Your courage looks lovely.

GAMEPLAY
- Move left/right, jump gaps, land on platforms
- Falling off respawns at the last checkpoint
- Checkpoints exist in each biome
- Jump height must clear the Welsh platforms
- First and last Tokyo platforms are city rooftops, not sand
- Mobile: on-screen Jump on the left, arrows on the right; no text selection, no context menu, no blue highlight
- Desktop: arrows or A/D to move, W/Up/Space to jump, M to mute, R to restart after the ending
- Photoreal presentation must never make gaps, hazards, or the bomb hard to read

ENDING
A red dragon sits at the far end of the last Welsh platform. Malia must get close before the ending starts.
The dragon rises, flies right, then recedes into the distance and fades.
Malia rides with the dragon.
The song fades out with the outro fade. The screen fades almost to black, slightly transparent, not a hard cut.
Then MALIA fades in, plus:
- The world is getting bigger
- And so am I
- Malia found X of Y keepsakes
- Keep your head up, keep your heart open
- Press R or tap to travel again
- Song / Game by Mr. Robot
After the fade, the song starts again as credits music.

TITLE SCREEN
MALIA
Collecting Little Pieces
There's a little bit of everywhere growing inside of me
Press Enter, Space, or tap to start
Move with arrows or A D    Jump with W, Up, or Space    M mutes the song
No music before start.
The title can sit over a photoreal Hawaii vista, with Malia small in the landscape.

AUDIO
Use the original song Collecting Little Pieces.
Music begins only after the player starts.
Mute toggle with M.
Add light real-world ambience under the song: shore water, city night, rain and wind. Keep the song primary.

DELIVERABLES
1. A character sheet for the photoreal Malia model: face, hair, outfit, barefoot, handheld game
2. Lighting keys for Hawaii day, Tokyo night, and Wales rain
3. Blender or Unreal blockout of the three biomes at real-world scale
4. A playable Unreal slice of the full path
5. Title, HUD, speech bubbles, bomb defuse, ice-cream event, dragon ending
6. A few stills: Hawaii shore, Tokyo night, Welsh hills, dragon ending

SUCCESS CRITERIA
Someone who played the 2D game should still recognize the journey, the keepsakes, the pickle theft, the bomb, the moving Welsh stones, and the dragon goodbye. The difference is the look: Malia is a real 3D character, the places feel photographed, and the light behaves like the real world.
```
