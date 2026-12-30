# Stylized 3D prompt

Use this prompt to rebuild Malia: Collecting Little Pieces as a small 3D game in the same handmade, painted style as the current 2D game.

```text
You are building a small, charming 3D version of an existing 2D browser platformer. Keep the same game, the same mood, and the same handmade look. Do not turn this into a huge open world, a realistic sim, or a generic fantasy RPG.

PROJECT
Title: Malia: Collecting Little Pieces
Slogan: There's a little bit of everywhere growing inside of me
Credit: Song / Game by Mr. Robot
Audience: a warm, personal gift game for Malia, age 14
Tone: gentle, bright, a little adventurous, never grim or scary
Format: short side-scrolling 3D platformer, playable from start to finish in a few minutes
Tools: use Blender for models, materials, and look-dev; use Unreal Engine for the playable scene, lighting, camera, and gameplay. If a tool cannot do a step, keep the same design and finish it in the other tool.

CORE IDEA
Malia walks from left to right through three places that live inside her: a Hawaiian shore, a Tokyo night, and the Welsh hills. She collects little keepsakes: hearts, notes, and letters. At the end she meets a red dragon, rides away, and the game closes on her name.

Keep the world compact. Three connected biomes on one path is enough. No extra continents, no combat campaign, no inventory menus.

AESTHETIC
Match the original 2D game: flat, painted, storybook color, not photoreal.
- Soft daylight or night color, simple shapes, readable silhouettes
- Handmade surfaces are welcome: sand grain, palm bark rings, water ripples, cloth weave, hair strands
- Avoid gritty PBR realism, heavy dirt, horror lighting, or anime-combat VFX
- Characters are cute and slightly stylized, with clean color blocks
- Animation can be simple, but hair, limbs, water, palms, fog, and background traffic should feel alive

Color anchors:
- Hawaii sky: #4eb6e0 to #b7e8ef, sand #e2c48a, grass #34a868, water teal
- Tokyo: deep night #12182e to #3a2a58, glowing windows, neon-soft city light
- Wales: cool grey-green sky #6d7f8c to #c5d0c4, wet hills, white valley fog
- Malia shirt green #3faf62, hair blonde with shade variation, skin warm
- UI cream text on dark translucent panels
- Font feeling: Trebuchet MS or a similar friendly sans

MALIA
A 14-year-old girl, blonde with lighter and darker blonde variation.
She wears a green shirt and bright/white bottoms, and she is barefoot.
She holds a small handheld game or phone in one hand; the hand sits at the center of the device.
Show her in side view as a platformer hero, but as a real 3D character.
Hair covers the back of the head. Hair and limbs move; the body stays readable and not rubbery.
When she walks right, the front arm and torso must read correctly in profile. Do not reverse her body.
She faces the direction she walks, including walking left.

WORLD AND CAMERA
Side-scrolling 3D: the path runs left to right, with a little depth.
Camera follows from the side, slightly behind and above, so platforms and gaps stay readable.
The world is one continuous journey:
1. Hawaiian shore
2. Tokyo night
3. Welsh hills
Biome changes should fade, not pop. Water sinks away into the city. A city street appears at the bottom of Tokyo. In Wales, white fog rises to the old water line.

HAWAII
Sunny beach, palms that sway, turquoise water in front of the shore, small sailboat, birds, clouds, sun.
Background windsurfers or wave surfers ride the water, like moving scenery.
Platforms are sandy ground and floating beach platforms.
NPCs wear flower leis that are large enough to cover about half the torso.
HUD place name: Hawaiian shore · Aloha

A small ice-cream event happens a few platforms in, not on the first screen:
- A bucket of ice cream sits on a clear platform with no other NPCs or keepsakes
- Two pickle spies stand by it
- When the left pickle is fully visible, he says: I'm Pickle Rick
- When Malia passes them, the right pickle says: Let's steal this. Go go!
- They lift the bucket with a short animation, wait briefly, then run away

TOKYO
Night city, tall buildings that fade in and out with the biome, moon and stars, a train passing behind/through the skyline, cute small Asian cars or carriers on the street below.
Platforms are rooftops. Some platforms are piano-key platforms.
NPCs hold glowsticks.
HUD place name: Tokyo night · Kon'nichiwa

Bomb event:
- On the rooftop after the first piano, a bomb larger than Malia blocks the path
- No other NPCs or keepsakes share that platform
- Standing on the platform shows a shaky DEFUSE button in front of everything else
- The button relocates around the bomb 10 times
- The bomb counts down from 10 with large numbers
- If the timer fails, Malia falls/resets like a missed jump, and the bomb resets
- When defused, the bomb stays, shows SAFE, stops sparking, and no longer blocks the path

WALES
Rainy green hills, standing stones, moving thin stone platforms, white valley fog with a wave motion, no dashed fog lines.
Background has a fantasy/medieval feeling: small armies or knights fighting in the distance. No treasure chest, sword, shield, or tiny dragon props.
Thin platforms move back/forth or up/down in fixed paths. Malia and keepsakes ride them.
NPCs wear a knight helm or a hero cape.
HUD place name: Welsh hills · Cariad

KEEPSAKES AND NPCS
Collectibles bob gently: hearts, musical notes, letters.
NPCs stand still and speak short remarks, never questions.
Speech bubbles are cream, dark text, and hide when they would touch the screen edge.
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

ENDING
A red dragon sits at the far end of the last Welsh platform. Malia must get close before the ending starts.
The dragon rises, flies right, then recedes into the distance and fades.
Malia rides with the dragon.
The song fades out with the outro fade. The screen fades almost to black, slightly transparent, not a hard cut.
Then MALIA fades in with the same title styling, plus:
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

AUDIO
Use the original song Collecting Little Pieces.
Music begins only after the player starts.
Mute toggle with M.

DELIVERABLES
1. A short style sheet: Malia turnaround, biome color keys, dragon, UI
2. Blender blockout of the three biomes and hero props
3. A playable Unreal slice of the full path, even if some props stay simple
4. Title, HUD, speech bubbles, bomb defuse, ice-cream event, dragon ending
5. A few stills: Hawaii shore, Tokyo night, Welsh hills, dragon ending

SUCCESS CRITERIA
Someone who played the 2D game should recognize Malia, the three places, the keepsakes, the pickle theft, the bomb, the moving Welsh stones, and the dragon goodbye. The result should feel like the same small handmade game, now standing in 3D space.
```
