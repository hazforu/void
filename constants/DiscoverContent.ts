export interface Topic {
  id: string;
  title: string;
  blurb: string;
  lede: string;
  what: string;
  feels: string[];
  helps: string[];
  aka?: string;
  heavy?: boolean;
}

export type BannerKey = 'mind' | 'people' | 'self' | 'heavier';
export type ThumbKey = 'phobias' | 'dissociation' | 'burnout' | 'sleep' | 'trauma' | 'habits';

export interface Group {
  id: string;
  title: string;
  blurb: string;
  tag: string;
  topics: string[];
  banner?: BannerKey;
  thumb?: ThumbKey;
  hidden?: boolean;
}

export const HEAVY_NOTE =
  'If it ever feels like too much, free confidential help is always available: call or text 988 (US/Canada), call 111 or 116 123 (UK), Tele-MANAS 14416 (India), or visit findahelpline.com worldwide. If you are in immediate danger, contact local emergency services.';

export const FOOTNOTE =
  'Educational information only, not a diagnosis or medical advice. If this keeps getting in the way of your days, please speak with a qualified doctor or mental health professional.';

export const TOPICS: Topic[] = [
  {
    id: 'adhd',
    title: 'ADHD',
    blurb: 'A busy, easily pulled mind.',
    lede: 'An attention system that runs on interest, not importance.',
    aka: 'attention deficit focus hyperactive',
    what: 'ADHD is a difference in how the brain manages attention, energy and impulse. It isn’t laziness, and it isn’t about intelligence. Focus can be hard to start and hard to stop, and dull tasks can feel almost physically difficult.',
    feels: [
      'Losing track of time, things, or the thread',
      'Hyper-focus on what’s interesting, nothing on what isn’t',
      'A mind that’s always moving, even when you’re still',
      'Starting a lot, finishing less',
    ],
    helps: [
      'Make the first step tiny. “Open the document” counts.',
      'Use timers, and leave reminders where you’ll actually see them.',
      'Work next to someone, even in silence.',
      'A proper assessment can explain a lot and open up real treatment.',
    ],
  },
  {
    id: 'agoraphobia',
    title: 'Agoraphobia',
    blurb: 'Fear of places that feel hard to leave.',
    lede: 'The world gets smaller when escape feels uncertain.',
    aka: 'crowds outside open spaces leaving home',
    what: 'Agoraphobia is a fear of situations where getting away, or getting help, might be hard: crowds, queues, public transport, wide open places. It often grows out of panic, and it can slowly shrink where you feel able to go.',
    feels: [
      'Dread of crowds, queues or travelling alone',
      'Needing a safe person or a safe place nearby',
      'Planning every route around the exits',
      'Staying in more and more',
    ],
    helps: [
      'Go gradually. Step a little past what’s easy, then come back.',
      'Start with a short, familiar route.',
      'A slow breath out settles the wave. It does pass.',
      'Therapy that builds up exposure step by step works well.',
    ],
  },
  {
    id: 'anger',
    title: 'Anger',
    blurb: 'The heat underneath.',
    lede: 'Often the loud cover for something softer.',
    aka: 'rage temper irritable frustration',
    what: 'Anger is a signal that something feels unfair, threatening or hurtful. It becomes hard when it comes too fast or too hot, or when it’s the only feeling you let yourself show.',
    feels: [
      'A hot face, a clenched jaw, tight fists',
      'Snapping, then wishing you hadn’t',
      'Replaying what set it off',
      'Feeling tired or hurt once it fades',
    ],
    helps: [
      'Take a pause before you reply. Leave the room if you can.',
      'Move it through your body: a brisk walk, shaking out your hands.',
      'Ask what’s under it. Hurt, fear, being ignored.',
      'Say what you need later, once the heat has dropped.',
    ],
  },
  {
    id: 'anxiety',
    title: 'Anxiety',
    blurb: 'Fear, worry, and what it means.',
    lede: 'Your body’s alarm, going off a little too easily.',
    aka: 'worry fear nervous panic dread',
    what: 'Anxiety is the body’s alarm system. It’s meant to warn you of danger, but it can start firing at things that aren’t dangerous: an unread message, a day that hasn’t happened yet. It’s very common, and it’s different from ordinary nerves when it’s constant or hard to switch off.',
    feels: [
      'A racing heart or a tight chest',
      'Restlessness, or trouble sitting still',
      'Rehearsing everything that could go wrong',
      'Being tired from being on edge',
    ],
    helps: [
      'Breathe in for four, out for six. A few rounds is enough.',
      'Write the worry down once, so your head doesn’t have to hold it.',
      'Move a little. A short walk burns off some of the alarm.',
      'Ask what the worry wants. Sometimes a plan, sometimes just rest.',
    ],
  },
  {
    id: 'bdd',
    title: 'Body Dysmorphia',
    blurb: 'When one flaw is all you can see.',
    lede: 'A small detail becomes the whole picture.',
    aka: 'bdd appearance flaw mirror dysmorphic',
    what: 'Body dysmorphic disorder is a preoccupation with a flaw in your appearance that others barely notice, or can’t see at all. The worry can take up hours of the day and get in the way of life. It isn’t vanity, and it can be treated.',
    feels: [
      'Checking mirrors again and again, or avoiding them',
      'Trying to hide or fix one feature',
      'Asking for reassurance that doesn’t last',
      'Skipping plans because of how you look',
    ],
    helps: [
      'Cut the checking down a little at a time.',
      'Notice that reassurance only works for a moment.',
      'Cognitive behavioural therapy has good evidence behind it.',
      'Be careful with cosmetic procedures. They rarely settle the worry.',
    ],
  },
  {
    id: 'body-image',
    title: 'Body Image',
    blurb: 'On self-worth and how you see yourself.',
    lede: 'The picture you carry isn’t always the one others see.',
    aka: 'self-image weight appearance looks mirror',
    what: 'Body image is how you see, think about and feel in your body. It’s shaped by comments, photos, comparison and everything around us, and it can be far harsher than reality.',
    feels: [
      'Checking mirrors, or avoiding them',
      'Comparing yourself to people online',
      'Choosing clothes to hide rather than to enjoy',
      'Feeling your worth depends on how you look',
    ],
    helps: [
      'Notice what your body lets you do, not only how it looks.',
      'Tidy your feed. Unfollow what leaves you feeling smaller.',
      'Wear what feels good to be in.',
      'Tell someone you trust. It’s more common than it seems.',
    ],
  },
  {
    id: 'burnout',
    title: 'Burnout',
    blurb: 'Running on empty.',
    lede: 'Not tiredness you can sleep off.',
    aka: 'exhausted tired work study drained',
    what: 'Burnout is deep exhaustion from carrying too much for too long, in work, study or caring for others. It brings tiredness, distance, and a sense that nothing you do makes a difference.',
    feels: [
      'Exhausted even after resting',
      'Numb or cynical about things you used to care about',
      'Struggling to concentrate',
      'Short-tempered, or close to tears',
    ],
    helps: [
      'Rest first, before you try to fix anything.',
      'Put one thing down or share it. You don’t have to drop everything.',
      'Guard one small pause each day.',
      'Tell someone how heavy it’s become.',
    ],
  },
  {
    id: 'claustrophobia',
    title: 'Claustrophobia',
    blurb: 'Fear of closed-in spaces.',
    lede: 'The feeling of the walls moving closer.',
    aka: 'lift elevator small rooms enclosed trapped',
    what: 'Claustrophobia is an intense fear of enclosed or crowded spaces, like lifts, small rooms or packed trains. The body reacts as if it’s trapped, even when it isn’t.',
    feels: [
      'A racing heart in lifts or small rooms',
      'Needing the door open, or to stand near the exit',
      'Pressure in the chest, trouble breathing',
      'Avoiding places you’d otherwise go',
    ],
    helps: [
      'Breathe out slowly. A longer exhale calms the alarm.',
      'Spot the exit and remind yourself you can leave.',
      'Practise short stays, one small step at a time.',
      'Therapy helps a lot with specific fears like this.',
    ],
  },
  {
    id: 'decidophobia',
    title: 'Fear of Deciding',
    blurb: 'When every choice feels like a test.',
    lede: 'The wrong choice feels like it can’t be undone.',
    aka: 'decidophobia decisions choices indecision paralysis',
    what: 'Decidophobia is a strong fear of making decisions, because a wrong one feels like it could be a disaster. Even small choices can take hours, or get put off completely.',
    feels: [
      'Asking everyone what they would do',
      'Going back and forth, then doing nothing',
      'Replaying choices after they’re made',
      'Being worn out by small decisions',
    ],
    helps: [
      'Ask if it can be undone. Most things can.',
      'Set a time limit, then pick.',
      'Go for “good enough” on small things.',
      'Not choosing is also a choice, and usually a draining one.',
    ],
  },
  {
    id: 'depression',
    title: 'Depression',
    blurb: 'More than just feeling sad.',
    lede: 'A heaviness that doesn’t lift when you tell it to.',
    heavy: true,
    aka: 'low mood sad hopeless empty',
    what: 'Depression is more than a low mood. It can drain interest, energy and sleep for weeks, and make everything feel far away or pointless. It’s a health condition, not a weakness, and it responds to treatment.',
    feels: [
      'Low mood, or feeling nothing at all',
      'Little interest in things you used to enjoy',
      'Heavy tiredness, changes in sleep or appetite',
      'Trouble focusing or making small decisions',
    ],
    helps: [
      'Lower the bar. Sitting up, a glass of water, a shower all count.',
      'Keep one small thing in the day, even five minutes of sun.',
      'Tell one person how things really are.',
      'See a doctor or counsellor. Treatment works for many people.',
    ],
  },
  {
    id: 'dissociation',
    title: 'Dissociation',
    blurb: 'When your mind feels out of place.',
    lede: 'A step back from the moment, like watching through glass.',
    heavy: true,
    aka: 'derealization depersonalization zoning out unreal detached',
    what: 'Dissociation is a feeling of being detached from yourself or your surroundings, as if things aren’t quite real. It’s often the mind’s way of coping when something is too much. Short episodes are common.',
    feels: [
      'Feeling foggy, or far away',
      'Things looking flat or unreal',
      'Losing minutes, or zoning out',
      'Watching your own life from outside it',
    ],
    helps: [
      'Press your feet into the floor and feel the weight.',
      'Name five things you can see, four you can touch, three you can hear.',
      'Sip something warm or cold and notice it.',
      'If it happens often, tell a doctor or therapist. There is real help for it.',
    ],
  },
  {
    id: 'emotional-numbness',
    title: 'Emotional Numbness',
    blurb: 'Feeling nothing at all.',
    lede: 'Not sad, not happy. Just muted.',
    heavy: true,
    aka: 'numb flat empty feel nothing',
    what: 'Emotional numbness is a flat, switched-off feeling, as if the volume on everything has been turned down. It can follow stress, grief or burnout, and can come with depression or anxiety. The mind sometimes mutes things when it’s overloaded.',
    feels: [
      'Little joy, little sadness',
      'Getting through the day on autopilot',
      'Feeling distant from people you love',
      'Not being able to name what you feel',
    ],
    helps: [
      'Don’t force it. It tends to ease as you rest.',
      'Stay with small, physical things: warm water, music, a walk.',
      'Write a word or two about your day, without judging it.',
      'If it lasts, mention it to a doctor or counsellor.',
    ],
  },
  {
    id: 'fear-of-failure',
    title: 'Fear of Failure',
    blurb: 'When trying feels risky.',
    lede: 'Not trying can feel safer than falling short.',
    aka: 'perfectionism failing mistakes',
    what: 'Fear of failure is a worry about falling short, and what that would say about you. It can show up as perfectionism, putting things off, or never starting at all.',
    feels: [
      'Delaying until the last minute',
      'Only doing what you know you’ll be good at',
      'Taking a mistake as a verdict on you',
      'Rehearsing the worst outcome',
    ],
    helps: [
      'Aim for “done”, then improve it.',
      'Treat a mistake as information, not a ruling.',
      'Make the stakes smaller. Try it in private first.',
      'Look at how much you’ve already got through.',
    ],
  },
  {
    id: 'fear-of-rejection',
    title: 'Fear of Rejection',
    blurb: 'Waiting for the no.',
    lede: 'Hearing it before anyone has said it.',
    aka: 'rejected ignored left out',
    what: 'Fear of rejection is an expectation of being turned down, ignored or left out. It can make you hold back, stay quiet, or over-please to keep people close.',
    feels: [
      'Reading small things as signs you’re unwanted',
      'Not asking, in case the answer is no',
      'Going quiet when a message goes unanswered',
      'Shaping yourself to be liked',
    ],
    helps: [
      'A no usually says more about fit than about worth.',
      'Separate what you know from what you’re guessing.',
      'Ask for small things, to get used to hearing no.',
      'Spend time with people who make it easy to be yourself.',
    ],
  },
  {
    id: 'grief',
    title: 'Grief',
    blurb: 'Missing someone, or something.',
    lede: 'Love with nowhere to go.',
    heavy: true,
    aka: 'loss bereavement death mourning',
    what: 'Grief is the response to losing someone or something that mattered. It doesn’t follow stages or a schedule. It comes in waves, and it can look like tiredness or anger as much as sadness.',
    feels: [
      'Waves that arrive without warning',
      'Numbness, or sudden anger',
      'Trouble sleeping or eating',
      'Guilt over small things',
    ],
    helps: [
      'Let it come in whatever order it likes.',
      'Keep a small ritual: a photo, a song, a walk somewhere they loved.',
      'Talk about them. Saying their name helps.',
      'If it feels stuck, or too heavy to carry, reach out to someone today.',
    ],
  },
  {
    id: 'imposter-syndrome',
    title: 'Imposter Feelings',
    blurb: 'Waiting to be found out.',
    lede: 'The sense that you don’t belong in the room.',
    aka: 'impostor syndrome fraud belong',
    what: 'Imposter syndrome is the feeling that your achievements are luck, and that others will soon see you’re not as capable as they think. It’s common in people who care a lot about doing well.',
    feels: [
      'Brushing off praise',
      'Overworking so you won’t be “caught”',
      'Comparing your behind-the-scenes to everyone’s highlights',
      'Dreading a question you can’t answer',
    ],
    helps: [
      'Keep a short list of what you’ve done and what it took.',
      'You’re allowed to still be learning.',
      'Ask a friend how they see it.',
      'When someone praises you, try just saying thank you.',
    ],
  },
  {
    id: 'intrusive-thoughts',
    title: 'Intrusive Thoughts',
    blurb: 'Thoughts that arrive uninvited.',
    lede: 'A thought is not a wish.',
    aka: 'unwanted thoughts images disturbing scary',
    what: 'Intrusive thoughts are sudden, unwanted thoughts or images, often strange or disturbing. Almost everyone has them. They upset us because they go against who we are, and that’s also why they stick. Having them doesn’t mean you’ll act on them.',
    feels: [
      'A sudden harsh or frightening image',
      'Wondering what it says about you',
      'Trying hard to push it away',
      'Checking or avoiding to feel safe',
    ],
    helps: [
      'Label it: “that’s an intrusive thought.” Let it drift.',
      'Fighting it feeds it. Let it sit without answering.',
      'Try not to check or seek reassurance.',
      'If they take over your day, a therapist can help. This is treatable.',
    ],
  },
  {
    id: 'loneliness',
    title: 'Loneliness',
    blurb: 'Wanting to be known.',
    lede: 'Being alone is a place. Loneliness is a feeling.',
    aka: 'alone isolated lonely friends',
    what: 'Loneliness is the gap between the connection you have and the connection you want. You can feel it in a crowd. It works like hunger: a sign that something needs tending.',
    feels: [
      'Feeling unseen when people are around',
      'Scrolling, and feeling worse after',
      'Wanting to reach out and not knowing how',
      'A quiet ache in the evenings',
    ],
    helps: [
      'Send something small. A message, no big talk.',
      'Look for shared activity over conversation: a class, a walk, a club.',
      'Be around people, even quietly. A library, a café.',
      'Give it time. Connection builds slowly.',
    ],
  },
  {
    id: 'low-self-esteem',
    title: 'Low Self-esteem',
    blurb: 'On how we talk to ourselves.',
    lede: 'The voice in your head isn’t always a fair judge.',
    aka: 'self worth confidence not good enough',
    what: 'Low self-esteem is a steady belief that you’re not good enough. It usually grows out of old experiences, and shows up as harsh self-talk, people-pleasing, or avoiding things.',
    feels: [
      'Being quick to blame yourself',
      'Brushing off compliments',
      'Apologising a lot',
      'Staying out of things in case you fall short',
    ],
    helps: [
      'Notice the voice. Would you say it to a friend?',
      'Do small things you can be proud of, and let them count.',
      'Spend more time with people who treat you kindly.',
      'Therapy can help change old patterns.',
    ],
  },
  {
    id: 'ocd',
    title: 'OCD',
    blurb: 'When a thought demands a ritual.',
    lede: 'Doubt that won’t be satisfied.',
    aka: 'obsessive compulsive checking washing rituals',
    what: 'OCD involves unwanted thoughts, called obsessions, and the urges or rituals used to ease them: checking, washing, counting, going over things in your head. The relief is short, so the cycle repeats. It’s far more than being tidy.',
    feels: [
      'A sudden doubt: did I lock it, did I hurt someone?',
      'An urge to check, repeat, or get it “just right”',
      'Spending hours on routines',
      'Knowing it doesn’t make sense, and feeling stuck anyway',
    ],
    helps: [
      'It’s a loop, not a flaw in you.',
      'Try putting off a ritual by a few minutes and ride it out.',
      'Exposure and response prevention is the main therapy and works well.',
      'See a doctor or therapist. This is treatable.',
    ],
  },
  {
    id: 'overthinking',
    title: 'Overthinking',
    blurb: 'A mind that never stops.',
    lede: 'Going round the same thought, hoping it ends somewhere new.',
    aka: 'rumination thinking loop worry mind racing',
    what: 'Overthinking is when the mind keeps chewing on the past or the future, mostly to feel safe. It feels like problem-solving, but it usually just loops. It tends to get louder at night.',
    feels: [
      'Replaying a conversation or a mistake',
      'Trying to prepare for every outcome',
      'Deciding, then doubting the decision',
      'Lying awake with it',
    ],
    helps: [
      'Ask: can I do something now? If yes, do the small first step. If no, it can wait until tomorrow.',
      'Put it on paper. Thought Dump is made for this.',
      'Say it plainly: “I’m looping.” Naming it loosens it.',
      'Give your hands something to do. Dishes, drawing, a walk.',
    ],
  },
  {
    id: 'panic-attacks',
    title: 'Panic Attacks',
    blurb: 'A sudden wave of fear.',
    lede: 'It feels like danger. It isn’t, and it passes.',
    aka: 'panic attack heart racing breathless',
    what: 'A panic attack is a sudden rush of intense fear with strong physical symptoms, usually peaking within about ten minutes. It can feel like a heart attack or like losing control. It isn’t dangerous, and it passes.',
    feels: [
      'A pounding heart, shaky hands',
      'Short of breath, tight chest',
      'Dizziness or tingling',
      'A feeling you might faint or lose control',
    ],
    helps: [
      'Tell yourself: this is panic. It peaks and passes.',
      'Breathe out slowly, longer than you breathe in.',
      'Press your feet into the ground and name things you can see.',
      'If attacks keep coming, see a doctor. It can be treated. If chest pain is new or unusual, get it checked.',
    ],
  },
  {
    id: 'people-pleasing',
    title: 'People-pleasing',
    blurb: 'Saying yes when you mean no.',
    lede: 'Keeping everyone comfortable, at your own cost.',
    aka: 'boundaries saying no yes pleaser',
    what: 'People-pleasing is a habit of putting others’ wishes first to avoid conflict or disapproval. It can look like kindness, but it often leaves you tired, resentful, and unsure of what you actually want.',
    feels: [
      'Agreeing before you’ve thought',
      'Apologising by reflex',
      'Feeling responsible for other people’s moods',
      'Not being sure what you want',
    ],
    helps: [
      'Buy time: “Let me get back to you.”',
      'Start with low-stakes noes.',
      'Notice what you’d choose if no one would mind.',
      'People who care about you can handle your no.',
    ],
  },
  {
    id: 'procrastination',
    title: 'Procrastination',
    blurb: 'Putting it off, and the weight of it.',
    lede: 'It’s rarely about time.',
    aka: 'delay avoiding lazy motivation',
    what: 'Procrastination is delaying something even though it will cost you. It’s usually less about laziness and more about dodging a feeling: boredom, fear of getting it wrong, or being overwhelmed.',
    feels: [
      'Doing anything except the thing',
      'Guilt that makes it harder to begin',
      'Waiting to feel ready',
      'Rushing at the last minute',
    ],
    helps: [
      'Shrink it. Two minutes of the task, then see.',
      'Name the feeling you’re avoiding.',
      'Begin with the easiest part.',
      'Let yesterday go. Shame makes starting harder.',
    ],
  },
  {
    id: 'schizophrenia',
    title: 'Schizophrenia',
    blurb: 'Understanding a complex mind.',
    lede: 'Far more misunderstood than it is dangerous.',
    heavy: true,
    aka: 'psychosis voices hallucinations delusions',
    what: 'Schizophrenia affects how a person perceives and makes sense of reality. It can involve hearing or seeing things others don’t, beliefs that others don’t share, or thoughts that are hard to keep in order. It’s treatable, and many people live full lives with the right support. People with it are far more likely to be harmed than to harm anyone.',
    feels: [
      'Voices or sensations others don’t notice',
      'Beliefs that feel completely real',
      'Withdrawing, or feeling flat',
      'Trouble keeping thoughts in order',
    ],
    helps: [
      'Treatment, usually medication and therapy together, makes a big difference.',
      'Regular sleep and a steady routine keep things steadier.',
      'If someone you know is going through this, stay calm, listen, and don’t argue about what’s real.',
      'Early support matters. A psychiatrist is the right first call.',
    ],
  },
  {
    id: 'scopophobia',
    title: 'Fear of Being Watched',
    blurb: 'The feeling of eyes on you.',
    lede: 'Being looked at can feel like being exposed.',
    aka: 'scopophobia stared at staring eye contact watched',
    what: 'Scopophobia is an intense fear of being looked at or stared at. Eye contact, or the sense of being watched, can bring on a flush of panic. It often overlaps with social anxiety.',
    feels: [
      'Discomfort when others turn to look',
      'Avoiding eye contact',
      'Heat in the face, a rush of nerves',
      'Steering clear of places where you’d be seen',
    ],
    helps: [
      'Soft focus: look just past people, at something neutral.',
      'Notice your feet, and let your shoulders drop.',
      'Most people glance and look away within a second.',
      'Therapy can ease it a step at a time.',
    ],
  },
  {
    id: 'sleep-difficulties',
    title: 'Sleep Difficulties',
    blurb: 'When the night won’t settle.',
    lede: 'Tired and awake at the same time.',
    aka: 'insomnia sleep night awake tired',
    what: 'Sleep difficulties mean trouble falling asleep, waking in the night, or waking too early. Stress and worry are common causes, and then worrying about sleep keeps you awake even longer.',
    feels: [
      'Lying awake with a busy mind',
      'Waking at 3 a.m.',
      'Dreading bedtime',
      'Dragging through the next day',
    ],
    helps: [
      'Keep a steady wake-up time, even after a bad night.',
      'Dim the lights and put the phone away an hour before bed.',
      'If you’re awake past twenty minutes, get up and do something quiet until you’re sleepy.',
      'If it lasts weeks, speak to a doctor.',
    ],
  },
  {
    id: 'social-anxiety',
    title: 'Social Anxiety',
    blurb: 'When social situations feel overwhelming.',
    lede: 'The feeling that everyone is watching, and keeping score.',
    aka: 'shy shyness people judged awkward crowd',
    what: 'Social anxiety is a strong fear of being judged or embarrassed around other people. It can show up before an event, during it, or for days after, when you replay every sentence.',
    feels: [
      'Dreading plans days ahead',
      'Blanking, or hearing your own voice too loudly',
      'Replaying conversations on the way home',
      'Avoiding things you’d actually like to do',
    ],
    helps: [
      'Most people are busy worrying about themselves. The spotlight is mostly in your head.',
      'Give your attention something to do: look at the room, not at your heartbeat.',
      'Plan a way out beforehand. Knowing you can leave makes it easier to stay.',
      'Start small. A short hello counts.',
    ],
  },
  {
    id: 'stress',
    title: 'Stress',
    blurb: 'When too much lands at once.',
    lede: 'Pressure, switched on for too long.',
    aka: 'pressure overwhelmed too much deadlines',
    what: 'Stress is the body’s response to pressure or demands. A little can help you rise to something. A lot, for a long time, wears you down.',
    feels: [
      'Tight shoulders, headaches',
      'Short temper',
      'Trouble switching off',
      'Forgetting things',
    ],
    helps: [
      'Write down everything on your plate, then pick one thing.',
      'Take a real break, even ten minutes outside.',
      'Say no to one thing, or ask for help with it.',
      'Sleep, food and movement come before everything else.',
    ],
  },
  {
    id: 'acute-stress-reaction',
    title: 'Acute Stress Reaction',
    blurb: 'The immediate shock wave after severe distress.',
    lede: 'A temporary storm in the body right after a crisis.',
    aka: 'shock crisis sudden trauma acute stress',
    heavy: true,
    what: 'Acute stress reaction is the immediate physiological and psychological response to a traumatic or overwhelmingly stressful event. It begins shortly after the shock and typically settles over days or weeks.',
    feels: [
      'Daze, numbness, or feeling disconnected from reality',
      'Severe agitation, disorientation, or trembling',
      'Rapid pulse, shortness of breath, or nausea',
      'Difficulty processing what just happened',
    ],
    helps: [
      'Focus on immediate physical safety and warmth.',
      'Rest, drink water, and keep someone calm nearby.',
      'Give yourself permission not to have answers right away.',
      'If symptoms persist past a month, seek formal trauma support.',
    ],
  },
  {
    id: 'adjustment-disorder',
    title: 'Adjustment Disorder',
    blurb: 'Struggling to find balance after a life change.',
    lede: 'When a transition takes more out of you than expected.',
    aka: 'life transition stress change breakup job loss',
    what: 'An adjustment disorder occurs when an identifiable life stressor—such as a move, divorce, job change, or illness—causes emotional or behavioural difficulties that feel disproportionate or hard to manage.',
    feels: [
      'Frequent tearfulness, hopelessness, or dread',
      'Constantly worrying about the new circumstances',
      'Withdrawing from friends, family, and activities',
      'Feeling unable to cope or see a path forward',
    ],
    helps: [
      'Acknowledge that major transitions take an emotional toll.',
      'Break new routines into small, manageable milestones.',
      'Talk openly with supportive friends or family.',
      'Short-term counselling can help you regain footing.',
    ],
  },
  {
    id: 'complex-ptsd',
    title: 'Complex PTSD',
    blurb: 'Wounds from prolonged or repeated hardship.',
    lede: 'Adapting to an environment where safety was never assured.',
    aka: 'cptsd developmental trauma chronic emotional neglect',
    heavy: true,
    what: 'Complex PTSD develops from chronic, repeated trauma—often in childhood or long relationships where escape was difficult. Along with PTSD symptoms, it deeply impacts self-worth, emotional regulation, and trusting others.',
    feels: [
      'A deep, quiet belief that you are broken or flawed',
      'Emotional flashbacks of shame, dread, or abandonment',
      'Trouble feeling safe or calm in relationships',
      'Swinging between shutting down and feeling overwhelmed',
    ],
    helps: [
      'Practise gentle self-compassion when you feel triggered.',
      'Build boundaries at a pace that feels tolerable.',
      'Work with a relational or trauma-specialist therapist.',
      'Patience: healing relational wounds takes time and safety.',
    ],
  },
  {
    id: 'excoriation-disorder',
    title: 'Excoriation Disorder',
    blurb: 'Repetitive picking at the skin.',
    lede: 'A compulsion that starts with a tiny irregularity.',
    aka: 'skin picking dermatillomania bfrb compulsive picking',
    what: 'Excoriation disorder involves recurrent picking at one’s own skin, leading to lesions, scabs, and emotional distress. It is not vanity; it is an automatic or focused behavior driven by anxiety, boredom, or sensory cues.',
    feels: [
      'Scanning skin with fingers for bumps or rough spots',
      'An overwhelming urge to remove imperfections or pick scabs',
      'Spending long periods in front of mirrors picking',
      'Embarrassment and trying to cover marks with makeup or clothes',
    ],
    helps: [
      'Keep nails trimmed short and smooth.',
      'Apply soothing lotion or hydrocolloid patches over spots.',
      'Keep your hands busy with putty, worry stones, or knitting.',
      'Habit reversal and acceptance-based therapies have proven benefit.',
    ],
  },
  {
    id: 'gambling-disorder',
    title: 'Gambling Disorder',
    blurb: 'When the next bet feels impossible to walk away from.',
    lede: 'Chasing the high and the losses beyond your control.',
    aka: 'gambling betting addiction casino chase wager',
    heavy: true,
    what: 'Gambling disorder is repeated gambling behavior that causes significant distress or harm. The brain reacts to near-misses and wins with intense dopamine surges, compelling you to chase losses even when the consequences are severe.',
    feels: [
      'Restlessness or irritability when trying to stop',
      'Betting more money to regain losses or get the same thrill',
      'Hiding the extent of gambling from loved ones',
      'Risking relationships, finances, or work opportunities',
    ],
    helps: [
      'Use blocking software and self-exclusion tools on apps.',
      'Hand over financial management to a trusted partner.',
      'Call a confidential gambling helpline for guidance.',
      'Behavioural therapy helps dismantle the cognitive distortions around winning.',
    ],
  },
  {
    id: 'gaming-disorder',
    title: 'Gaming Disorder',
    blurb: 'When the game replaces the rest of life.',
    lede: 'Losing control over gaming despite mounting fallout.',
    aka: 'video game addiction screen compulsive gaming',
    what: 'Gaming disorder is a pattern of persistent or recurrent gaming where gaming takes precedence over daily interests, work, relationships, and basic health, continuing despite clear negative outcomes.',
    feels: [
      'Impaired control over how long or often you play',
      'Prioritizing gaming over sleep, eating, study, or friendships',
      'Irritability or emptiness when away from the screen',
      'Escaping into games to numb unpleasant feelings',
    ],
    helps: [
      'Set concrete boundaries: fixed hours and device-free zones.',
      'Rediscover non-digital hobbies that offer small rewards.',
      'Keep consoles and gaming PCs outside the bedroom.',
      'Speak to a counsellor if stopping causes severe distress.',
    ],
  },
  {
    id: 'hypersomnia',
    title: 'Hypersomnia',
    blurb: 'Sleep that never feels like enough.',
    lede: 'Excessive daytime sleepiness that rest doesn’t cure.',
    aka: 'oversleeping excessive sleepiness lethargy fatigue',
    what: 'Hypersomnia is persistent, heavy sleepiness during the day despite sleeping long hours at night. It feels like moving through thick fog, making waking up a prolonged struggle.',
    feels: [
      'Waking up feeling unrefreshed regardless of sleep duration',
      'Struggling to stay awake while sitting, reading, or working',
      'Heavy brain fog and slowed reaction times',
      'Needing multiple alarms or help to get out of bed',
    ],
    helps: [
      'Keep strict sleep and wake anchors seven days a week.',
      'Get natural morning sunlight into your eyes right away.',
      'Rule out nutritional deficiencies, thyroid issues, or apnea.',
      'Seek a medical sleep evaluation for targeted care.',
    ],
  },
  {
    id: 'insomnia',
    title: 'Insomnia',
    blurb: 'Lying awake when everyone else is asleep.',
    lede: 'When sleep feels like the only thing you cannot do.',
    aka: 'trouble sleeping restless awake night bedtime',
    what: 'Insomnia is more than an occasional poor night. It is difficulty falling asleep, staying asleep, or waking too early, coupled with daytime fatigue and frustration. Often, the anxiety about not sleeping becomes the very thing that keeps you awake.',
    feels: [
      'Staring at the ceiling or the clock',
      'Exhaustion in the body, but a racing mind',
      'Dreading bedtime as night approaches',
      'Brain fog and irritability the next day',
    ],
    helps: [
      'Get out of bed if you are awake after 20 minutes.',
      'Keep your wake-up time steady, even after poor sleep.',
      'Dim lights and screens an hour before resting.',
      'Wind down without expecting immediate sleep.',
    ],
  },
  {
    id: 'night-terrors',
    title: 'Night Terrors',
    blurb: 'Sudden, intense waking panic from deep sleep.',
    lede: 'Fear that starts before the waking mind has arrived.',
    aka: 'sleep terrors waking scream nightmare panic',
    what: 'Night terrors occur during deep non-REM sleep. Unlike nightmares, they are not story-driven dreams; they are sudden physiological surges of dread, sweating, and confusion, often leaving little or no memory by morning.',
    feels: [
      'Bolting upright with a racing heart and screaming',
      'Confusion and distress with no clear dream to recall',
      'Difficulty being comforted while partially asleep',
      'Lingering soreness or morning exhaustion',
    ],
    helps: [
      'Ensure the bedroom is quiet, dark, and safe from falls.',
      'Address underlying sleep debt or irregular hours.',
      'Gently reassure the person without shaking them awake.',
      'Consult a sleep clinician if episodes happen frequently.',
    ],
  },
  {
    id: 'ptsd',
    title: 'PTSD',
    blurb: 'When the alarm doesn’t turn off after danger passes.',
    lede: 'The mind continues defending against a threat that has ended.',
    aka: 'trauma flashbacks hypervigilance post traumatic',
    heavy: true,
    what: 'Post-Traumatic Stress Disorder can develop after experiencing or witnessing deeply distressing events. The nervous system stays trapped in survival mode, treating the memory as if it is happening right now.',
    feels: [
      'Intrusive memories or flashbacks that feel immediate',
      'Jumping at sudden sounds or scanning for threats',
      'Going out of your way to avoid reminders',
      'Emotional numbness, guilt, or sudden anger',
    ],
    helps: [
      'Grounding: name 5 things you can see, 4 you can touch.',
      'Remember you survived, and this moment is safe.',
      'Connect with a trauma-informed therapist.',
      'Evidence-based therapies like EMDR can help the brain file the memory away.',
    ],
  },
  {
    id: 'sleep-paralysis',
    title: 'Sleep Paralysis',
    blurb: 'Awake, aware, and unable to move.',
    lede: 'A temporary lag between mind waking and muscles catching up.',
    aka: 'waking up paralyzed hallucination night heavy chest',
    what: 'Sleep paralysis happens when your brain wakes up from REM sleep while the natural muscle relaxation of dreaming is still switched on. It lasts only seconds to a couple of minutes, but the feeling of being trapped can be deeply frightening.',
    feels: [
      'Conscious but unable to speak or move',
      'A heavy pressure on the chest',
      'Vivid, eerie shadows or sensations in the room',
      'A surge of panic that peaks and breaks',
    ],
    helps: [
      'Remind yourself: this is harmless and will pass in seconds.',
      'Focus on wiggling just a toe, a finger, or blinking.',
      'Keep a consistent sleep schedule to reduce episodes.',
      'Avoid sleeping flat on your back if it triggers attacks.',
    ],
  },
  {
    id: 'trichotillomania',
    title: 'Trichotillomania',
    blurb: 'The irresistible urge to pull hair.',
    lede: 'A repetitive habit that provides temporary tension release.',
    aka: 'hair pulling compulsive body focused bfrb',
    what: 'Trichotillomania is a body-focused repetitive behaviour characterized by recurrent pulling of one’s hair (scalp, eyebrows, eyelashes), often accompanied by attempts to resist and distress over hair loss.',
    feels: [
      'Mounting tension right before pulling or when resisting',
      'Relief, satisfaction, or grounding after hair is pulled',
      'Shame, guilt, or embarrassment about patchy hair loss',
      'Pulling unconsciously while reading, watching screens, or resting',
    ],
    helps: [
      'Wear textured rings, finger covers, or hold a fidget toy.',
      'Track triggers: boredom, studying, driving, or winding down.',
      'Use physical barriers like hats, headbands, or band-aids on thumbs.',
      'Habit Reversal Training (HRT) offers practical behavioral tools.',
    ],
  },
];

export const GROUPS: Group[] = [
  {
    id: 'mind',
    title: 'When your mind won’t quiet down',
    blurb: 'Overthinking, worry, anxious thoughts, uncertainty.',
    tag: 'Mind',
    banner: 'mind',
    topics: ['overthinking', 'anxiety', 'panic-attacks', 'intrusive-thoughts', 'decidophobia'],
  },
  {
    id: 'people',
    title: 'Being around people',
    blurb: 'Social anxiety, fear of judgment, feeling watched.',
    tag: 'People',
    banner: 'people',
    topics: ['social-anxiety', 'scopophobia', 'fear-of-rejection', 'people-pleasing', 'loneliness'],
  },
  {
    id: 'self',
    title: 'The way we see ourselves',
    blurb: 'Self-worth, body image, insecurity.',
    tag: 'Self',
    banner: 'self',
    topics: ['low-self-esteem', 'body-image', 'bdd', 'imposter-syndrome', 'fear-of-failure'],
  },
  {
    id: 'heavier',
    title: 'When things feel heavier',
    blurb: 'Depression, OCD, schizophrenia, and more.',
    tag: 'Heavier days',
    banner: 'heavier',
    topics: ['depression', 'ocd', 'schizophrenia', 'emotional-numbness', 'grief', 'dissociation'],
  },
  {
    id: 'phobias',
    title: 'Phobias & fears',
    blurb: 'Fears that feel bigger than they should be.',
    tag: 'Fears',
    thumb: 'phobias',
    topics: [
      'fear-of-failure',
      'fear-of-rejection',
      'decidophobia',
      'scopophobia',
      'agoraphobia',
      'claustrophobia',
    ],
  },
  {
    id: 'sleep',
    title: 'Sleep Difficulties',
    blurb: 'When the night won’t settle.',
    tag: 'Sleep',
    thumb: 'sleep',
    topics: ['insomnia', 'sleep-paralysis', 'night-terrors', 'hypersomnia'],
  },
  {
    id: 'trauma',
    title: 'Trauma & stress',
    blurb: 'When the past won’t stay in the past.',
    tag: 'Trauma',
    thumb: 'trauma',
    topics: ['ptsd', 'complex-ptsd', 'acute-stress-reaction', 'adjustment-disorder'],
  },
  {
    id: 'habits',
    title: 'Habits & urges',
    blurb: 'When you can’t stop even though you want to.',
    tag: 'Habits',
    thumb: 'habits',
    topics: ['gambling-disorder', 'gaming-disorder', 'trichotillomania', 'excoriation-disorder'],
  },
  {
    id: 'daily',
    title: 'Everyday weight',
    blurb: 'Stress, sleep, focus and the daily grind.',
    tag: 'Everyday',
    hidden: true,
    topics: ['stress', 'burnout', 'sleep-difficulties', 'procrastination', 'adhd', 'anger'],
  },
];

export const CURATED_IDS = ['mind', 'people', 'self', 'heavier'];

export const POPULAR: { id: string; sprite: 'aster' | 'ivy' | 'butterfly' | 'pressedFlower' | 'dandelion' | 'fern' }[] = [
  { id: 'anxiety', sprite: 'aster' },
  { id: 'social-anxiety', sprite: 'ivy' },
  { id: 'overthinking', sprite: 'butterfly' },
  { id: 'body-image', sprite: 'pressedFlower' },
  { id: 'depression', sprite: 'dandelion' },
  { id: 'schizophrenia', sprite: 'fern' },
];

export const MORE: { kind: 'group' | 'topic'; id: string; thumb: ThumbKey }[] = [
  { kind: 'group', id: 'phobias', thumb: 'phobias' },
  { kind: 'group', id: 'sleep', thumb: 'sleep' },
  { kind: 'group', id: 'trauma', thumb: 'trauma' },
  { kind: 'group', id: 'habits', thumb: 'habits' },
];

export const EXPLORE_TOPIC_IDS = [
  'loneliness',
  'grief',
  'burnout',
  'imposter-syndrome',
  'people-pleasing',
  'procrastination',
  'sleep-difficulties',
];

export const RAIL_IDS = EXPLORE_TOPIC_IDS;

const BY_ID: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export function getTopic(id?: string): Topic | undefined {
  return id ? BY_ID[id] : undefined;
}

export function getGroup(id?: string): Group | undefined {
  return GROUPS.find((g) => g.id === id);
}

export function topicsOf(group: Group): Topic[] {
  return group.topics.map((id) => BY_ID[id]).filter(Boolean);
}

export function allTopics(): Topic[] {
  return [...TOPICS].sort((a, b) => a.title.localeCompare(b.title));
}

export function groupsOf(topicId: string): Group[] {
  return GROUPS.filter((g) => g.topics.includes(topicId));
}

export function tagOf(topicId: string): string {
  return groupsOf(topicId)[0]?.tag ?? 'Topic';
}

export function relatedTo(topicId: string, n = 3): Topic[] {
  const seen = new Set<string>([topicId]);
  const out: Topic[] = [];
  for (const g of groupsOf(topicId)) {
    for (const id of g.topics) {
      if (!seen.has(id)) {
        seen.add(id);
        out.push(BY_ID[id]);
      }
    }
  }
  return out.slice(0, n);
}

export function searchTopics(query: string): Topic[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const score = (t: Topic) => {
    const title = t.title.toLowerCase();
    if (title.startsWith(q)) return 0;
    if (title.includes(q)) return 1;
    if (t.blurb.toLowerCase().includes(q) || (t.aka ?? '').includes(q)) return 2;
    if (t.lede.toLowerCase().includes(q) || t.what.toLowerCase().includes(q)) return 3;
    return 9;
  };
  return TOPICS.map((t) => ({ t, s: score(t) }))
    .filter((x) => x.s < 9)
    .sort((a, b) => a.s - b.s || a.t.title.localeCompare(b.t.title))
    .map((x) => x.t);
}
