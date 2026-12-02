import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Story from './models/Story.js';
import StoryNode from './models/StoryNode.js';
import { recalculateCanon } from './utils/canon.js';

dotenv.config();

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Story.deleteMany({}),
    StoryNode.deleteMany({}),
  ]);

  const [carlos, rubin, nanzib] = await User.insertMany([
    { username: 'carlos_a', email: 'carlos@forklore.dev', passwordHash: 'placeholder_hash' },
    { username: 'rubin_k', email: 'rubin@forklore.dev', passwordHash: 'placeholder_hash' },
    { username: 'nanzib_c', email: 'nanzib@forklore.dev', passwordHash: 'placeholder_hash' },
  ]);

  const story = await Story.create({
    title: 'The Signal at Sector 4',
    genre: 'Sci-Fi',
    summary:
      'An orbital salvage engineer intercepts a century-old distress ping from a decommissioned research station.',
    authorId: carlos._id,
  });

  const rootNode = await StoryNode.create({
    storyId: story._id,
    parentId: null,
    authorId: carlos._id,
    title: 'The Vault Door',
    choicePrompt: '',
    content: [
      'The heavy hydraulic doors didn’t simply open; they groaned under the weight of an abandoned century, venting pressurized cold air and radioactive dust into the corridor. Jesse raised his scanner with one gloved hand, the green cathode-ray glow reflecting sharply across the corroded steel bulkhead.',
      'Beyond the threshold lay two corridors diverging at a sharp angle. To the left, a grated metal catwalk sloped down into the humming auxiliary sub-reactor. To the right, a secured blast door stood half-sealed, its manual override terminal flashing an amber diagnostic loop. Somewhere down the line, a circuit relay clicked, and the station’s emergency siren began to pulse faintly.',
    ].join('\n\n'),
    depth: 1,
    netScore: 42,
    isCanon: true,
    isEnding: false,
  });

  story.rootNodeId = rootNode._id;
  await story.save();

  const node2a = await StoryNode.create({
    storyId: story._id,
    parentId: rootNode._id,
    authorId: rubin._id,
    title: 'Below the Catwalk',
    choicePrompt: 'Force open the reactor maintenance shaft.',
    content: [
      'Jesse dropped down toward the drainage catwalk, wedging his crowbar into the secondary pressure seals while the alarm tone pitched higher. With a sharp metallic snap, the hatch gave way, revealing a vertical maintenance shaft bathed in cold blue Cherenkov light.',
      'Halfway down the ladder, his scanner locked onto a steady rhythmic pulse—not a beacon, but a biological heartbeat signature echoing from the cooling basin below.',
    ].join('\n\n'),
    depth: 2,
    netScore: 38,
    isEnding: false,
  });

  await StoryNode.create({
    storyId: story._id,
    parentId: rootNode._id,
    authorId: nanzib._id,
    title: 'Hard Reboot',
    choicePrompt: 'Override the security terminal and risk a blackout.',
    content: [
      'The diagnostic keyboard sparked as Jesse spliced the two blue bypass wires, triggering a sharp cascade of breaker flips across the sector. For three seconds, the station fell into absolute silence and pitch darkness.',
      'Then the blast door hydraulics hissed—and something on the other side knocked twice.',
    ].join('\n\n'),
    depth: 2,
    netScore: 12,
    isEnding: false,
  });

  await StoryNode.create({
    storyId: story._id,
    parentId: node2a._id,
    authorId: nanzib._id,
    title: 'The Cooling Basin',
    choicePrompt: 'Descend to the cooling basin to investigate the heartbeat.',
    content: [
      'Jesse climbed down the last ten rungs and stepped onto the grated platform above the basin. Floating inside a cracked stasis cylinder was a single intact flight recorder—and strapped beside it, an emergency cryo-pod still running on auxiliary trickle power.',
      'He wiped the frost from the viewport, logged the coordinates to his suit drive, and initiated the extraction beacon. Whatever happened at Sector 4, someone had survived long enough to leave the truth behind.',
    ].join('\n\n'),
    depth: 3,
    netScore: 27,
    isEnding: true,
  });

  await StoryNode.create({
    storyId: story._id,
    parentId: node2a._id,
    authorId: carlos._id,
    title: 'Seal the Hatch',
    choicePrompt: 'Retreat up the ladder and seal the shaft behind you.',
    content: [
      'Trusting his instincts over curiosity, Jesse scrambled back up the rungs and slammed the heavy hatch shut. The magnetic lock engaged just as a deep thud reverberated through the steel floor beneath his boots.',
    ].join('\n\n'),
    depth: 3,
    netScore: 9,
    isEnding: false,
  });

  await recalculateCanon(story._id, rootNode._id);
  await recalculateCanon(story._id, node2a._id);

  console.log(`Seeded story ID: ${story._id}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});