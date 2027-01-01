export interface WaitAMinuteConnection {
  summary: string;
  evidence: string[];
}

export interface BuildLogEntry {
  id: string;
  date: string;
  title: string;
  body: string;
  done?: boolean;
  waitAMinute?: WaitAMinuteConnection;
  breakthrough?: boolean;
  images?: BuildLogImage[];
}

// The Build Log image column is 632 CSS px at most (318 at 390); the Turtle Cam frame is pixel art, so its larger copies are
// exact 2x and 4x pixel doubles, never resampled.
export const BUILD_IMG_SIZES = "(min-width: 768px) 632px, calc(100vw - 72px)";
const CAM_F09_SRCSET = "/terraria/cam/cam-f09.webp 344w, /terraria/cam/cam-f09-2x.webp 688w, /terraria/cam/cam-f09-4x.webp 1376w";

export interface BuildLogImage {
  src: string;
  alt: string;
  srcset?: string; // width descriptors, so wide screens get a sharp copy (12-28-2026)
  sizes?: string;
}

// Newest completed work first. The public asset runtime remains the primary WWW path;
// this Worker-side layer remains as a compatibility path if HTML is ever rendered
// through the Worker. Open inquiry belongs in Next Edge, not in completed entries.
export const BUILD_LOG_ENTRIES: BuildLogEntry[] = [
  {
    id: "2027-01-01-how-to-send-a-note",
    date: "Jan 01, 2027",
    title: "How to Send a Note",
    body: "The TurtleBlockAI Times has a mailbox. Send your notes, contributions, and questions to times@turtleblockai.com, and they come straight to the editor's desk.\n\nTell us what you built, what the Turtle surprised you with, or what you want to learn next. Volume 1 Number 1 is on its way, and your note could help shape the issues that follow.",
    done: true
  },
  {
    id: "2026-12-31-words-that-take-numbers",
    date: "Dec 31, 2026",
    title: "Words that take numbers, and a speed you pick",
    body: "On 12-31-2026 the Turtle learned two new things. Version 0.8.8 brings words that take numbers, and a speed you set yourself.\n\nTeach POLY once, and it makes every polygon. In chat, the TO line goes in quotes because it has a colon: /logo \"to poly :sides :size\", then /logo \"repeat :sides [fd :size rt 360 / :sides]\", then /logo end. Now /logo \"poly 6 5\" makes a hexagon, and /logo \"poly 5 8\" makes a pentagon. A number can be a sum, like RT 360 / 6. Give POLY one number and the Turtle tells you it needs two. The same word works in the Talk to the Turtle box and in a Book and Quill, where TO POLY :SIDES :SIZE needs no quotes.\n\nSPEED is a Turtle word now. Type /logo \"speed 1\" to watch each block land, /logo \"speed 5\" for a quick build, and 3 is the usual pace. Your speed lasts for your session. The change was tested offline and on the preview server, and it went live on the world in the afternoon.",
    done: true
  },
  {
    id: "2026-12-31-answers-in-your-words",
    date: "Dec 31, 2026",
    title: "The Turtle answers in your words",
    body: "On 12-31-2026 the Turtle learned to answer in the words you just typed. Version 0.8.6 brings three changes: the hints match what you type, /logo help is new, and new books open on a page that shows how to teach a word.\n\nSend Logo with /logo, and the tips come back as /logo lines, with numbers in quotes, like /logo \"fd 5\". After /logo end, the Turtle says \"I learned THING. Type /logo thing and watch.\" A word it does not know yet comes with a way to teach it: \"Teach me with /logo to jump.\" Type /logo words, and the Turtle points you to /words, which is a command of its own. The Talk to the Turtle box keeps its own words, so it still asks you to say END.\n\nType /logo help for four short lines, each one a line you can type. A new Book and Quill from /book opens on How to teach me a word, and your Logo starts on page 2. The Turtle skips its own page when it reads the book. The change was tested offline and on the preview server, and it went live on the world before noon.",
    done: true
  },
  {
    id: "2026-12-31-teach-from-chat-bar",
    date: "Dec 31, 2026",
    title: "Teach the Turtle from the chat bar",
    body: "On 12-31-2026 the Turtle learned to listen in the chat bar. Version 0.8.5 opens /logo to every player, so you can teach a word one line at a time, the way Logo first taught it: /logo to thing, then /logo \"repeat 4 [fd 10 rt 90]\", then /logo end, and then /logo thing to run it.\n\nEach line brings back the word so far, stacked one line each, and a cue above the hotbar shows the Turtle is listening. END saves the word and reads it back one move a line. A line with a number goes in quotes, because the game reads a bare number first and stops the line. A whole chain runs at once in quotes too, like /logo \"repeat 4 [fd 10 rt 90] pu fd 5 pd\". Every /logo line follows the same rules as the Talk to the Turtle box.\n\nAnd /turtle now tells you which version is running. The change was tested offline and on the preview server, and it went live on the world just after midnight.",
    done: true
  },
  {
    id: "2026-12-30-logo-line-by-line",
    date: "Dec 30, 2026",
    title: "Logo you can read line by line",
    body: "On 12-30-2026 Bryan asked to read Logo the way it was first written, top to bottom. Version 0.8.4 does that. Type /words and a word's name, like /words square, and the Turtle shows the word one move a line, numbered: TO SQUARE, then REPEAT 4, then FD 5 and RT 90 on lines of their own, then END. The Talk to the Turtle box opens with the same numbered lines above its field.\n\nHold a Book and Quill and type /words square book, and the Turtle writes the word into the book, one move a line, on a page of its own. Change a line in the book, crouch, and use it, and the Turtle learns the new version. Every word the Turtle learns now reads back the same way. The change was tested offline and on the preview server, and it went live on the world that night.",
    done: true
  },
  {
    id: "2026-12-30-turtle-wakes-up",
    date: "Dec 30, 2026",
    title: "The Turtle wakes up when you ask",
    body: "On 12-30-2026 Bryan walked ROAM on the live world with a real Minecraft client. The Turtle roamed its studio and built a sketch, then went still. A second /roam only answered that it was already roaming.\n\nHere is why. After each sketch, the Turtle rests for two minutes, and it rested quietly, so the pause looked like a stop.\n\nNow, in 0.8.3, the Turtle says when it is resting. A /roam during the rest wakes it at once with \"Back to roaming. I'm looking for my next idea.\" The rest also ends on time, even when nobody is nearby. The fix was tested offline and on the preview server, and it went live on the world the same afternoon.",
    done: true
  },
  {
    id: "2026-12-30-write-open-change-run",
    date: "Dec 30, 2026",
    title: "Write it, open it, change it, run it again",
    body: "On 12-30-2026 Bryan sat down at a real Minecraft client on the live world and taught the Turtle a new Logo word. He wrote a word named BOX in the Talk to the Turtle box, and the Turtle learned it. Then he typed /words box, and the scute window opened with the code for BOX inside. He changed the code, ran BOX again, and the Turtle built the new version.\n\nHe also taught the Turtle a tower word in one line: TO, the word's name, a REPEAT, and [REPEAT 4 [FD 25 RT 90] PU UP 1 PD], then END. Each pass draws a square and lifts the Turtle one block, so the squares stack into walls. The Turtle built level lime walls straight across a river. Then one CS, Logo's clear screen, took back his whole trail in one go.\n\nThat is the full Logo loop working inside the world: write a word, read it back, revise it, and run it again. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-28-turtle-cam-pause-and-sharper",
    date: "Dec 28, 2026",
    title: "The Turtle Cam gets a pause button",
    body: "On 12-28-2026 the Turtle Cam on Turtle Terraria got a pause button. It sits right under the reel and says what it does: Pause the Turtle Cam, then Play the Turtle Cam. It works with a tap, a click, or the keyboard. If your device asks for less motion, the reel holds still on one frame and the button steps aside.\n\nThe cam frame here on the Build Log is sharper too. Phones and high-resolution screens now get a copy drawn at two or four times the size, so every orange block keeps its clean edges.\n\nTurtle Terraria is also ready for the cam's first live footage. Until the shared world starts sending frames, the page keeps playing the practice footage from 12-27-2026, where every block and count is synthetic. Bryan approved both changes, and they were checked on a phone in the Facebook app and on a laptop, with motion on and with motion reduced. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-28-every-page-shares-a-card",
    date: "Dec 28, 2026",
    title: "Every page now shares a card",
    body: "On 12-28-2026 every page on the site got a share card. Eight pages had none: Research, the Research Library, Turtle Terraria, Terms, Discovery Quests, the Turtle Toolkit, Turtle Logo, and Turtle Builds. Now a link to any of them, posted in a chat, a feed, or a teachers' group, opens with the Turtle, the page's own title, and a line about what is there.\n\nThe card's alt text now describes the picture: a block-shelled turtle beside the TurtleBlockAI logo and the words Building, exploring, and thinking together. And the old address /build-log/ now goes straight to the Build Log at /build/.",
    done: true
  },
  {
    id: "2026-12-28-next-edge-can-the-world-write-it",
    date: "Dec 28, 2026",
    title: "A new Next Edge: can the world write the next edge?",
    body: "“let's challenge ourselves... have what we're building for the server also have an influence on how and what we build” Bryan Sanders, 12-27-2026\n\nOn 12-28-2026 the Build Log's Next Edge took up a new open question: can the world write the next edge? ROAM gave the Turtle its own studio and one firm rule, that a kid's block always wins. CLEAN brings back Logo's try, clear, and try again. Turtle Terraria was built to study exactly this kind of play, and the server now makes it. So the question asks what kids cleaning, undoing, trying again, taking back the Turtle's blocks, and leaving it alone long enough to get bored can tell the Turtle about what to build and ask next.\n\nThe answer stays at home on the server. Only counts would ever leave it, with small numbers shown as none, a few, or lots, and every name, word, and book stays where it was made. For now it is a design question: no play has been counted, and any new kind of count leaving the server waits on Bryan's yes. The Globe question from 12-16-2026, how the Turtle should build with players inside, retires as a research signal, and ROAM already answers much of it on the practice copy.",
    done: true
  },
  {
    id: "2026-12-27-type-logo-watch-it-build",
    date: "Dec 27, 2026",
    title: "Type Logo. Watch it build: the home page now starts with your own Logo line",
    body: "“I think the logo side by side with Minecraft structure is better.” Bryan Sanders, 12-27-2026\n\nThat evening Bryan named the goal plainly: getting kids to type Logo commands. So the home page now opens on a Logo line, repeat 4 [fd 70 rt 90], waiting for you to change a number or type your own. Every keystroke redraws two pictures: the Turtle's drawing in Logo, and the same shape laid out in Minecraft blocks. On a phone the two sit one above the other, and on a wider screen they sit side by side. A half-typed line gets a gentle nudge from the Turtle and keeps the last good drawing, and a tap on the blocks turns them so you can look around.\n\nWhen you like what you made, Take your Turtle into Minecraft opens Turtle Logo with your line ready to copy for the Turtle in the world. The old full-screen Draw room stepped aside so nothing covers the page, and Try It is now a plain page for talking with the Turtle, with a short glimpse of the Turtle Cam. What you type on the home page stays on your own device.\n\nBefore it went live, the new home page ran on a preview copy of the site. A walk on a phone screen, opened the way Facebook opens links, and on a laptop screen checked typing, both pictures, the trip into Minecraft, the menu, and the Try It page: 112 checks with no misses. Bryan said yes, and the same walk passed again on the live site. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-27-turtle-cam-first-footage",
    date: "Dec 27, 2026",
    title: "Turtle Cam: first footage from the practice copy",
    body: "At 4:27 PM on 12-27-2026, Bryan asked for a Turtle Cam, a way to watch the Turtle at work the way nature cams watch baby pandas and condors. That evening the practice copy of the world sent back its first footage: ten frames, one a minute, of the Turtle resting, wandering and looking, joining its spots, and building a mirror in its studio.\n\nThe cam is a drawing made from the Turtle's own state. It shows the Turtle and its own blocks, and only those. When the Turtle builds from a shape a kid drew in Logo, the cam blurs that sketch into soft tiles, so the kid's drawing stays the kid's. Whenever a kid is near the studio, the cam rests and says only that the Turtle has company.\n\nEvery block in every frame was checked against the world itself, and 9 of 10 frames matched exactly. The tenth caught the Turtle clearing room for a new sketch between two checks, a timing slip in the checking kit, and the kit is fixed for the next run. Every block and count in this footage is synthetic, from a practice world with only the Turtle on it. Bryan approved giving the cam the top of Turtle Terraria, and the first footage plays there now. The live cam comes once ROAM reaches the shared world.",
    done: true,
    images: [{ src: "/terraria/cam/cam-f09.webp", srcset: CAM_F09_SRCSET, sizes: BUILD_IMG_SIZES, alt: "Turtle Cam frame 9 of 10 from the practice copy: the Turtle wandering and looking beside its orange blocks, with its later sketches shown as soft square tiles." }]
  },
  {
    id: "2026-12-27-roam-a-kids-block-always-wins",
    date: "Dec 27, 2026",
    title: "ROAM: the Turtle wanders its own studio, and a kid's block always wins",
    body: "“Internal roaming turtle” started as an idea in Bryan's Idea Jar. Just after midnight on 12-27-2026, it became Turtle 0.8.2-roam, running on a practice copy of the world.\n\nROAM gives the Turtle a studio of its own in a corner of the hall, beside The Looby. There it wanders and lays orange wool as it goes. It keeps a gentle pace by rule, at most 30 blocks a minute, and it stays inside its studio walls. When it meets glass a player set down, or a roof someone built, it leaves them standing and works around them. When its ground isn't loaded yet, it waits. After a reload it picks up right where it was, with one Turtle and the same count of its own blocks. On the second walk of the practice copy, all 32 checks passed.\n\nThen a review found a gap. The Turtle checks its own blocks 100 at a time, so for up to about two minutes it could still claim an orange wool block a kid had just broken or placed in one of its cells. The rule here is simple: a kid's block always wins over the Turtle's. So now a kid's break or place hands that cell back to the kid the moment it happens. The fix and its new tests are written and passing. On the third walk of the practice copy, all 37 checks passed with no failures, and a second review passed it too. Next, a real player walks it with Bryan. Until then, the world players use stays on 0.8.0. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-27-clean-wipe-the-slate",
    date: "Dec 27, 2026",
    title: "CLEAN: one word to wipe your Turtle's slate and try again",
    body: "On 12-27-2026 Bryan came back from a talk with computer science people with an idea. The coding tool inside Minecraft Education has no clean button, so builds pile up, and kids lose the loop that makes Logo work: try it, clear the screen, and try again. CLEAN brings that loop back.\n\nThe spec is written and reviewed. Say CLEAN in the Talk box, and your Turtle takes back everything it drew for you since you arrived, then heads home. Grass and flowers under the trail come back too. A line like CLEAN REPEAT 6 [FD 5 RT 60] cleans first, then draws fresh. CLEAN reaches only your own Turtle's trail, so a friend's trail, ROAM's studio, and anything built by hand stay put. If you broke or placed a block in your Turtle's path, that block is yours now, and CLEAN leaves it. Then the Turtle tells you what it did: “Clean. I took back 84 blocks and I'm home. Try again!”\n\nThe Talk box already knows CS, Logo's word for clear screen, and CLEAN makes that word safer and easier to find. The spec names the three likeliest ways it could break, with a test for each. At 4:08 PM on 12-27-2026, Bryan made the two open calls. First, CLEAN gets no undo. CLEAN works the way CLEARSCREEN always has: your line is still there, so running it again is the undo. Second, your Turtle remembers its trail while the server runs, even if you leave and rejoin, and nothing is written to disk, so a reload or a restart clears it. The spec passed its review. The code comes after the race.",
    done: true
  },
  {
    id: "2026-12-27-classroom-list-in-motion",
    date: "Dec 27, 2026",
    title: "The classroom list goes into motion, and Bryan makes two teaching calls",
    body: "On 12-26-2026 Bryan asked for the whole classroom list to be mobilized: 71 pieces of getting TurtleBlockAI ready for a classroom. On 12-27-2026 the work kept rolling. The first question a learner hears after every build, “What happened when you tried it?”, now comes from Bryan's own teaching notebooks, in words a young reader can follow. The bridge build is outlined, a script is written for an adult dry run before any class tries it, and every draft got a line-by-line read. A plan for safe resets is drafted too, so a reset never rolls back over someone else's work.\n\nThen two calls went to Bryan, one word each.\n\nFirst, when has a learner built enough prisms? Here is a real puzzle from the Turtle's math: at one size, 358 different Logo outlines land on only 17 different block shapes. Bryan picked A. Enough means the learner explains, in their own words, why two different outlines land on the same blocks, then makes up a new pair that does it too.\n\nSecond, which build family comes next? Bryan picked A, a maze edited after someone walks it. You watch a friend find their way through your maze, then you change it. It asks a fresh question: what changes when someone else uses my design? The other two options, three criteria to revise toward and a terraced village around a shared path, wait for later.\n\nEverything here is a draft or an offline test, and it carries no student work or student data. As of midday, 26 of the 71 pieces were done, 25 were in review, 7 were open, and 13 were waiting on a decision or a first step.",
    done: true
  },
  {
    id: "2026-12-27-looby-and-hall-light-up",
    date: "Dec 27, 2026",
    title: "The Looby and the hall light up on the practice copy: 364 lights, every one in place",
    body: "Since Christmas, The Looby and the hall have been getting ready for company, on a practice copy of the world first.\n\nVersion 0.8.1 brings three things. A Turtle made of 14 blocks stands in The Looby and greets each player privately, once a day. A six-page welcome book waits on a lectern. And /layers lets a learner choose how many layers a taught word builds, from 1 to 25. On the practice copy, 0.8.1 started with no script errors, all seven slash commands answered, and The Looby built with all 36 signs in place. The walk for the greeter, the book, and /layers comes next.\n\nThen came the lights. Bryan's hall is 95 blocks by 71, too big to light from the floor edges alone. So the plan became one Logo word, EDGELIGHTS, that a kid can read and change, laid out in 23 ordinary REPEAT runs: 111 lights along the floor edges and in The Looby, plus 253 lamps hung over the hall floor, for 364 in all. On 12-27-2026 the Turtle walked all 23 rows, and a block check found a sea lantern in every one of the 364 planned spots. The same check caught 5 hanging lamps sitting right above floor-edge lights, where the plan keeps the space clear. The fix moves the hanging rows one block west, and a second walk will check it. Whether the hall keeps the hanging rows is Bryan's design call. The world players use is unchanged. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-26-fourth-discovery-quest-card",
    date: "Dec 26, 2026",
    title: "A fourth Discovery Quest card is on the drafting table",
    body: "On 12-20-2026 a fourth Discovery Quest card came up, built from what the Turtle has done lately. On 12-26-2026 it went onto the drafting table, where it now waits its turn.\n\nThe card follows the same three parts as the others. What we found shares one fact from this Build Log, with its date. Your turn is an open test a kid runs with Logo or their own feet, with at least one number to change. Add to the list asks what you bring back. The whole card stays under 120 words. The facts it can draw on include the Book of Words, the Triangle's 1,224 blocks, the slash commands, and The Looby.\n\nThe draft comes with two runners-up. A review confirms that the reward is the finding itself, never a chest or a shout-out, and every fact gets checked against this page before the card goes up.",
    done: false
  },
  {
    id: "2026-12-25-the-hall-gets-its-banner",
    date: "Dec 25, 2026",
    title: "The TURTLEBLOCKAI hall gets its banner, its lights, and the world spawn",
    body: "On Christmas night, 12-25-2026, Bryan built a great hall in TURTLEBLOCKAI and hung its banner. Across the back wall, a green pixel turtle walks above the name TURTLEBLOCKAI, and under it, in bright white letters, it says BY DR. BRYAN P. SANDERS. Right below the banner, a small glowing doorway waits.\n\nUp top, Bryan set two rows of light blocks into the ceiling, so the banner shines in the dark. Then he set the world spawn in the hall. That makes the hall home base, the spot players come back to.\n\nNext comes more light. The hall is big, and its floor and far corners are still dim. In Bryan's picture, a few night mobs wander in the shadows, and in Minecraft, mobs love dark places. The plan is a line of light blocks along the edges of the floor, where the walls meet the ground, so the whole hall glows from the floor to the ceiling.",
    done: true
  },
  {
    id: "2026-12-25-the-looby-is-open",
    date: "Dec 25, 2026",
    title: "The Looby is open: a room in the sky where every new player lands",
    body: "“Don't forget the lobby. Or as I like to call it The Looby!” Bryan Sanders, 12-25-2026\n\nOn Christmas afternoon the Turtle built The Looby in the world players use. It floats high in the sky over spawn, and every new player now lands right inside it.\n\nThe room is an octagon, eight walls joined by eight turns of 45. On the floor, a lime ring traces REPEAT 36 [FD 1 RT 10], the Turtle's own circle, and a glass ring overhead lets the sky in. The west wall is the Possible Possibles wall, with Things to Do and Things to Think About. The east wall holds the quest board with the three Discovery Quests. Bryan's opening line and the house rules sit beside the arch, a mailbox reminds you to tell a grown-up, and a sign in the middle says “Or do nothing in particular.” Three doors lead out into the world, plus a tunnel that says “Or make your own way out.”\n\nAll 36 signs went up with every word in place, and a check of the room found every piece where it belongs. Before the build, the world was saved and backed up while nobody was online. The Looby ran on a practice copy first, and the real build matched it exactly. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-25-christmas-day-book-and-front-door",
    date: "Dec 25, 2026",
    title: "Christmas Day: the Turtle reads your book, guards your build, and gets a front door",
    body: "“I want all of this!” Bryan Sanders, 12-25-2026, on slash commands and the Grief Guard\n\nChristmas Day started with the first real walk in the world players use. Bryan wrote two pages in a Book and Quill, FD 5 and RT 90, crouched, and used it. The Turtle answered “I read your book, then drew 5 blocks,” and stepped around blocks someone else had placed. That is the Book of Words: write a Logo program across the pages, hand it to your Turtle, and watch it build. The same walk showed the welcome card arriving too early, so now it waits until you start moving.\n\nVersion 0.6.2 fixed a small math wobble. The game rounds a turn a hair differently than a web browser does, so the Triangle laid a few extra blocks. Now every step direction rounds the same way, and the Triangle lays 1,224 blocks in the game and on this site alike. Climbing builds also slowed down on purpose, to about 4.5 seconds per layer, so you can watch a tower rise. Flat drawings stay quick. On this site, every build on Turtle Builds now has an Open it in Turtle Logo link, so you can read its code, change a number, and try it.\n\nThe Grief Guard went live in the afternoon. When blocks get broken, it can put them back. It remembers block changes for 7 days, then lets them go. Ask “what happened here?” and the Turtle tells you what changed, with no names. Creepers, fire, and TNT now leave blocks where they are.\n\nThen came slash commands, each one a door you open with one word. /polygon starts a polygon puzzle and offers a hint after three tries, /words shows the Turtle's words, /book hands you a Book of Words once a day, and /blocks opens the way to Code Builder.\n\nLast, Bryan asked for a real front door: “TurtleBlockAI by Dr. Bryan P. Sanders,” spelled out in blocks before you step into the world. The Block Gate entrance leads into The Looby, Bryan's name for the spawn lobby, with a Possible Possibles wall, a quest board, and doors out. Both are in the Turtle's code now and ready to build; on a practice copy, every checked block landed in place. Every piece of today ran on a practice copy of the world first and passed its checks before it reached players. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-25-the-turtle-listens-better",
    date: "Dec 25, 2026",
    title: "The Turtle listens better: FD 100 goes the distance, and everyday words stay everyday words",
    body: "On Christmas Eve night Bryan said \"crank on turtleblockAI,\" so the Turtle got a careful tune-up.\n\nA line-by-line read of the Turtle's Logo found six places it could trip. Saying an everyday word like \"up\" or \"back\" could make the Turtle move. A sentence that began with \"to\" could start recording a new word by accident. A word a learner taught it, like SQ2, could split into SQ and 2. UNDO could miscount, a very full notebook could forget its words, and one console build could stay silent.\n\nVersion 0.5.2 fixes all six. Now UP alone gets a friendly nudge: \"UP needs a number. Try UP 2.\" TO starts recording only when it gets a real name, and the Turtle says it is recording. CANCEL stops a recording, and so do five quiet minutes. Taught words stay whole, UNDO counts true, and a full notebook keeps every word it already has. The Turtle can also walk twice as far now, up to 128 blocks from you, so FD 100 goes the whole way and steps around anything someone else built.\n\nFollowing Bryan's new rule, \"Poke holes and strengthen before red team,\" every fix has a test that fails without it. Then 0.5.2 walked the practice world, and all 641 shape checks passed. The Globe also rebuilt there with every one of its 3,753 blocks in place. Bryan said yes, and 0.5.2 is now live in the world players use. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-24-festivus-night-straighter-trails",
    date: "Dec 24, 2026",
    title: "Festivus night: the Globe builds itself, the trails straighten out, and FD 100 waits its turn",
    body: "The Festivus Turtle Sprint ran until midnight on 12-23-2026, and the Turtle kept going after that.\n\nThe Globe came first. On a practice copy of the world, set apart from the one players use, the Turtle traced REPEAT 20 [FD 5 RT 18] into a twenty-sided theatre and raised it in 33 seconds: walls, three seating galleries, a stage, a roof, and an open yard. A block-by-block check found 3,753 of 3,753 blocks in place. Before it joins the shared world, the Globe and the Turtle need to stop answering the same command, so one build gives one Globe.\n\nThen Bryan field-tested Logo at the keyboard and sent back what he saw. FD 5 RT 72 wandered on a diagonal and piled blocks beside the Turtle, tall grass counted as someone else's work, a burst of Turtle thoughts arrived all at once, and “You already solved today's quest” said itself twice. Version 0.5.1 fixed all four. Each FD now steps one block per unit along the ground, REPEAT 5 [FD 6 RT 72] closes its pentagon on the square where it started, grass gives way to the trail, and the Turtle shares one thought every 10 minutes. It went live just after midnight on 12-24-2026.\n\nBryan wanted more room: “Yeah let's keep pushing FD100!” Version 0.5.2 stretches the Turtle's reach from 64 blocks to 128, so FD 100 runs the whole way. Then he set a new house rule: “Poke holes and strengthen before red team.” So 0.5.2 went to the practice world first, where FD 100 laid 100 blocks and stepped around a plank someone else had placed. Looking for holes turned up a real one, a rebuilt block that the Turtle could have covered, and that's fixed now. It waits for Bryan's yes before it goes live.\n\nBehind all of it stand a Logo command library, the turtle math for the Globe, the dome, and the tower, tests for every shape, and a set of short Logo programs written the way kids write them. Overnight testing of it all continues. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-23-logo-at-the-keyboard",
    date: "Dec 23, 2026",
    title: "Logo at the keyboard: tell your own Turtle where to walk",
    body: "“I want to be able to talk to turtle about logo here in Minecraft chat.” Bryan Sanders, 12-23-2026, standing in TURTLEBLOCKAI. Then: “for now we have it as command line like old school logo in game where the turtle or agent moves where you tell it in chat and you can build a stack of commands.”\n\nForty minutes later the Turtle takes Logo in the world. Hold the turtle scute, use it, and one plain box opens: Talk to the Turtle. Type FD 5 and your own Turtle appears in front of you and walks five blocks, laying a trail you can stand on. RT, LT, BK, PU, PD, SETPEN, UP, DOWN, REPEAT, and TO name ... END all work, with or without spaces. STACK starts an old-school program: every line comes back numbered, LIST shows it, DEL drops a line, and RUN plays the whole thing. Ask “turtle what does rt do?” and it answers like a coach: “RT turns me right. RT 90 is a corner. Four corners make a square.” Star and polygon questions get questions back.\n\nThe Turtle never lays a block over someone else's work, and each line stays small enough to watch. Typing straight into Minecraft chat still waits on a world setting, so for now the box is the keyboard. It ran on a copy of the world first, then went live. Next on the list: a Logo editor on this site that saves your program so the Turtle can build it in the world. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-23-the-turtle-talks-and-pays-out",
    date: "Dec 23, 2026",
    title: "The Turtle starts talking on its own, and the turtle chest pays out",
    body: "On 12-23-2026, during the Festivus Turtle Sprint, Bryan logged into TURTLEBLOCKAI and asked for the Turtle to speak up on a timer. Twelve minutes later it does. Every 10 minutes, while anyone is in the world, the Turtle shares one thought from the Possible Possibles and the Discovery Quests: “Build something no one asked for.” “Why do the turns always add up to 360?” “Or do nothing in particular. That counts too.” Fifteen lines rotate in order, nobody online means silence, and an operator can mute it.\n\nThe same night Bryan ran the daily quest end to end. He held the turtle scute, the Turtle knocked back with one question, and the right code opened the turtle chest: a Turtle's Egg “From the Turtle, for today's quest,” a book called Today's REPEAT with REPEAT 5 [FD 6 RT 72] and “Change one number. What happens?”, plus blocks to build with. He set the egg down in the grass. When he knocked again, the Turtle said what a good host says: “You already solved today's quest. See you tomorrow.”\n\nThe first try at the talk timer stalled the Turtle's script for about five minutes; a second change fixed it without restarting the world. Product remains v0.1.0.",
    done: true,
    images: [{"src": "/assets/builds/turtle-talk-chat.webp", "alt": "Chat in Minecraft Education reads: The Turtle now shares a thought every 10 minutes, over a grassy savanna"}, {"src": "/assets/builds/todays-repeat.webp", "alt": "Inventory tooltip for a book named Today's REPEAT: REPEAT 5 [FD 6 RT 72]. Change one number. What happens?"}, {"src": "/assets/builds/turtle-egg.webp", "alt": "Inventory tooltip for a Turtle's Egg: From the Turtle, for today's quest"}, {"src": "/assets/builds/turtle-egg-placed.webp", "alt": "A turtle egg set down in the grass while the Turtle says in chat: You already solved today's quest. See you tomorrow."}]
  },
  {
    id: "2026-12-23-phase2-turtle-in-the-world",
    date: "Dec 23, 2026",
    title: "Three ways to drive the Turtle, and the Globe built from inside the world",
    body: "“i envision the tool we built as a web interface to generate the code to actually live inside of a minecraft world itself.” Bryan Sanders, 12-16-2026, then: “possible possibles?! HAHAHAA”\n\nPhase 2 puts the Logo turtle inside TURTLEBLOCKAI as a real character that builds while players watch. Bryan named three ways to drive it: “the original idea of Papertian conception and then the minecraft version way that i have been writing about,” and then “the newest NLP AI way where we generate iterative designs based on iterative dialogue in our native human tongue but will primarily be English.” In practice that means typing Logo moves like REPEAT 20 [FD 5 RT 18], giving turtle math a footprint and a few numbers so it raises a hollow build you can walk into, or saying what you want in plain words and refining it. All three end in a turtle program a learner can read and change by hand. The Turtle Toolkit on the web designs the program, git delivers it, and the world builds it.\n\nThe first milestone is his question from 12-16-2026: “that new breakthrough from yesterday should be able to be inside a 3d world with us -- possible?” On 12-23-2026 a Festivus sprint started to answer it: the Turtle walks the twenty-sided footprint and raises the Globe's yard, galleries, stage, and door, block by block, with players inside. That build runs on a copy of the world first; nothing new runs in the live world yet. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-20-quest-4-same-speed-faster-road",
    date: "Dec 20, 2026",
    title: "Quest 4: Same speed, faster road",
    body: "“Yeah it's nice to tag people.” Bryan Sanders, 12-20-2026, on crediting where Quest 4 came from\n\nLate on 12-20-2026, Bryan shared a post by game animator Daniel Davis about the feel of speed. Game makers make a car feel faster without making it faster: road marks creep closer together, streaks stretch, and the road narrows. Your eyes count marks, not blocks. Bryan wanted it as an idea, a lesson, and a Turtle quest, and the quest went up on Discovery Quests that same night, with a link to the post on its card.\n\nQuest 4 asks you to play turtle and paint a dashed road where each gap is one block shorter than the last, from 8 down to 1, then walk it at one steady pace. Next, lay a road with every gap at 4 and walk that. Which one felt faster? The Turtle's version is MAKE \"GAP 8 REPEAT 8 [PD FD 1 PU FD :GAP MAKE \"GAP :GAP - 1]. Then add the road that fooled you most, and its numbers, to the list. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-20-discovery-quests",
    date: "Dec 20, 2026",
    title: "Quests become a list of things we found",
    body: "“Approved. Push ahead.” Bryan Sanders, 12-20-2026, on Discovery Quests v2\n\nThe daily quest page turned into Discovery Quests: a growing list of what Bryan discovered, and what turned up along the way, opened up for anyone to explore. Each quest says what we found, invites your turn, and asks you to add to the list. The first three are Find your home square, Twenty sides make a round room, and Building with the zombies in the yard. The turtle chest and the code of the day stay as fun, never as the point, so the finding stays the learner's own. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-19-lobby-and-shellphone",
    date: "Dec 19, 2026",
    title: "A Lobby for strangers and a Shellphone to call the Turtle",
    body: "“Very Bryan very turtle very Minecraft.” Bryan Sanders, 12-19-2026, on the room that greets a stranger when he is not online\n\nTURTLEBLOCKAI is getting a Lobby, the spawn room where a visitor from anywhere lands first. The Turtle knocks once on a first visit, then simply notices you after that. Doors stay in view from the landing. A wall beside the path holds the Possible Possibles, a growing list of things to do and things to think about, and one sign reads: Or do nothing in particular. A mailbox barrel takes notes that only Bryan and teachers open. The first sign carries his launch line: “Curious about my new TURTLEBLOCKAI server? Well, me too!” The empty room goes up first on a copy of the world, then Bryan walks through it and fills it.\n\nThat evening the Turtle got a phone. SHELLPHONE is Bryan's name for talking with the Turtle in a Discord thread, with the Logo trail and the structure it makes side by side, then saying go so a builder can send it to the server. In the world, the Shellphone is a turtle scute on a stand by the Lobby door: “Maybe the turtle scute is the shell phone as a special object.” A small status light comes first, one channel name that says whether the server is online and how many are playing, or resting. The Workshop Bay, with its math wall and ghost preview, is queued behind the talk work. All of this is design and building on copies; nothing new runs in the live world yet. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-12-19-turtle-talk-studio",
    date: "Dec 19, 2026",
    title: "Talking to the Turtle becomes a workshop for turtle math",
    body: "“What if in the TBAI server you could type function turtle talk and then have a convo with the turtle, and it could bring you into a room where we get our math tools visually that show a preview of the Minecraft structure, then make edits in talking to turtle and also adjusting the math, and then approving a build that then goes out to the world to use?” Bryan Sanders, Dec 19, 2026\n\nThat is the Turtle Talk Studio loop. A learner starts a talk with the Turtle. The Turtle asks first, then leads the way into a workshop room. The turtle math sits on the wall in plain view: REPEAT, side lengths, turning angles, floors, and scale, with the program written out and a walk-around preview of the structure in the middle. The learner edits by talking or by rewriting the numbers, and the preview updates either way. Wrong numbers stay until the learner fixes them, because the debugging is the learning. When it looks right, the learner says go, and the build goes out to a shared spot in the world for anyone to use and remix.\n\nTwo code jobs started the same morning. Turtle Ears turns plain English, or Logo a kid writes, into a labeled Turtle draft that shows its math, such as REPEAT 20 [FD 5 RT 18] with 360 / 20 = 18. Turtle Hears lets the Turtle read a name tag that a player renames and uses on it, then wait for go or no thanks. Both follow the rule set on Dec 18, 2026: no buttons, menus, or sliders, so the talk and the math stay the learner's own. Design and code in progress; nothing new runs in the world yet. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Bryan's frame is Harold and the Purple Crayon: the Turtle is the crayon, not the room. In the studio the learner draws the space into being with turtle math, and the Turtle draws alongside, so the room stays the learner's construction.",
      evidence: ["worldspec/TURTLE_CHARTER.md"]
    }
  },
  {
    id: "2026-12-16-turtle-first-night",
    date: "Dec 16, 2026",
    title: "The Turtle moves into the server and builds the Globe live",
    body: "“Curious about my new TURTLEBLOCKAI server? Well, me too! It’s already got me thinking beyond what I expect is possible and wondering about what I haven’t yet thought is possible.” Bryan Sanders, on the STEAMHAMLET Discord, Dec 16, 2026\n\nThe Turtle behavior pack went live on TURTLEBLOCKAI the evening of Dec 16, 2026. One slash command, /function turtle/hello, summons a baby turtle named Turtle beside the player. A wolf, a skeleton, a creeper, and a zombie went straight for it. The Turtle carries full resistance by design, so it rested in place and outlasted every attack. A second command, /function turtle/build_globe, set the Turtle building the Globe Theatre live, one fill every other game tick, with its progress in chat. By the time the walls closed, the night's mobs had wandered into the yard. Chat words such as !build come next; slash commands work today. One player so far; not learner-outcome evidence. Product remains v0.1.0.",
    done: true,
    breakthrough: true,
    waitAMinute: {
      summary: "Papert's turtle was a body a child could identify with: you play turtle to figure out what the turtle should do. Put that turtle inside a world with weather, night, and hostile mobs, and it becomes a character the learner looks after, which is a strong reason to come back and keep building.",
      evidence: ["research/d1-reconciliation/2026-09-24-mindstorms-physical-copies.json", "research/daily-build/2026-10-22-sunshine-pce.md"]
    },
    images: [{"src": "/assets/builds/turtle-wolf.webp", "alt": "A wolf noses at a small turtle labeled Turtle beside a dirt block in Minecraft Education"}, {"src": "/assets/builds/turtle-skeleton.webp", "alt": "A skeleton with a bow stands over the Turtle, arrows stuck in the grass around it"}, {"src": "/assets/builds/globe-rising.webp", "alt": "The Globe Theatre's twenty-sided walls rising in the rain at night"}, {"src": "/assets/builds/globe-mobs.webp", "alt": "The finished Globe Theatre seen from above, galleries ringing a yard where night mobs have wandered in"}]
  },
  {
    id: "2026-12-16-turtle-server-stays-on",
    date: "Dec 16, 2026",
    title: "The Turtle gets a Minecraft Education server that stays on",
    body: "Turtle now has its own persistent Minecraft Education dedicated server. TURTLEBLOCKAI launched Dec 16, 2026 on the RE/EDUCATION tenant, running on an Ubuntu Linux server in Los Angeles and registered through Microsoft's dedicated server tooling with an admin device-code sign-in. Broadcast and cross-tenant sharing are on, so the server appears in the Minecraft Education Servers list with no address to type. Turtle Builds, starting with the Globe Theatre, now have a home that stays on, beyond a single laptop world. Next: auto-start on reboot and nightly world backups. Bryan was the first player in that evening, once the server switched to its classic connection mode for the Mac client. One player so far; not learner-outcome evidence. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Turtle's research calls for a Persistent Computing Environment, where a world keeps its history between sessions. A server that stays on brings that persistence into Minecraft Education: a build a learner walks into today is still standing tomorrow, ready for the next revision.",
      evidence: ["worldspec/SESSION_STORAGE.md", "research/daily-build/2026-10-21-sunshine-pce.md"]
    }
  },
  {
    id: "2026-12-15-turtle-built-the-globe",
    date: "Dec 15, 2026",
    title: "A Logo turtle drawing becomes a Globe Theatre you can walk into",
    body: "A twenty-sided Logo footprint, REPEAT 20 [FD 5 RT 18], now generates a hollow, enterable Globe Theatre in Minecraft Education from one chat command. About 120 lines of MakeCode turn each FD into block coordinates (x by the side times the sine of the heading, z by the side times the cosine), shrink the footprint to open the yard, and stack it into three galleries: 468 fills and about 3,400 blocks in one run, with a groundlings' door, a stage, and the heavens. The turtle stays primary: Logo's math and art come first, and the build is inhabitable by default. Learners change five numbers; fourteen sides makes the Rose. A fellow Minecraft Education Ambassador's fast code-built monuments for her coding club gave a peer nudge on a shared problem: structure builds that hold kids who lack the attention for a massive build. Next: a plain-language conversation that leads into turtle math, then into the walkable build. Field-tested once in a disposable world; not learner-outcome evidence. Product remains v0.1.0.",
    done: true,
    breakthrough: true,
    waitAMinute: {
      summary: "Turtle is named for Papert's Logo turtle. The same REPEAT that draws a polygon now lays out a room a learner can stand in, so the drawing and the place share one piece of math.",
      evidence: ["worldspec/TURTLE_CHARTER.md"]
    },
    images: [{"src": "/assets/builds/globe-stage.webp", "alt": "BeardoBravo standing center stage inside the Globe Theatre built by code in Minecraft Education, galleries rising behind"}, {"src": "/assets/builds/globe-yard.webp", "alt": "The open yard of the twenty-sided Globe Theatre in Minecraft Education, with the stage, three gallery levels, and a thatched roof"}]
  },
  {
    id: "2026-10-31-refusal-scope-regression",
    date: "Oct 31, 2026",
    title: "A learner's “no” now has an exact object and scope in the regression suite",
    body: "The Oct. 22 refusal-object research is now executable as a Refusal Scope Envelope with a 16-case deterministic hostile suite and standing CI. Seven expected-valid cases preserve a local refusal, adjacent possibility, and explicit same-scope reopening; nine hostile cases reject task/purpose generalization, silent revival, silence-as-refusal, partial-uptake inflation, cross-scope carry, machine-authored refusal, raw-dialogue copying, and collection expansion. This is research/evaluation infrastructure, not deployed learner memory or learner-outcome evidence. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Interaction Capture already treats rejection, correction, revision, and ambiguity as different evidence, while Initiative Authority treats quieting as scoped authority. Refusal Scope connects them: negative evidence has provenance and an object; it is not a personality trait or global instruction unless the learner makes it one.",
      evidence: ["worldspec/INTERACTION_CAPTURE.md", "research/daily-build/2026-10-22-sunshine-pce.md", "worldspec/schema/initiative-authority-envelope.schema.json", "worldspec/tests/refusal-scope-envelope-cases.json"]
    }
  },
  {
    id: "2026-10-27-publication-predecessor-guard",
    date: "Oct 27, 2026",
    title: "Next Edge cannot quietly follow yesterday's Build Log",
    body: "The publication-state validator now rejects a Next Edge that points to an older completed entry instead of the newest completed Build Log entry. This bounded regression closes a repository-level authority gap: an existing historical pointer is not automatically the current horizon. The canonical horizon and direct-asset fallback were reconciled, and the check was added to standing validation. Research and system testing, not learner-outcome evidence. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "A stale but valid historical pointer resembles Turtle remembering a learner's old purpose: persistence does not authorize putting that purpose back in charge. This is a testable governance analogy, not proof of a new learning construct.",
      evidence: ["scripts/validate-publication-state.mjs", "research/daily-build/2026-10-22-sunshine-pce.md", "worldspec/schema/initiative-authority-envelope.schema.json", "research/daily-build/2026-10-27.md"]
    }
  },
  {
    id: "2026-10-22-pce-refusal-object-scope",
    date: "Oct 22, 2026",
    title: "A refusal of wording is not a refusal of inquiry",
    body: "A bounded authorized source pass compared Papert (1972) and Sanders (2023) and recorded why a learner rejecting one proposed wording, nudge, or suggestion must not be silently treated as rejecting a task, purpose, or future collaboration. A local synthetic test reported 16 expected cases under its own uncommitted validator; no deployed refusal-scope enforcement or learning outcomes were demonstrated. The original source and later PCE inference remain distinct. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-10-21-pce-closure-and-return",
    date: "Oct 21, 2026",
    title: "Sunshine inquiry closure separates possibility from obligation",
    body: "A bounded PCE corpus pass reread Sanders's Possible Possibles and the co-active emergence draft. An open possibility space must still permit learner-authored completion: preserved artifacts do not automatically confer authority to revive a retired educational purpose. A local 15-case synthetic research fixture matched five expected-valid and ten hostile examples under its own validator; this is not a deployed safeguard or learner-outcome evidence. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The possibility of more is not the requirement for more. Turtle can keep a return path open without demanding that someone return.",
      evidence: ["research/daily-build/2026-10-21-sunshine-pce.md", "research/fixtures/2026-10-21-inquiry-closure-cases.json", "worldspec/schema/initiative-authority-envelope.schema.json"]
    }
  },
  {
    id: "2026-10-19-pce-elicitation-provenance",
    date: "Oct 19, 2026",
    title: "PCE research distinguishes learner evidence from designed opportunity",
    body: "A bounded Sunshine Machine research pass cross-read Foster et al. (2018) on possible selves and designed role-play with McKnight et al. (2016) on digital feedback, collaboration, and differentiated pedagogy. The provisional result is that participation elicited by an environment cannot independently establish a stable learner identity or standing purpose. This records conceptual scholarship, not a tested learner-profile safeguard or product feature. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Who helped make the question and the available choices? A machine's later memory of a learner's answer should not erase the machine's or institution's part in producing that answer.",
      evidence: ["research/daily-build/2026-10-19-sunshine-pce.md", "worldspec/INTERACTION_CAPTURE.md", "worldspec/schema/plural-foreground-envelope.schema.json"]
    }
  },
  {
    id: "2026-10-18-pce-social-navigation-scope",
    date: "Oct 18, 2026",
    title: "PCE research separates social navigation from social permission",
    body: "A bounded Sunshine Machine corpus pass cross-read Dillenbourg et al. (2002) with Chou and Liu (2005). Virtual learning environments already offer shared traces and learner control within courses; neither property authorizes later individualized machine inference from group history. The source comparison and unresolved method discrepancy are recorded as research, not learner-outcome evidence or a new product feature. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "A group can preserve a useful conversation without granting a computational participant the right to turn every contributor into a continuing personal interpretation.",
      evidence: ["research/daily-build/2026-10-18-sunshine-pce.md", "worldspec/INTERACTION_CAPTURE.md", "worldspec/schema/selective-attention-envelope.schema.json"]
    }
  },
  {
    id: "2026-10-16-pce-question-origin",
    date: "Oct 16, 2026",
    title: "Remember whose question opened the inquiry",
    body: "A bounded authorized source comparison reread Sanders on purposeful play and Strobel and Tillberg-Webb on critical instructional-technology aims. Turtle's future memory must distinguish a question it introduced from a learner-authored question; original authorship does not prevent later learner adoption. This is a conceptual provenance question, not verified runtime or learner-effect evidence. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-10-14-pce-finish-lesson-open-question",
    date: "Oct 14, 2026",
    title: "PCE research separates fading help from revising the aim",
    body: "A bounded Sunshine Machine / Persistent Computing Environment corpus pass cross-read Skinner with Dewey to distinguish completing a legitimate instructional task from granting that task ongoing authority over the learner’s inquiry. The working result is that fading assistance is not the same as revising the aim, and local mastery can support open inquiry. This is conceptual research synthesis, not learner-outcome evidence, and the canonical essay remains human-owned. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The implementation question now moves beyond nudge depth: Turtle should be able to finish an authorized lesson without treating that lesson as authority to finish the learner’s larger question.",
      evidence: ["research/daily-build/2026-10-14-sunshine-pce.md", "worldspec/INTERACTION_CAPTURE.md", "worldspec/schema/initiative-authority-envelope.schema.json"]
    }
  },
  {
    id: "2026-10-08-publication-reconciliation",
    date: "Oct 8, 2026",
    title: "Publication drift is made explicit instead of silently looking current",
    body: "A repository reconciliation pass classified completed main milestones separately from unmerged research and recorded the Build Log and Next Edge publication gaps with canonical pointers. It preserved the distinction between code existing somewhere and work actually becoming public project history. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The project itself hit the same boundary Turtle studies: representation is not authority. A branch, staging record, or reconciliation object may preserve a possibility without acquiring the status of completed public history.",
      evidence: ["research/d1-reconciliation/2026-10-08-publication-coverage.json", "scripts/validate-publication-state.mjs", "src/buildLog.ts"]
    }
  },
  {
    id: "2026-10-07-publication-state-validator",
    date: "Oct 7, 2026",
    title: "Public research state gets a validator for chronology and horizon drift",
    body: "A canonical publication-state validator now checks that the Build Log stays newest-first, that the public Next Edge follows completed history, and that the narrative and machine-readable horizon surfaces do not silently diverge. The validator itself landed on main and the connected GitHub and Cloudflare checks passed. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-10-05-conflict-explanation-standing-ci",
    date: "Oct 5, 2026",
    title: "Conflict Explanation moves from an ad hoc replay into standing CI",
    body: "The 14-case Conflict Explanation regression now runs in the standing validation workflow through npm run validate:conflict-explanation. Three expected-valid and eleven hostile cases guard against explanations that quietly choose among competing learner-authored rules. GitHub validation and the connected Cloudflare build passed. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Neutral framing is separate from resurfacing authority: even a symmetric explanation can steer inquiry if Turtle itself decides an old conflict deserves the foreground.",
      evidence: ["worldspec/tests/conflict-explanation-cases.json", "scripts/validate-conflict-explanation.mjs", ".github/workflows/deploy.yml", "research/daily-build/2026-10-05.md"]
    }
  },
  {
    id: "2026-10-04-conflict-explanation-repeatable-command",
    date: "Oct 4, 2026",
    title: "Conflict Explanation becomes a repeatable repository evaluation",
    body: "The existing Conflict Explanation regression gained a stable npm validation command so the boundary test no longer depends on remembering a raw script path. The underlying 14-case suite remains 3 expected-valid and 11 hostile cases. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-10-02-conflict-explanation-regression",
    date: "Oct 2, 2026",
    title: "Conflict explanations get hostile tests before they become interface behavior",
    body: "A Conflict Explanation Envelope, fixture, and semantic validator now test whether Turtle can expose competing learner-authored rules without quietly choosing a winner. The regression requires visible competing rules, symmetric presentation, separation of inspection from selection, deferral, and no mutation of the underlying rule state. Fourteen cases passed: 3 expected-valid and 11 hostile. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Persistence is not foregrounding, and represented authority is not presentation salience. Structural symmetry can be tested, but it cannot prove that a learner experiences a presentation as neutral.",
      evidence: ["worldspec/schema/conflict-explanation-envelope.schema.json", "worldspec/tests/conflict-explanation-cases.json", "scripts/validate-conflict-explanation.mjs", "research/daily-build/2026-10-02.md"]
    }
  },
  {
    id: "2026-10-02-library-catalog-34",
    date: "Oct 2, 2026",
    title: "The live D1 research library reaches 34 public sources",
    body: "Six photographed-source records were added in two verified D1 batches, moving the public research library from 28 to 34 sources. The additions include Pedagogy of the Oppressed, On the Road, The Menaechmi, Waiting for Godot, Grenadine, and Course in General Linguistics. Live verification recorded 34 library sources, 92 special notes, and 34 public sources while keeping photographed facts, interpretation, and unknowns distinct. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The library is increasingly a provenance-bearing research substrate rather than a reading list: physical artifact, catalog record, special note, and later interpretation remain separate but linkable.",
      evidence: ["research/d1-reconciliation/2026-10-02-library-0029-0032.json", "research/d1-reconciliation/2026-10-02-library-0033-0034.json", "migrations/0031_library_sources_0029_0032.sql", "migrations/0032_library_sources_0033_0034.sql"]
    }
  },
  {
    id: "2026-10-01-pce-persistence-salience",
    date: "Oct 1, 2026",
    title: "PCE research separates persistence from foregrounding",
    body: "A bounded Sunshine Machine / Persistent Computing Environment corpus pass cross-read Class Never Ends with Connectivism to separate what a system preserves from what it chooses to make salient again. The working result is quiet continuity: a PCE may keep a trace returnable without insisting that it re-enter the foreground. This is conceptual research synthesis, not learner-outcome evidence, and the canonical essay remains human-owned. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The same distinction already appears in TurtleBlock architecture: Selective Attention separates retention, salience, surfacing, and interruption, while Initiative Authority can preserve context without granting ongoing initiative. Turtle's slow simmer may therefore depend as much on preserving return paths as on deciding when to speak.",
      evidence: ["research/daily-build/2026-10-01-sunshine-pce.md", "worldspec/schema/selective-attention-envelope.schema.json", "worldspec/schema/initiative-authority-envelope.schema.json"]
    }
  },
  {
    id: "2026-10-01-initiative-authority-temporary-hold",
    date: "Oct 1, 2026",
    title: "A conservative hold can no longer quietly become a rule",
    body: "The Initiative Authority scope-conflict posture now has an explicit Temporary Hold Envelope, a fourteen-case deterministic suite, and standing CI. An active hold must point to the conflict and source rules that caused it, remain conflict-local, expire or recompute when source rules or scope change, never auto-carry across sessions, and never create precedence or a new learner rule. Replacing the hold with a winning rule requires explicit learner resolution. The same CI change also closes yesterday's unresolved gap by wiring the scope-conflict validator into the standing workflow. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The same separation now appears in two places: TurtleAsk distinguishes forming an ask from permission to surface it, while the Temporary Hold distinguishes conservative restraint from authority to choose a winner. That recurrence suggests authority boundaries should remain explicit, inspectable, and revisable.",
      evidence: ["worldspec/schema/initiative-authority-temporary-hold.schema.json", "worldspec/tests/initiative-authority-temporary-hold-cases.json", "research/TURTLE_ASK.md", "scripts/validate-initiative-authority-temporary-hold.mjs"]
    }
  },
  {
    id: "2026-09-30-initiative-authority-scope-conflict-validator",
    date: "Sep 30, 2026",
    title: "Scope conflicts get an executable authority test instead of a prose promise",
    body: "The Initiative Authority scope-conflict fixture now has an executable semantic validator. Fourteen cases — three valid and eleven hostile — preserve bounded learner-authored rules, conservative unresolved handling, and explicit learner-selected precedence while rejecting hidden machine tiebreakers and cross-scope authority changes. The validator passed a bounded replay against the canonical fixture. CI wiring remains unresolved, so this entry does not claim the new script runs in the standing workflow. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The same boundary now appears in Initiative Authority and TurtleAsk: a system can notice, propose, or continue thinking without acquiring permission to override a human constraint. The useful next question is whether temporary restraint itself needs provenance.",
      evidence: ["worldspec/tests/initiative-authority-scope-conflict-cases.json", "scripts/validate-initiative-authority-scope-conflict.mjs", "research/TURTLE_ASK.md", "research/daily-build/2026-09-30.md"]
    }
  },
  {
    id: "2026-09-30-library-catalog-28",
    date: "Sep 30, 2026",
    title: "The research library grows from its first shelf to 28 cataloged sources",
    body: "The photographed-source D1 catalog has continued well beyond its initial eleven records. Repository migrations now carry the library through entry 28, including physical-copy distinctions, artifact and ephemera corrections, special notes, public-catalog visibility, and the latest batch for entries 26–28. The public research API reads the catalog from D1 while keeping catalog facts, interpretive notes, provenance, and verification status distinct. This Build Log entry records the accumulated library work as one research milestone rather than pretending each book is a separate product feature. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The library is becoming more than a bibliography: it is a provenance-bearing source layer that can eventually connect physical artifacts to research objects without collapsing a photographed source, a catalog record, and an interpretation into the same thing.",
      evidence: ["migrations/0010_library_sources.sql", "migrations/0028_library_special_notes.sql", "migrations/0029_publish_library_catalog.sql", "migrations/0030_library_sources_0026_0028.sql", "src/entry.ts"]
    }
  },
  {
    id: "2026-09-29-initiative-authority-scope-conflict",
    date: "Sep 29, 2026",
    title: "Conflicting learner rules no longer get a secret machine tiebreaker",
    body: "A new Initiative Authority scope-conflict fixture makes project-, branch-, and purpose-scoped learner rules collide on purpose. Fourteen cases preserve an unresolved fail-closed posture or explicit learner-selected precedence while rejecting specificity, recency, relevance, hidden defaults, machine resolution, cross-scope mutation, generalized person scope, broader collection, and production self-modification as silent tiebreakers. The fixture is committed and passed a bounded structural contract check; an executable repository validator remains uncommitted because the connected executable-write path was blocked during this cycle. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Failing closed protects authority, but invisible restraint can still become opaque machine governance. Discord already showed why provenance needs to be visible, while TurtleAsk separates forming an intention from permission to surface it. The next question is whether doing less itself needs inspectable provenance and human override.",
      evidence: ["worldspec/tests/initiative-authority-scope-conflict-cases.json", "src/discord.ts", "research/TURTLE_ASK.md", "worldspec/schema/initiative-authority-envelope.schema.json"]
    }
  },
  {
    id: "2026-09-28-initiative-authority-session-boundary",
    date: "Sep 28, 2026",
    title: "Scoped learner authority survives a session boundary without becoming personal memory",
    body: "A session-boundary Initiative Authority regression now permits explicit learner-authored authority to carry into a later session only inside the same declared scope and rejects person-wide memory, inferred preferences, scope leakage, silent restoration, remembered-purpose resurrection, relevance override, machine-authored authority, and broader collection. Thirteen cases require carried authority to remain exactly unchanged unless the learner explicitly restores something later. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Crossing a boundary should not inflate authority: the same rule now appears across TurtleAsk surfacing, cross-branch perturbation, Discord engine provenance, and session carryover.",
      evidence: ["worldspec/tests/initiative-authority-session-boundary-cases.json", "scripts/validate-initiative-authority-session-boundary.mjs", "research/TURTLE_ASK.md"]
    }
  },
  {
    id: "2026-09-28-build-log-d1-coverage-repair",
    date: "Sep 28, 2026",
    title: "The Build Log and D1 reconciliation sweep stop disagreeing about project history",
    body: "The repository-to-D1 coverage matrix was repaired after a meaningful public Build Log item fell outside the reconciliation accounting. The sweep now treats public project history as research identity that needs a D1 representation, canonical pointer, intentional exclusion reason, or explicit unresolved-gap record rather than assuming a successful commit automatically entered the research substrate. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-09-27-discord-conversation-provenance",
    date: "Sep 27, 2026",
    title: "Discord Turtle stops hiding when it falls back",
    body: "A human runtime check exposed that Discord was sometimes showing deterministic fallback text as though it were ordinary Turtle conversation. The Discord surface now keeps continuity and provenance underneath while making the visible exchange smaller and more natural: model replies answer the latest turn first, avoid routine WorldSpec narration, and ask at most one worthwhile question; the old UUID-heavy footer is gone; and every response says whether Turtle chat came from the model or fallback. Live checks advanced the same project through revisions r0003 and r0004 while chat stayed in fallback, isolating the failure to model generation rather than project continuity. The safe reason classifier then returned fallback (configuration), confirming the deployed Worker lacked OPENAI_API_KEY. Wrangler now declares that key as a required secret and CI guards against omitting it or committing it as plaintext. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The awkward chat was also a provenance-collapse bug: model-generated Turtle speech and deterministic fallback speech looked identical. Turtle Terraria already treats provenance separation as architectural, so conversation-engine provenance now becomes visible at the interaction boundary too.",
      evidence: ["src/discord.ts", "src/turtleLLM.ts", "research/TURTLE_TERRARIA.md", "scripts/validate-discord-conversation.mjs"]
    }
  },
  {
    id: "2026-09-27-initiative-authority-regression",
    date: "Sep 27, 2026",
    title: "Revocation gets hostile tests instead of good intentions",
    body: "The Initiative Authority contract now has semantic hostile coverage instead of a fixture-count placeholder. Seventeen deterministic cases cover all seven declared learner actions and reject remembered-purpose authority resurrection, relevance override, machine-authored authority, silent restoration, scope expansion, overbroad explanation, incomplete revocation, stale-purpose retention, and collection expansion. The validator is wired into CI; this tests the contract and does not claim deployed cross-session compliance. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "The same boundary keeps recurring: noticing, asking, transferring, and remembering can create possibilities without acquiring authority to interrupt, apply, or resurface. Initiative Authority adds the negative-direction mirror: explicit human revocation must change future permission rather than become another preference signal.",
      evidence: ["worldspec/schema/selective-attention-envelope.schema.json", "research/TURTLE_ASK.md", "worldspec/schema/cross-branch-perturbation-envelope.schema.json", "worldspec/tests/initiative-authority-envelope-cases.json"]
    }
  },
  {
    id: "2026-09-26-initiative-authority",
    date: "Sep 26, 2026",
    title: "Learner revocation becomes an explicit initiative contract",
    body: "A provisional Initiative Authority Envelope names seven learner-controlled moves: go quiet, reduce initiative, stop resurfacing, retire a purpose, revoke delegated authority, request an explanation, and explicitly restore initiative later. Remembered purpose and inferred relevance cannot silently override those directions. The Sep 26 commit included only a fixture-shape check; semantic hostile enforcement was completed on Sep 27. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Selective Attention, TurtleAsk, plural foregrounds, and initiative revocation all distinguish machine initiative from authority over human attention. The recurrence looks architectural, while silence, refusal, withdrawal, and explicit revocation remain different human acts.",
      evidence: ["worldspec/TURTLE_CHARTER.md", "worldspec/schema/selective-attention-envelope.schema.json", "research/TURTLE_ASK.md", "worldspec/schema/initiative-authority-envelope.schema.json"]
    }
  },
  {
    id: "2026-09-22-cross-branch-perturbation",
    date: "Sep 22, 2026",
    title: "A branch can lend another branch a question without swallowing it",
    body: "A provisional Cross-Branch Perturbation Envelope now lets a traceable question, observation, or constraint discovered in one WorldSpec branch be proposed to another without merging histories, erasing source lineage, or treating transfer as proof that either branch corrected the other. Fifteen deterministic cases preserve human target-branch authority, optional rejection or rewriting, source and target history, upstream human provenance when applicable, and the boundary against world/metric authority, synthetic execution, generalized personal memory, and production self-modification. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "Selective Attention already separated noticing from interruption. Cross-branch perturbation exposes the same agency boundary in construction: discovering a useful difference is not authority to apply it. The pattern now recurs across attention, TurtleAsk, and WorldSpec revision.",
      evidence: ["worldspec/schema/selective-attention-envelope.schema.json", "research/TURTLE_ASK.md", "worldspec/schema/cross-branch-perturbation-envelope.schema.json"]
    }
  },
  {
    id: "2026-09-18-branch-experience-comparison",
    date: "Sep 18, 2026",
    title: "Two built worlds can disagree without becoming a leaderboard",
    body: "A provisional Branch Experience Comparison Envelope now lets two or more WorldSpec branches carry separate histories, world-evidence pointers, human-authored criteria, and human reflections without forcing a winner, canonical branch, or merge. Twelve deterministic cases accept intentionally plural comparison, explicit human criteria, generative failure, Turtle proposals that remain proposals, and rejection of comparison while rejecting canonical branches, undeclared criteria, mismatched evidence, synthetic judgment, lost human-perturbation source, easy-metric authority, and automatic learning claims. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "TurtleAsk seeks human otherness when machine-only inquiry needs difference. A built alternate branch is not human otherness, but its consequences can become a second kind of perturbation source. That suggests a future cross-branch move: carry a question, constraint, or observation across without merging the branches that produced it.",
      evidence: ["research/TURTLE_ASK.md", "worldspec/schema/world-evidence-envelope.schema.json", "worldspec/schema/branch-experience-comparison-envelope.schema.json"]
    }
  },
  {
    id: "2026-09-17-human-perturbation-translation",
    date: "Sep 17, 2026",
    title: "Human otherness gets a lossless translation contract",
    body: "A provisional Human Perturbation Translation Envelope now tests whether a real human contribution can survive TurtleAsk → Turtle interpretation → WorldSpec change without being laundered into Turtle's voice. Twelve deterministic cases preserve the canonical human source, distinct Turtle interpretation, unresolved language, refusal/silence, parallel branches, and human merge authority while rejecting synthetic-human substitution, equivalence claims, fabricated movement after no response, rewritten source meaning, mismatched provenance, erased ambiguity, and machine-forced canonical merge. This remains research infrastructure rather than live TurtleAsk behavior. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "This edge turns out to be an old TurtleBlock rule crossing a new boundary: Dialogue Architecture already says lossless before normalized. TurtleAsk now makes that same requirement apply when a human perturbation crosses habitats into Turtle interpretation and WorldSpec.",
      evidence: ["worldspec/DIALOGUE_ARCHITECTURE.md", "research/TURTLE_ASK.md", "worldspec/schema/human-perturbation-translation-envelope.schema.json"]
    }
  },
  {
    id: "2026-09-17-physical-library-d1",
    date: "Sep 17, 2026",
    title: "The physical and intellectual library gets a D1 shelf",
    body: "A new private-by-default library_sources catalog now preserves photographed physical sources with original-work year, edition year, chronology basis, physical ownership, digital-copy status, and source-verification provenance kept distinct. Eleven photographed sources were seeded without outside bibliographic lookup, and the live D1 migration was verified at eleven rows. This catalog is live, but its bridge into the universal research-object graph remains intentionally unresolved until the live state of the earlier Terraria/research migrations is verified. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-09-16-wait-a-minute-build-log",
    date: "Sep 16, 2026",
    title: "The Build Log can now say: Wait a minute…",
    body: "Completed Build Log entries can now carry an optional evidence-backed Wait a minute… companion when the daily cross-connection pass finds a genuinely useful overlap, contradiction, recurrence, or missing link. The field preserves a concise public summary plus canonical evidence pointers; older entries need no filler, and blank remains the correct state when no meaningful connection is found. A deterministic contract check keeps the field optional, evidence-backed, and synchronized across the canonical Build Log and direct-asset WWW renderer. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "This public companion is the human-readable face of the relationship graph already anticipated by D1: useful object-to-object connections can now become visible without turning the Build Log into a database dump.",
      evidence: ["migrations/0007_turtle_terraria_and_exhaustive_tagging.sql", "src/buildLog.ts"]
    }
  },
  {
    id: "2026-09-16-plural-foreground-regression",
    date: "Sep 16, 2026",
    title: "Plural foregrounds get hostile tests instead of a group-think UI",
    body: "The Plural Foreground Envelope now has an eleven-case deterministic hostile suite and validator. Passing cases preserve different foregrounds, selective disclosure, human-negotiated temporary shared watchpoints, and Turtle proposals that remain proposals. Failing cases reject machine-averaged consensus, Turtle-activated group rules, incomplete consent, delivery to non-consenting participants, synthetic production execution, shared-world-equals-shared-attention assumptions, and collection expansion. CI now runs the contract beside the existing Next Edge, learner verification, world evidence, selective attention, Terraria TRY IT, and D1 reconciliation checks. Product remains v0.1.0.",
    done: true,
    waitAMinute: {
      summary: "TurtleAsk and plural foregrounds are the same deeper problem from opposite directions: TurtleAsk seeks human otherness when machine-only inquiry loses useful difference; plural foregrounds protect that difference after it arrives by refusing to average incompatible human priorities into consensus.",
      evidence: ["research/TURTLE_ASK.md", "worldspec/tests/plural-foreground-envelope-cases.json"]
    }
  },
  {
    id: "2026-09-15-plural-foreground-envelope",
    date: "Sep 15, 2026",
    title: "A shared world can keep more than one foreground",
    body: "A provisional Plural Foreground Envelope v0.1 now represents multiple collaborators' distinct attention states, privacy classes, selective disclosure, and temporary shared attention rules without allowing Turtle or the system to manufacture consensus. The schema preserves private foregrounds, records affected and consenting participants, supports withdrawal, and explicitly disallows machine priority-averaging, surveillance expansion, synthetic production authority, and the assumption that a shared world implies shared attention. This remains research infrastructure rather than live learner-facing behavior. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-09-12-d1-reconciliation-terraria-try",
    date: "Sep 12, 2026",
    title: "TRY IT enters Turtle Terraria and the daily build gets a memory-hole sweep",
    body: "TRY IT now offers Wander with Turtle, Make a world, and Throw in something weird as explicit Human + Turtle Terrarium entry modes. Consented exchanges still use the existing private session, separate human/Turtle turn, WorldSpec revision, and screened research-submission pipeline; a new /api/terraria/play bridge additionally records a Human + Turtle Terraria run/event trace without duplicating raw dialogue. A standing D1 reconciliation doctrine and repository coverage audit now make the daily build scan repository and WWW research artifacts for missing, stale, or intentionally excluded D1 representation. Live backfill remains conditional on authorized D1 access. CI validates both the Terraria bridge and reconciliation audit. Product remains v0.1.0.",
    done: true
  },
  {
    id: "2026-09-12-selective-attention-envelope",
    date: "Sep 12, 2026",
    title: "Turtle learns that noticing is not the same as interrupting",
    body: "A provisional Selective Attention Envelope now separates an observable world event from retention, salience, surfacing, interruption, and importance. Learner-authored watchpoints can authorize a bounded interruption; Turtle may propose attention but cannot seize the foreground; deliberate silence is valid behavior; project defaults cannot silently make a learner interruptible; synthetic self-play cannot execute production attention; private events cannot be broadcast publicly; and attention cannot authorize new collection. An eight-case hostile suite passed in GitHub Actions beside the existing TypeScript, Next Edge, Learner Verification, and World Evidence checks. The experiment remains outside live learner behavior and the product stays at v0.1.0.",
    done: true
  },
  {
    id: "2026-09-11-human-tamagotchi-turtle-ask",
    date: "Sep 11, 2026",
    title: "A third Terrarium waits for Turtle to ask a human",
    body: "Turtle Terraria now has a third theoretical habitat: Human Tamagotchi Terrarium. Humans mostly do human things there while an intentionally silly virtual-human representation points to a real person without simulating that person's mind, mood, availability, or willingness to engage. A new TurtleAsk boundary event lets a Turtle form a provenance-preserving request for genuine human perturbation when machine-only inquiry appears saturated, contradictory, repetitive, or bounded by meaning. Ask formation remains separate from surfacing authority; Recursive Turtle can form only a candidate ask; human silence is valid; and no proactive production messaging has been authorized. Migration 0009 and research/TURTLE_ASK.md make the hypothesis inspectable without pretending Turtle literally experiences boredom.",
    done: true
  },
  {
    id: "2026-09-11-world-evidence-envelope",
    date: "Sep 11, 2026",
    title: "The world can report facts without becoming the judge",
    body: "A provisional World Evidence Envelope now separates machine-checkable world events from learner, collaborator, Turtle, and synthetic interpretations and from criterion relations. A six-case hostile suite accepts factual and intentionally plural traces while rejecting a world-authored semantic verdict, synthetic provenance collapse, relation-authorship collapse, and any claim that the world has final authority. GitHub Actions passed the suite beside TypeScript, Next Edge, and Learner Verification checks. The experiment remains outside core WorldSpec and live telemetry, and the product stays at v0.1.0.",
    done: true
  },
  {
    id: "2026-09-10-learner-verification-card",
    date: "Sep 10, 2026",
    title: "Learner Verification becomes a thing we can break before learners depend on it",
    body: "A provisional Learner Verification Card now makes inquiry criteria, authorship, evidence, counterevidence, interpretation, uncertainty, reflection, disagreement, privacy, and reversibility inspectable without wiring a rubric into live WorldSpec. A five-case regression suite accepts learner-authored and intentionally plural traces while rejecting a smuggled Turtle criterion, synthetic evidence mislabeled as human, and machine final authority. GitHub Actions passed the new suite beside TypeScript and Next Edge validation. The experiment remains system-research infrastructure, not evidence of learner learning, and the product stays at v0.1.0.",
    done: true
  },
  {
    id: "2026-09-09-next-edge-validator",
    date: "Sep 9, 2026",
    title: "Next Edge gets a deterministic provenance contract",
    body: "The public research horizon is still generative, playful, and human-revisable, but its structure is no longer allowed to drift silently. A new validator checks that Next Edge preserves one explicit question, alternate possible possibles, an X factor, completed-build provenance, source classes, rationalized Sanders-ontology and CTC mappings, uncaptured residue, privacy/evidence metadata, and the boundary against secret-bearing configuration fields. GitHub Actions now runs the contract beside the TypeScript check; both passed in the first live run. No product version bump.",
    done: true
  },
  {
    id: "2026-09-08-next-edge-horizon",
    date: "Sep 8, 2026",
    title: "Next Edge becomes a living possible-possibles horizon",
    body: "The Build Log now separates completed work from open inquiry. One living Next Edge question stays above the historical log and is carried in public/data/next-edge.json; the newest committed build follows beneath it. The horizon may eventually synthesize repository, D1, R2, project-context, ontology, failure, external-signal, and X-factor inputs while preserving provenance and human authority.",
    done: true
  },
  {
    id: "2026-09-08-www-direct-asset-repair",
    date: "Sep 8, 2026",
    title: "WWW presentation moved back to the stable direct-asset path",
    body: "An incognito human check first exposed that Worker-injected changes were not reaching asset-first pages. Forcing every asset through the Worker then caused a brief production blackout in which standalone Terms and Terraria pages remained visible while SPA routes failed. That experiment was reverted. Menu spacing, route blurbs, Terraria language, and newest-first Build Log behavior now live in direct public assets while Cloudflare keeps its stable asset-first delivery model.",
    done: true
  },
  {
    id: "2026-09-08-turtle-terraria-tagging",
    date: "Sep 8, 2026",
    title: "Turtle Terraria + exhaustive research tagging architecture",
    body: "Turtle Lab became Turtle Terraria: an umbrella for multiple bounded habitats, beginning with Human + Turtle and Recursive Turtle self-play. Migration 0007 adds first-class Terraria runs, events, artifacts, observations, auto-build research records, a universal research-object registry, ontology tags, the seven established CTC domains, emergent tags, and an explicit holding area for observations that may someday justify an eighth, ninth, or later CTC domain. Migration 0008 seeds the first structured traces.",
    done: true
  },
  {
    id: "2026-09-08-daily-coactive-loop",
    date: "Sep 8, 2026",
    title: "Daily co-active build loop activated",
    body: "TurtleBlockAI now runs a daily primary-source hunt across OpenAI, NVIDIA, Minecraft / Minecraft Education, and the MIT Media Lab; maps useful signals against the Sanders research ontology; makes one small repository contribution when justified; records the detailed deliberation; and updates the public research trail.",
    done: true
  }
];

export const NEXT_EDGE_FALLBACK = {
  date: "Dec 28, 2026",
  title: "Can the world write the next edge?",
  question: "When kids clean, undo, try again, take back the Turtle's blocks, and leave it alone long enough to get bored, what can that play tell the Turtle about what to build and ask next, counting only what happened and keeping every name, word, and book at home on the server?",
  xFactor: "whoooo knooooowwwssssssssssss: maybe the pandas and the condors start watching the Turtle Cam back."
};

function usDate(value: string) {
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[2]}-${iso[3]}-${iso[1]}`;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}-${d.getFullYear()}`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function waitAMinuteHtml(entry: BuildLogEntry) {
  if (!entry.waitAMinute) return "";
  const evidence = entry.waitAMinute.evidence.map((item) => `<code>${escapeHtml(item)}</code>`).join(" · ");
  return `<aside class="waitaminute"><strong>Wait a minute…</strong><p>${escapeHtml(entry.waitAMinute.summary)}</p><small>Evidence · ${evidence}</small></aside>`;
}

function entryHtml(entry: BuildLogEntry) {
  const doneClass = entry.done ? ' class="done"' : "";
  const marker = entry.done ? "✓ " : "→ ";
  const badge = entry.breakthrough ? '<span class="breakthrough">Breakthrough</span>' : "";
  const body = entry.body.split("\n\n").map((para) => `<p>${escapeHtml(para)}</p>`).join("");
  const images = (entry.images || []).map((img) => `<img class="buildimg" src="${escapeHtml(img.src)}"${img.srcset ? ` srcset="${escapeHtml(img.srcset)}" sizes="${escapeHtml(img.sizes || BUILD_IMG_SIZES)}"` : ""} alt="${escapeHtml(img.alt)}" loading="lazy">`).join("");
  return `<div class="stage${entry.breakthrough ? " breakthrough-entry" : ""}" id="${escapeHtml(entry.id)}" data-build-entry-id="${escapeHtml(entry.id)}"><span class="date">${escapeHtml(usDate(entry.date))}</span>${badge}<strong${doneClass}>${marker}${escapeHtml(entry.title)}</strong>${images}${body}${waitAMinuteHtml(entry)}</div>`;
}

function nextEdgeHtml() {
  return `<div class="stage nextedge" id="next-edge-worker-fallback"><span class="date">Next Edge · ${escapeHtml(usDate(NEXT_EDGE_FALLBACK.date))}</span><strong>✦ ${escapeHtml(NEXT_EDGE_FALLBACK.title)}</strong><p>${escapeHtml(NEXT_EDGE_FALLBACK.question)}</p><div class="edgex">X factor · ${escapeHtml(NEXT_EDGE_FALLBACK.xFactor)}</div></div>`;
}

export function injectBuildLogRuntime(html: string) {
  if (html.includes('id="build-log-runtime"')) return html;

  const dailyEntriesHtml = BUILD_LOG_ENTRIES.map(entryHtml).join("");
  const edgeHtml = nextEdgeHtml();
  const script = `<script id="build-log-runtime">(()=>{
    const dailyEntries=${JSON.stringify(dailyEntriesHtml)};
    const nextEdge=${JSON.stringify(edgeHtml)};
    const reorder=(source)=>{
      const tpl=document.createElement('template');
      tpl.innerHTML=source;
      const stages=[...tpl.content.querySelectorAll('.stage')];
      if(!stages.length)return source;
      const dated=[];
      for(const stage of stages){
        const label=(stage.querySelector('.date')?.textContent||'').trim();
        stage.remove();
        if(label!=='Current edge'&&label!=='Next')dated.push(stage);
      }
      const frag=document.createDocumentFragment();
      const edge=document.createElement('template');
      edge.innerHTML=nextEdge;
      frag.append(...[...edge.content.childNodes]);
      const daily=document.createElement('template');
      daily.innerHTML=dailyEntries;
      frag.append(...[...daily.content.childNodes]);
      for(const stage of dated.reverse())frag.append(stage);
      const anchor=tpl.content.querySelector('.pills');
      if(anchor)anchor.before(frag);else tpl.content.append(frag);
      const lede=tpl.content.querySelector('.lede');
      if(lede)lede.textContent='One living Next Edge question stays open at the top. Completed and committed milestones follow newest first; older work remains visible below.';
      return tpl.innerHTML;
    };
    const install=()=>{
      try{
        if(typeof pages==='undefined'||!pages.build)return;
        const original=pages.build;
        pages.build=()=>reorder(original());
        const route=location.pathname.replace(/^\\/+|\\/+$/g,'')||'home';
        if(route==='build'&&typeof go==='function')go('build',false);
      }catch(error){console.error('Build Log runtime patch failed',error)}
    };
    install();
  })();</script>`;

  return html.replace("</body>", `${script}\n</body>`);
}
