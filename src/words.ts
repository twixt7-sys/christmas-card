/*
  EVERY WORD ON THE CARD LIVES IN THIS FILE.

  How to edit it safely:
  - Change only the text between the ` marks. Keep the ` marks and the commas.
  - Write {name} anywhere and it becomes the name your friend typed.
  - In a letter, leave an empty line between paragraphs.

  Everything here is written to be true for anyone who opens the card, whether
  you're close or have only met a few times.
*/

export interface MessageSet {
  /** A short label that nobody sees. Each set needs a different one. */
  id: string;
  /** The short lines that appear one at a time after the gift opens. */
  messages: string[];
  /** The long letter. "Dear {name}," and your signature are added for you. */
  letter: string;
}

export interface SecretNote {
  names: string[];
  note: string;
}

/* ------------------------------------------------------------------ */
/* HOW THE LETTER ENDS. Two lines: the ending, then your name.         */
/* ------------------------------------------------------------------ */

export const signOff = `Your friend,`;
export const signedBy = `Twixt`;

/** How fast the letter types itself, in letters per second. Most people read about 20 to 25. */
export const typingSpeed = 31;

/* ------------------------------------------------------------------ */
/* SECRET NOTES. An extra line that only certain friends see.          */
/*                                                                     */
/* Copy the example, remove the two slashes in front of each line, and */
/* list every way that friend might type their name. Capital letters   */
/* and accents don't matter. Anyone who types the same name will see   */
/* the note, and the text can be read in the public code, so keep it   */
/* to things you wouldn't mind others seeing.                          */
/* ------------------------------------------------------------------ */

export const secretNotes: SecretNote[] = [
  // {
  //   names: [`Sam`, `Samantha`, `Sammy`],
  //   note: `You still owe me a rematch.`,
  // },
];

/* ------------------------------------------------------------------ */
/* THE FIRST LINE. One is picked at random for the silent opening.     */
/* ------------------------------------------------------------------ */

export const openings: string[] = [
  `You survived a year that asked more from you than it ever admitted.`,
  `Someone still thinks about a kind thing you said. You've forgotten saying it.`,
  `Nobody saw how hard some of those mornings were. You got up anyway.`,
  `The year is almost over, and you are still here.`,
  `You can live a long time on one kind sentence.`,
  `We only find out later which days were the good ones.`,
  `Everyone you've ever met, you could have missed by five minutes.`,
  `Some of the people who saved you thought they were only saying hello.`,
  `One day you will miss an ordinary evening from this year.`,
];

/* ------------------------------------------------------------------ */
/* THE LAST WORDS. One is picked at random for the ending.             */
/* ------------------------------------------------------------------ */

export const closings: string[] = [
  `If you received this, you have been an important part of my life, however small it felt to you. Thank you, {name}.`,
  `We may not talk much, {name}. I still wanted you to have this. Thank you for being part of my life.`,
  `If this reached you, our paths crossed somewhere, and I'm glad they did. Thank you, {name}.`,
  `A life is made of the people in it, and you're one of the people in mine. Thank you, {name}.`,
  `Rest assured, {name}. You're doing great. If you received this, I'm thankful you've been part of my life.`,
  `I don't know what next year will bring you. I hope it's gentle. You've been part of my life, and I'm grateful. Thank you, {name}.`,
];

/* ------------------------------------------------------------------ */
/* SEND ONE BACK. The message your friend can send you at the end.     */
/* They can still change it in their chat app before sending.          */
/* ------------------------------------------------------------------ */

export const replies: string[] = [
  `I opened your card. I needed that more than I expected. Thank you, and Merry Christmas.`,
  `Just finished your letter. Thank you for thinking of me. Merry Christmas to you too.`,
  `I lit the star. Merry Christmas, and I hope next year is kind to you.`,
];

/* ------------------------------------------------------------------ */
/* THE LETTERS. Each visit shows one complete set.                     */
/* ------------------------------------------------------------------ */

export const sets: MessageSet[] = [
  // The letter from last year's card, word for word
  {
    id: `last-christmas`,
    messages: [
      `you made it through.`,
      `some days you showed up tired.`,
      `some days you weren't sure at all.`,
      `you showed up anyway.`,
      `i wrote something about that last christmas.`,
      `it's still true.`,
    ],
    letter: `christmas has this quiet way of showing us what actually mattered this year. not the plans that worked out, not the wins people saw from the outside, but the fact that you are still here. still standing. still choosing to be kind in a world that makes that choice hard sometimes.

you survived a year that asked more from you than it ever admitted. there were days you showed up tired, unsure, maybe even discouraged, and you showed up anyway. that counts. it counts more than perfection ever could.

being a good friend is not about having the right words or fixing things. it is about staying. listening. caring and just being there even when you are tired yourself. if you did that this year, even once, you did something quietly brave. and if you tried, even when you fell short, that still matters.

being a great person is not loud. it is found in the small decisions no one claps for. choosing patience. choosing honesty. choosing to keep your heart soft when it would be easier to shut it down. those choices shape a life more than any milestone ever will.

this christmas, i hope you let yourself rest without guilt. i hope you feel proud of how far you made it, even if the road does not look how you imagined. i hope you remember that your presence alone has value, that you do not need to earn your worth by suffering or proving anything.

thank you for surviving. thank you for caring. thank you for being someone who tries to leave people a little warmer than you found them.

you are enough as you are, right here, right now.

you did it.

and I'll be here, cheering you on, every step of the way.

merry christmas. :)`,
  },
  {
    id: `nobody-clapped`,
    messages: [
      `There are things you did this year that nobody clapped for.`,
      `Getting up on the bad mornings.`,
      `Being patient when you had none left.`,
      `Crying, washing your face, and going back out.`,
      `Most people never knew.`,
      `I think someone should say it out loud.`,
    ],
    letter: `I don't know everything your year asked of you. We may not have talked much, or you may have been careful not to let it show. Most people are. But I know there were things, because there always are.

So this is for the parts nobody saw. The morning you sat on the edge of the bed a little longer than usual, and then stood up. The message you answered with "I'm okay" because the true answer was too long. The time you cried, washed your face, and walked back into the room as if you'd only gone to get water. The day you were running on nothing and still asked somebody else how they were.

There are no photos of any of that. You may not even remember most of it, because you were too busy getting through to notice that you were being brave.

I wanted one person to say it to you before the year ended. It must have been hard, and you did it anyway.

You carried your share, and sometimes you carried somebody else's. You were gentler than you had to be. If you lost your patience now and then, or cancelled plans, or went quiet for a while, that's what tired people do, and it doesn't cancel any of the rest.

So please don't spend these last few days adding up what you didn't finish. Let it be unfinished. Sit down somewhere warm. Let somebody else get up to answer the door. Take the last piece of the thing you like.

And if nobody has told you lately, then let it be me, even if I'm not the person you expected to hear it from. I'm proud of you. I'm glad you're here. Wherever you were standing this year, it was a little warmer there.`,
  },
  {
    id: `this-is-me-asking`,
    messages: [
      `Some people always remember to ask.`,
      `"Did you eat?" "Did you get home safe?"`,
      `Everyone feels a bit better around them.`,
      `Then they go home, and nobody asks them anything.`,
      `If that was you this year,`,
      `this is me asking.`,
      `How are you, {name}?`,
    ],
    letter: `I'll start with the question, because people hardly ever ask it properly. How are you? I don't mean the short version we give each other in hallways. How have you really been?

You don't have to send me an answer. You can just give it to yourself, here, where nobody's waiting for you to hurry up. Take as long as you like.

If the answer is good, then I'm happy for you, and I hope you let yourself enjoy it without waiting for something to go wrong.

If the answer is "tired," I'm not surprised. It was that kind of year for a lot of us, me included. I got through mine, but I wouldn't say I did it gracefully. What I learned is that nearly everyone is carrying something, and nearly everyone is polite about it. You can stand next to somebody for months and never find out they were barely holding on.

I've wondered how many times that happened around me this year. How many times somebody said "I'm fine," and I nodded, and we both walked on. If you were ever that person and I missed it, I'm sorry. I'd like to get better at noticing.

You're allowed to need things, you know. You're allowed to be the one who gets asked. You can let someone else carry the heavy bag for a while, and they won't think less of you. They'll probably be relieved, because now they can stop pretending that theirs is light.

I can't fix what this year did. But you crossed my mind, and I hoped you were all right, and I still do. If it gets dark and you can't think of anybody to write to, write to me. It doesn't matter how long it's been or how well we know each other. I'd rather get a strange message at midnight than find out later that you needed someone and couldn't think of who.

Did you eat today? Go and get something. I'll wait.`,
  },
  {
    id: `the-child-you-were`,
    messages: [
      `Do you remember being small at Christmas?`,
      `Counting the days.`,
      `Asking every morning if it was today.`,
      `Trying to stay awake, and failing.`,
      `That child is still around, you know.`,
      `I've been wondering what they'd think of you.`,
    ],
    letter: `Imagine the child you used to be walks in right now and sits down across from you. They have the haircut from the old photos. Their feet don't reach the floor. They're looking at you very carefully.

What do you think they'd say?

I think you're expecting them to be disappointed. I think you have a list ready, of things you haven't done and places you haven't been, and the person you thought you'd be by now.

But children don't look at that. I think they'd stare at you and say, you have your own keys? You can stay up as late as you want? You can buy ice cream and nobody stops you? They'd think you were the most amazing person they'd ever met.

And then they'd ask the serious one, the one they'd been saving. The thing I'm scared of. Does it go away?

You'd know exactly which thing. And you could tell them. You could say that some of it went away, and some of it you got bigger than. You could say that every single night they were sure they wouldn't get through, they got through. They wouldn't need to take your word for it, because there you are.

I think they'd be so relieved. I think they'd fall asleep right there against your arm.

If you've been talking to yourself this year in a way you'd never talk to that child, I'd like to ask you to stop, because they can still hear you. They did nothing wrong. They were only small, and then they grew up into you, and it was a lot of work, and nobody thanked them for it.

I know you and I might not be close, and this is a strange thing to send someone. But I had a hard year, and it helped more than I expected to be a little gentler with the person I've been all along. I wanted to pass that on.

So get them something this Christmas. Something small. The sweet thing you were only allowed to have one of. The cartoon. An afternoon with nothing in it. Let them stay up late.

You're the grown-up now. You're allowed to say yes.`,
  },
  {
    id: `wherever-you-are`,
    messages: [
      `Someone is working tonight.`,
      `Someone is on a bus home with a box on their lap.`,
      `Someone is holding up a phone so everybody can wave.`,
      `Not everyone gets to be where they want to be at Christmas.`,
      `I don't know where you're reading this.`,
      `I'm just glad it found you.`,
    ],
    letter: `I don't know where you are right now. You might be in a house full of noise with a plate on your knees. You might be on a break at work, reading this with one thumb. You might be in a room far from home with the door closed, because a video call ended a few minutes ago and you haven't put the phone down yet.

If it's the last one, let me stay a bit longer.

There's a moment at the end of those calls. Everyone waves at once, and somebody can't find the button, and they're all laughing and leaning in too close. Then the screen goes dark, and the only face left is yours. I think that might be the loneliest second in the world, and I think a great many people are having it this week. It feels like it's only you because everyone's in a different room.

People who are far away are often far away for love. They left so that someone could study, or the roof could be fixed, or there'd be something good on the table. They miss the birthdays, and nobody quite says thank you, because if you say it properly you'll both start crying. If that's you, or if you're the one at home waiting for somebody like that, thank you. Someone should say it.

And if home is nearby but you don't feel you can go, that's a kind of far away too. I'm sorry. I hope there's a place soon that feels the way home is supposed to.

I had a hard year. What I kept noticing was how often I felt alone while there were people around who would have been glad to know. So I decided to write to everyone this time, close or not. You and I may have only spoken a few times. But I know you're out there, and I didn't want tonight to go by without somebody knocking on your door.

So, knock knock. It's only me. I didn't bring anything. I just wanted you to hear that someone was there.

They'll call again soon. And one of these years you'll be the one coming up the road with too many bags, and somebody will see you from the window, and the whole house will run outside in their slippers.`,
  },
  {
    id: `small-things-you-forgot`,
    messages: [
      `Another year is almost over.`,
      `It wasn't an easy one for me.`,
      `I thought I'd remember the big days.`,
      `What stayed with me is much smaller.`,
      `Someone holding a door and waiting.`,
      `Someone saving a seat.`,
      `Someone saying my name like they were glad to see me.`,
      `People do these things and forget them.`,
      `I didn't forget.`,
    ],
    letter: `It's late and it's quiet, and I've been trying to work out why I'm writing to so many people this year, including some I don't see very often.

It was a hard one. I won't go through all of it here. There were stretches where getting to the end of the day was the whole plan, and I did that, one day after another, until somehow it was December.

People ask what gets you through a year like that, and I think they expect a big answer. I only have small ones. Somebody laughed at my joke when it wasn't that funny. Somebody asked me a question and then really listened. Somebody nodded at me across a room on a day when I'd felt invisible since morning. None of them knew what kind of day it was. They were only being decent, and it held me up.

So I've stopped believing that you have to be close to someone to matter to them. You can do it in passing. You can do it in thirty seconds, on your way somewhere else, and never hear about it.

That's why this is coming to you. Maybe we've shared a lot. Maybe we've only shared a classroom, or a project, or a few good conversations. Either way you were one of the people in my days, and I'm thankful for the people in my days. If you did something kind, you probably don't remember it. That's how it usually goes with the things that help the most.

And I can't be the only one. There's somebody out there who had a better afternoon because of you, and they never told you. They thought about it on the way home, and then the traffic light changed. So I'll say it for them. Thank you. It counted.

I hope this Christmas gives a little of it back. I hope someone saves you a seat. I hope someone hears you coming in and is glad before they even turn around.

And on the days next year when you're sure you don't make a difference to anybody, please remember that you wouldn't know. You really wouldn't know.`,
  },
  {
    id: `you-can-stop-now`,
    messages: [
      `We made it to December.`,
      `I wasn't always sure I'd get to say that.`,
      `Some of this year was heavy.`,
      `Maybe some of yours was too.`,
      `You might not have told anyone.`,
      `That's all right.`,
      `You can put it down for a minute.`,
      `Nobody needs you to be strong here.`,
    ],
    letter: `We made it. I know that's a small thing to say, but I've thought about it a lot this week, and it's the truest sentence I have.

This year asked for more than I thought I had. There were days I did well, and days I only looked like I was doing well. If you saw me on one of the second kind and couldn't tell, that's all right. I was working hard at it.

I suspect you had a few of those yourself. I suspect there was a week this year that you'll never really explain to anybody. There's no good way to start that conversation, so when people ask, you say you were busy.

I used to think being strong meant getting through things without needing anyone. I don't believe that anymore. Look closely at anybody who got back up this year, and you'll find other people in the story. Someone who kept the food warm. Someone who sat there and didn't ask. A stranger who let them go first. I had some of those. I hope you did.

And if you didn't, if you really did do this year on your own, then I want to stop here for a second. I'm sorry. That must have been so quiet. You should have had someone.

Nobody gives out medals for arriving at December, and they should. There should be somebody at the door with a blanket and a bowl of something hot, who takes the bag off your shoulder and says you can stop now, you're here, you did it.

So let me be that person for as long as this letter lasts. You can stop now. You're here. You did it.

Rest for a while. Next year can wait outside for a few days. And when you do open the door to it, I hope you go in knowing that somebody was glad you came this far.`,
  },
  {
    id: `see-you`,
    messages: [
      `Maybe we talk all the time.`,
      `Maybe it's been months.`,
      `Maybe we've only ever said hello.`,
      `You still ended up with this card.`,
      `I'd like to tell you why.`,
    ],
    letter: `Maybe we spoke yesterday. Maybe it's been so long that you had to think for a second about who this was from. Either way, I'm happy you opened it.

I've been thinking about how many people pass through a life. Somebody sits beside you for one school year, and you know their laugh and the way they hold a pen. Then one day you see each other for the last time, and neither of you knows it. There's no goodbye. You both just say "see you."

Nobody's angry and nobody's at fault. Life gets loud, and a person you used to see every day turns into a name you scroll past and feel a little warm about.

This year was hard enough that I stopped being shy about that feeling. So I'm saying it to everyone I can reach, including people I couldn't call a close friend, including people who might find this a bit much. I'm glad we met. I'm glad it was you who was there, in that class or that job or that group chat or wherever it was, out of everyone it could have been.

You might think you're a small part of my story. But when I look back on any good time in my life, it's full of people who'd say they were hardly in it. They're in the background, laughing at something. Take them out and it's a different picture.

You're in some of mine. I hope I'm in some of yours, somewhere near the edge, doing something stupid.

If we never get much closer than this, that's all right. I'll still be happy when I hear that things are going well for you. I'll still hope you're warm tonight, and that the people around you know what they have.

And if you ever feel like telling me how you've been, I'd love to know. You don't need to apologize for the time. I didn't keep track of it either.

See you.`,
  },
  {
    id: `before-the-food-comes`,
    messages: [
      `There are things people meant to tell you this year.`,
      `They thought of it on the way home.`,
      `They typed it, and then deleted it.`,
      `It seemed like too much for a normal Tuesday.`,
      `So you never found out.`,
      `The year is running out of Tuesdays.`,
      `Let me say a few of them.`,
    ],
    letter: `Here's what usually happens. Someone thinks something good about you, and they really mean it. Then they look at it and decide it's too much, too serious for a conversation that was about lunch, and they send a laughing face instead.

I did that all year. I did it with people I've known forever and with people I'd barely met. I'd think, they look exhausted and they're still being nice to everyone. And I'd say nothing, because who says that?

So there's a whole pile of good things about you that you've never heard. I'm sure of it. Two people were talking once, and your name came up, and one of them said you were one of the good ones, and the other one said yes, really. Then the food came, and nobody thought to tell you.

I can't give you the whole pile, but I can guess at what's in it.

People feel easier when you walk in. That time you apologized for talking too much, nobody had been thinking it. Someone still uses a thing you taught them. Someone got through a bad week on an ordinary remark you made. Someone looks up to you, and they'd be embarrassed if you found out.

You're harder on yourself than any of them would ever be. I hope that gets quieter next year. I'd like you to see yourself, for one afternoon, the way you look to somebody who's happy you came.

I'm telling you now because people save their best words for funerals. They stand up and say the most beautiful things, in front of everyone, about the one person who can't hear it. I've never understood why we wait.

So please hear it today, while you're sitting there in your socks. You're good to have around. If this year hurt you, it wasn't because you weren't enough.

Is there someone you've been meaning to tell? You don't have to write it well. I'm not sure I did. Just send it before the food comes.`,
  },
  {
    id: `you-dont-have-to-be-merry`,
    messages: [
      `If this year took something from you, I'm sorry.`,
      `You don't have to be cheerful tonight.`,
      `You can be tired and still be here.`,
      `You can be a mess and still be loved.`,
      `It took me most of this year to learn that.`,
      `So there's no rush.`,
      `Sit down for a minute.`,
      `I wrote you something.`,
    ],
    letter: `Before anything else: you don't have to be merry. I know that's the word on the card. But I had a hard year, and I know what it's like when everyone's lights are blinking at you and you feel about a hundred miles away from all of it. If that's where you are, stay there as long as you need.

And if you're having a wonderful December, good. Keep this letter for later. Everybody needs it eventually.

Hard times make you feel like the only one. You look around and everyone seems to be managing. Then one evening somebody tells you the truth about how they've been, and you find out they were managing the same way you were, which is to say barely, and with a smile on.

So I'll go first. It was hard. There were nights I tried to add up the day and couldn't make it come out right. Then morning came anyway, and there was something warm to drink, and I got up. That's most of how it went. I kept waiting for one big moment where it all turned around, and there wasn't one. It turned slowly, in ordinary hours, while I was doing other things.

I don't know what yours looked like. Maybe you lost someone. Maybe you lost a plan you'd had since you were small. Maybe nothing happened that you could point to, and you were sad anyway, and then you felt guilty about being sad. You don't need a good enough reason. If it was heavy, it was heavy.

I'm not very good at praying. Mostly I ask God to look after people and hope I've said it right. That includes you, whatever you believe.

Here's what I'd ask for. A full night's sleep. A day when the heavy thing is still there, but you put it down for an hour without noticing. Somebody who brings you something warm without being asked. And some evening not too far from now when you laugh at something, properly, and realize halfway through that it's been a while, and that it's back.

It does come back. I couldn't have promised you that in the middle of this year. I can now.

Until then, you aren't behind, and you aren't a burden, and you don't owe anyone a better mood. I'm glad you're here. If you only keep one line of this letter, keep that one.`,
  },
  {
    id: `there-you-are`,
    messages: [
      `When you come home late, there's sometimes one light left on.`,
      `Nobody says anything about it.`,
      `Someone just thought of you before they went to bed.`,
      `Some of this year felt like walking home in the dark.`,
      `Maybe it did for you too.`,
      `So I left one on.`,
      `This one's yours, {name}.`,
    ],
    letter: `There's a thing people do that I've always loved. Someone's out late, and whoever goes to bed first leaves a light on for them. It costs almost nothing. There's no note with it. But if you've ever come home tired and seen that one yellow window, you know it says quite a lot.

I thought about that often this year. It was a hard one, and for some of it I felt like I was walking home in the dark and the walk kept getting longer. I'm home now. I'm all right. But I remember what helped.

The funny thing is that most of the lights weren't even for me. They were just people being good in their own houses, and I happened to walk past. Someone being patient with an old man at a counter. Someone laughing on the phone with their mother. You see a thing like that on a bad night and you think, all right, it's still there. And you keep walking.

I think you've been one of those for somebody. I'd bet you didn't know it was on. You thought you were only being polite, or doing your job, or that you hadn't done anything at all. From out on the road, they could see it for miles.

And if you're the one who's still walking tonight, then think of this card as a window. It isn't much. I don't know what the road's been like, or how far you have left. But somebody thought of you, and put a light on, and hoped you'd see it.

They say the first Christmas had a light in it too, and some tired people who followed it a long way without being sure what they'd find. When they got there it was a baby in a borrowed room. It can't have been what they were expecting. They knelt down anyway.

So I won't wish you an easy year. I don't get to decide that, and you'd see through it. I wish you enough light for the next few steps, and someone beside you for the rest, and a door at the end of it where they hear you coming and say, "There you are."

Come in. It's cold out there. We saved you some food.`,
  },
  {
    id: `say-their-name`,
    messages: [
      `December makes you count things.`,
      `How many years. How many Christmases.`,
      `Who's at the table this time.`,
      `Who used to be.`,
      `Some houses are setting one plate less this year.`,
      `If yours is one of them, I'm so sorry.`,
      `This one's for them, too.`,
    ],
    letter: `When you're a child, Christmas takes forever to come. Then you grow up and it starts arriving early, a little sooner every year, until one day you're hanging up the same decorations and thinking, didn't I just take these down?

Somewhere in there, the table changes. People move away. Somebody new arrives and laughs too loudly, and you like them. And then there's the Christmas with an empty chair, when nobody says anything, but everyone sets the plates down a little more slowly.

If this is that Christmas for you, I won't tell you that they'd want you to be happy. You've probably heard that enough. I'll only say that you can laugh at dinner and cry in the kitchen in the same hour, and both of them are for the same person.

I believe they're all right. I believe God looks after people better than we ever managed to. And I think if they could see you this year, getting up, trying, making the recipe the way they used to and getting it slightly wrong, they'd be so proud they wouldn't know what to do with their hands.

If your table is full this year, then do something for me. Halfway through dinner, stop talking for a few seconds and look around it. Look at who's chewing, and who's complaining, and who's telling the story everyone has heard. It won't look like much. One day you'd give almost anything to sit back down in that chair, on that exact noisy night.

We each get a certain number of these, and nobody tells us the number. I used to find that sad. This year I mostly found it useful. It makes a lot of questions easy. Should I call? Yes. Should I go, even though I'm tired? Yes. Should I tell them? Yes, and tonight would be good.

You and I might never sit at the same table. We might not know each other's families, or the names that go with each other's empty chairs. But out of all the years there have ever been, you and I got the same ones. I'm glad about that.

So call them, if you can. And if you can't, say their name out loud tonight. I think they'd like to hear it.`,
  },
  {
    id: `four-seconds-off`,
    messages: [
      `This year wasn't funny.`,
      `Parts of it were, though.`,
      `And those are the parts I kept.`,
      `Someone made me laugh on a day I'd planned on being miserable.`,
      `It's hard to explain what that does.`,
      `It's like somebody opening a window.`,
      `I hope someone did that for you this year.`,
    ],
    letter: `I'd like to formally complain about this year. It was too long, it was badly organized, and several parts of it should have been sent back.

I can joke about it now, which is how I know I'm through it. There was a while when I couldn't, and that scared me a little. You don't notice it leaving. You only notice that everything has gone the same flat color and you've been tired for weeks.

What brought it back was people, and some of them weren't even people I knew well. Somebody said something so stupid, at such a wrong moment, that I laughed before I could decide not to. And once you've laughed, the day has a crack in it and some air gets in. You remember you were a person before all this, and that you'll be one after.

We thank people for advice and for favors. We hardly ever thank anyone for being good to be around. So if you made somebody laugh this year, if you sent something ridiculous at the right time, or did the voice, or tripped in front of everyone and took a bow, thank you. Someone might have been having the worst day of their life, and you gave them four seconds off.

I also know that the ones who keep things light for everybody are sometimes carrying the most. They make the whole table laugh, and then they get home and sit in the dark for a while before turning anything on. If that's you, I hope you have one person you can be boring with, and sad with, who'd still pick you first.

You don't have to be entertaining to be wanted. Turn up quiet, if you're quiet. People will move over and make room.

For next year I wish you a great deal of nonsense. I wish you the kind of laughing that hurts, about something you'll never be able to explain to anyone afterward. I wish you loud rooms and good food and no complaint letters.

And when something goes wrong, because it will, I hope there's somebody next to you who stays serious for exactly as long as you need, and then says something stupid.`,
  },
];

/* ------------------------------------------------------------------ */
/* BUTTONS AND SMALL INSTRUCTIONS                                      */
/* ------------------------------------------------------------------ */

export const ui = {
  askName: `What's your name?`,
  nameLabel: `Your name`,
  nameButton: `Come in from the cold`,
  nameMissing: `Type your name first, so I know who this is for.`,
  greeting: `Merry Christmas, {name}.`,
  greetingSub: `This is my gift for you:`,
  hold: `Hold the gift for 3 seconds`,
  holdAgain: `Almost. Hold it a little longer.`,
  tapHint: `Tap to go on. Hold to stay.`,
  letterHint: `Tap to see all of it`,
  scrollHint: `Scroll to read`,
  dear: `Dear {name},`,
  secretIntro: `And one thing that's only for you:`,
  letterDone: `There's one more thing`,
  lastLight: `There's one light left, {name}. I saved it for you.`,
  lastLightButton: `Light the star`,
  finale: `Merry Christmas`,
  touchSky: `Touch the sky.`,
  wish: `Make a wish`,
  /** Shown one line at a time. */
  wishWords: [`close your eyes,`, `say your prayers,`, `and make a wish.`],
  wishDone: `I'm done praying`,
  wishGone: `It's on its way.`,
  readAgain: `Read the letter again`,
  letterClose: `Back to the tree`,
  reply: `Send one back`,
  replyCopied: `Copied. Paste it in our chat.`,
  again: `Open another gift`,
  soundOn: `Turn sound off`,
  soundOff: `Turn sound on`,
};
