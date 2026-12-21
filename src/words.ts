/*
  EVERY WORD ON THE CARD LIVES IN THIS FILE.

  How to edit it safely:
  - Change only the text between the ` marks. Keep the ` marks and the commas.
  - Write {name} anywhere and it becomes the name your friend typed.
  - In a letter, leave an empty line between paragraphs.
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
  `Somebody carried you this year and never knew they were doing it.`,
  `One day you will miss an ordinary evening from this year.`,
  `You can live a long time on one kind sentence.`,
  `We only find out later which days were the good ones.`,
  `Every friend you have, you could have missed by five minutes.`,
  `The year is almost over, and you are still here.`,
  `Nobody gets through a winter alone.`,
  `Some of the people who saved you thought they were only saying hello.`,
];

/* ------------------------------------------------------------------ */
/* THE LAST WORDS. One is picked at random for the ending.             */
/* ------------------------------------------------------------------ */

export const closings: string[] = [
  `If you received this, you have been an important part of my life. Thank you, {name}.`,
  `This only goes to people my life would be smaller without. Thank you, {name}, for being one of them.`,
  `You're reading this because you have been an important part of my life. You still are. Thank you, {name}.`,
  `If this reached you, then somewhere along the way you became part of my life, and I'm better for it. Thank you, {name}.`,
  `A few people got me through this year. If you received this, you were one of them. Thank you, {name}.`,
  `Whatever next year brings, you have already been an important part of my life. Nothing changes that. Thank you, {name}.`,
];

/* ------------------------------------------------------------------ */
/* SEND ONE BACK. The message your friend can send you at the end.     */
/* They can still change it in their chat app before sending.          */
/* ------------------------------------------------------------------ */

export const replies: string[] = [
  `I opened your card. Thank you. I'm really glad you're in my life too. Merry Christmas.`,
  `Just finished your letter. I didn't know, and I'm glad you told me. Merry Christmas.`,
  `I lit the star. Merry Christmas, and thank you for this.`,
];

/* ------------------------------------------------------------------ */
/* THE LETTERS. Each visit shows one complete set.                     */
/* ------------------------------------------------------------------ */

export const sets: MessageSet[] = [
  {
    id: `small-things`,
    messages: [
      `Another year is almost over.`,
      `It wasn't an easy one for me.`,
      `Looking back, I expected to remember the big days.`,
      `What I remember is smaller than that.`,
      `A message that came at the right time.`,
      `Someone laughing before the joke was finished.`,
      `Someone asking if I'd eaten.`,
      `None of it looked important while it was happening.`,
      `So I wrote it down for you.`,
    ],
    letter: `It's late, and it's quiet, and I've been trying to work out how to explain this year to someone who means something to me.

It was a hard one. I won't go through all of it here. There were stretches where getting to the end of the day was the whole plan, and I did that, one day after another, until somehow it was December.

People ask what gets you through a year like that, and I think they expect a big answer. I don't have one. What I have is a lot of small things. A reply that came when I needed one. A stupid video sent for no reason. Someone saying "text me when you get home" and meaning it. Ten minutes of talking about nothing, which turned out to be the best ten minutes of the week.

The strange part is that the people who did those things have no idea. You don't know which ones were yours. You'd probably say you didn't do anything. I've noticed that the people who help most always say that.

So I want to tell you while I have the chance, because we're all bad at this. We wait for birthdays and goodbyes. We assume people know. I assumed you knew, and then I thought about how rarely I know it about myself, and I realized you might not.

You made this year lighter. You did it by being the way you normally are, on days when I was carrying more than I let on.

I hope you get some rest now. I hope there's food you like and someone to eat it with. I hope that sometime in the next few days you have one completely ordinary evening, warm and a bit boring, with nowhere to be, and that you notice it while it's still going on.

And if next year is heavy for you, I hope you'll let me do for you what you did for me. It doesn't have to be a big thing. I know now how far the small ones go.`,
  },
  {
    id: `we-made-it`,
    messages: [
      `We made it to December.`,
      `I wasn't always sure I'd get to say that.`,
      `Some of this year was heavy.`,
      `Some mornings I started out tired.`,
      `But there were people in it.`,
      `They couldn't fix anything.`,
      `They just stayed close enough to hear.`,
      `You were one of them.`,
      `There's something I want to tell you.`,
    ],
    letter: `We made it. I know that's a small thing to say, but I've thought about it a lot this week, and it's the truest sentence I have.

This year asked for more than I thought I had. There were days I did well, and days I only looked like I was doing well. If you saw me on one of the second kind and couldn't tell, that's all right. I was working hard at it.

I used to think being strong meant getting through things without needing anyone. I don't believe that anymore. Every time I managed to stand back up this year, there was a person somewhere in the story. Sometimes they were right next to me. Sometimes they were far away, living their own life, and just knowing they existed was enough to make the day feel less empty.

You're one of those people for me. I don't think I've ever said it that plainly.

You didn't have to solve anything. Most of what was hard couldn't be solved anyway, only lived through. But it's different, living through something when you know there are people who'd be glad to hear you came out the other side. I thought about that more than once. I thought about who I'd want to tell.

So I'm telling you. I came out the other side. I'm a bit more tired and a bit slower to judge people, and much less interested in things that don't matter. I'm grateful in a way I wasn't last December, because now I know what it's made of.

I don't know what kind of year you had. If it was a good one, I'm so happy for you, and I want to hear about it. If it was a hard one, then I hope you're reading this sitting down, with your shoulders lowered, and I hope you know that making it here counts. Nobody gives out medals for it. They should.

Rest for a while. Next year can wait a few days. You've done enough with this one, and I'm proud of you for it, even the parts you haven't told me about.`,
  },
  {
    id: `where-we-left-off`,
    messages: [
      `Maybe we talk all the time.`,
      `Maybe it's been months.`,
      `Life got loud for everyone this year.`,
      `And still, some people stay close.`,
      `A song comes on, and there they are.`,
      `You never have to start over with them.`,
      `You just pick up where you left off.`,
      `That's how it is with you.`,
    ],
    letter: `Maybe we spoke yesterday. Maybe it's been months, and this is the first you've heard from me in too long. If it's the second one, I'm sorry, and I hope you know it was never about you.

This year pulled me under a little. When things are hard it's easy to go quiet. You answer messages in your head and forget to send them. You tell yourself you'll call when you're in a better mood, and the better mood takes a month to show up, and by then it feels strange to call. I think a lot of good friendships have gone missing that way, with nobody angry and nobody at fault.

I don't want that to happen with the people I care about. I don't want it to happen with you.

Here's what I've learned. There are friends you have to keep up with, and there are friends who keep. You can leave them for a season and come back, and the chair is still where you left it. Nobody makes you explain. Someone says something ridiculous in the first five minutes, and the months fold up like they were nothing.

I don't take that lightly anymore. It's one of the best things one person can give another: the feeling that nobody is keeping score, and that you never have to earn your way back in.

You've given me that. On days when I felt I'd fallen behind on everything, it helped to know there was at least one place where I hadn't.

So this is me, showing up at the door with snow on my shoes. I don't have a good excuse and I didn't bring much. I just wanted to see your face, or at least picture it while you read this.

Tell me how you are. The real answer, please, however long it is. It doesn't have to be today. Whenever you get to it I'll be glad, and I won't ask what took you so long.`,
  },
  {
    id: `meant-to-say`,
    messages: [
      `There are things I meant to say this year.`,
      `I typed some of them and deleted them.`,
      `It never seemed like the right moment.`,
      `You don't interrupt a normal Tuesday to tell someone they matter.`,
      `But the year is running out of Tuesdays.`,
      `So I'm saying it now.`,
    ],
    letter: `Here's what usually happens. I think of something good about a friend, something I really mean, and then I look at it and decide it's too much. Too serious for a chat that was about lunch. So I send a laughing face instead, and the real thing goes back to wherever those things are kept.

I've done that to you. Probably more than once.

This year was hard enough that it changed my mind about waiting. When things get heavy you find out quickly which words you needed to hear, and they're almost never clever. They're things like "I'm glad you're here" and "I was thinking about you" and "you're doing better than you think." People said those things to me on days when I was running on less than they knew, and I carried the words around for months afterward.

So here's what I didn't send.

I'm glad I know you. My life would have a gap in it otherwise, and I'd feel it without knowing what it was. You're good at things you don't give yourself credit for. There are people who have an easier day because you're in it, and I've been one of them. You've said things in passing that I still think about, and I've never told you which ones because I was a little embarrassed by how much they helped.

I think you're harder on yourself than you should be. I hope that gets quieter next year. I'd like you to see yourself for one afternoon the way your friends do. I think it would surprise you, and I think you'd be kinder to yourself after.

That's all of it, or most of it. None of it was complicated. It only took me a year and a Christmas card.

If there's somebody you've been meaning to say something to, maybe this is your week too. You don't have to write it well. I'm not sure I have. I'd just rather you had it in these words than not at all.

God knows we don't get to choose how much time we're given with each other. I'd like to use some of mine saying so.`,
  },
  {
    id: `no-need-to-be-merry`,
    messages: [
      `If this year took something from you, I'm sorry.`,
      `You don't have to be cheerful tonight.`,
      `You can be tired and still be here.`,
      `You can be a mess and still be loved.`,
      `It took me most of this year to learn that.`,
      `So there's no rush.`,
      `Sit with me for a minute.`,
      `I wrote you something.`,
    ],
    letter: `Before anything else: you don't have to be merry. I know that's the word on the front of the card. But I had a hard year, and I know what it's like to have everyone's lights blinking at you while you feel about a hundred miles away from all of it. If that's where you are, stay there as long as you need. I'll keep you company from here.

And if you're having a wonderful December, good. Keep this letter for later. Everybody needs it eventually.

One thing I learned this year is that hard times make you feel like the only one. You look around and everyone seems to be managing. Then one evening somebody tells you the truth about how they've been, and you find out they were managing the same way you were, which is to say barely, and with a smile on. I wish we told each other sooner.

So I'm telling you. It was hard. There were nights I tried to add up the day and couldn't make it come out right. Then morning came anyway, and there was something warm to drink and a message from someone, and I got up. That's most of how it went. I kept waiting for one moment where it all turned around, and there wasn't one. It turned slowly, in ordinary hours, mostly because of people.

You've been one of those people, whether you knew it or not. I've prayed for you this year, in my own clumsy way, the kind that's mostly just saying a name and hoping. I'll keep doing it, if you don't mind.

Here's what I'd like for you. A full night's sleep. A day when the heavy thing is still there, but you put it down for an hour without noticing. Somebody who makes you tea without asking. And some evening not too far from now when you laugh at something, properly, and realize halfway through that it's been a while and that it's back.

It does come back. I couldn't have promised you that in the middle of this year. I can now.

Until then, you're not behind, and you're not a burden, and you don't owe anyone a better mood. You're my friend, and I'm glad you're here. If you only keep one line of this letter, keep that one.`,
  },
  {
    id: `a-light-left-on`,
    messages: [
      `When you come home late, there's sometimes one light left on.`,
      `Nobody says anything about it.`,
      `Someone just thought of you before they went to bed.`,
      `I had some dark stretches this year.`,
      `There was always a light on somewhere.`,
      `I've been meaning to tell you that one of them was you.`,
    ],
    letter: `There's a thing people do that I've always loved. Someone's out late, and whoever goes to bed first leaves a light on for them. It costs almost nothing. There's no note with it. But if you've ever come home tired and seen that one yellow window, you know it says quite a lot.

I thought about that often this year. It was a hard one for me, and for some of it I felt like I was walking home in the dark and the walk kept getting longer. I'm home now. I'm all right. But I remember the walk, and I remember exactly what helped, which was seeing that somebody had left a light on.

Sometimes it was a message. Sometimes it was being included in something when I'd have understood being forgotten. Sometimes a person simply treated me as though I was going to be fine, and I borrowed that until I had some of my own.

You've been one of those lights for me. I'd bet you didn't know it was on. People like that rarely do. They think they were only being polite, or that they were bored and felt like talking, or that they didn't do anything at all. From where I was standing, you could see it from the road.

I hope someone does this for you. I hope that when you're the one out late, there's a window lit and you know it's yours. If you ever look and can't find one, call me. I mean that as a practical offer. I'll get up and turn one on.

They say the first Christmas had a light in it too, and some tired people who followed it a long way without being sure what they'd find. I like that part of the story. Nobody in it had things figured out. They saw something bright and kept walking toward it.

So that's my wish for your new year. I won't wish you an easy one, because I don't get to decide that, and you'd see through it. I wish you enough light for the next few steps, and someone beside you for the rest, and a door at the end of it where they already know your name.`,
  },
  {
    id: `who-is-at-the-table`,
    messages: [
      `December makes you count things.`,
      `How many years. How many Christmases.`,
      `Who's at the table this time.`,
      `Who used to be.`,
      `It makes you careful with the people you have.`,
      `I was so busy getting through this year.`,
      `So let me stop for a moment and look at who's here.`,
    ],
    letter: `When you're a child, Christmas takes forever to come. Then you grow up and it starts arriving early, every year a little sooner, until one day you're hanging up the same decorations and thinking, didn't I just take these down?

I felt it this year more than usual. It was a hard one, and hard years are strange. The days are slow and the months are gone. I looked up and it was December, and I had the feeling you get when a train pulls out and you realize you never said goodbye properly.

So I've been thinking about time and who I've spent it with, and I ended up thinking about you.

We get a certain number of these. A certain number of Christmases, of long dinners, of evenings where someone says "one more" and nobody wants to go home. Nobody tells you the number. I used to find that sad. After this year I mostly find it useful. It makes the answer to a lot of questions very clear. Should I call? Yes. Should I go, even though I'm tired? Usually. Should I tell them? Yes, and today would be good.

You're in my count. When I think about the years I've had so far, and which parts I'd want to keep, there are people I can't take out without the whole thing falling over. You're one of them. I don't know if our best days have already happened or if they're still on their way. I'd like to find out.

I think about the people who aren't at the table anymore, too. Everyone has somebody. If you're missing someone this week, I hope the missing is gentle with you. I believe they're all right. I believe love like that doesn't stop because a chair is empty.

And for those of us who are still here, let's not be so careful about saying it. Let's take the photo even though someone's eyes are closed. Let's stay for one more. When we're very old and can't remember what we were so worried about, I'd like this to be one of the years we laugh about, and I'd like you to be there, getting the details wrong.`,
  },
  {
    id: `thank-you-for-the-laughing`,
    messages: [
      `This year wasn't funny.`,
      `Parts of it were, though.`,
      `And those are the parts I kept.`,
      `Someone made me laugh on a day I'd planned on being miserable.`,
      `It's hard to explain what that does.`,
      `It's like somebody opening a window.`,
      `So before the year ends, thank you for that.`,
    ],
    letter: `I'd like to formally complain about this year. It was too long, it was badly organized, and several parts of it should have been sent back.

I can joke about it now, which is how I know I'm through it. There was a while when I couldn't, and that was the part that scared me a little. You don't notice humor leaving. You only notice that everything has gone the same flat color and you've been tired for weeks.

What brought it back was people. It was never a speech. It was somebody saying something so stupid, at such a wrong moment, that I laughed before I could decide not to. And once you've laughed, the day has a crack in it, and some air gets in. You remember you were a person before all this, and that you'll be one after.

I don't think we give that enough credit. We thank people for advice and for favors. We hardly ever thank anyone for being good to be around. So I want to thank you for exactly that. For the jokes, including the bad ones. For the conversations that went nowhere. For being someone I'm happy to see coming.

I know you have your own weather. Everybody does, and the ones who keep things light for others are sometimes carrying the most. If that's you, I want you to know you don't have to be good company with me. You can turn up quiet. You can turn up in a terrible mood with nothing to say, and I'll put the kettle on and we can be dull together. Nobody has to be entertaining to be wanted.

For next year I wish you a great deal of nonsense. I wish you the kind of laughing that hurts, at something you won't be able to explain to anyone afterward. I wish you good food and loud rooms, and a few quiet ones. I wish you a year that needs no complaint letter.

And when it goes wrong somewhere, because it will, I hope I'm close by. We'll be serious for as long as we have to. Then one of us will say something stupid, and we'll be all right.`,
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
  tapHintCalm: `Tap to go on.`,
  letterHint: `Tap to see all of it`,
  scrollHint: `Scroll to read`,
  dear: `Dear {name},`,
  secretIntro: `And one thing that's only for you:`,
  letterDone: `There's one more thing`,
  lastLight: `There's one light left, {name}. I saved it for you.`,
  lastLightButton: `Light the star`,
  finale: `Merry Christmas`,
  wish: `Make a wish`,
  wishThink: `Think of it now. Nobody else will know.`,
  wishGone: `It's on its way.`,
  reply: `Send one back`,
  replyCopied: `Copied. Paste it in our chat.`,
  again: `Open another gift`,
  soundOn: `Turn sound off`,
  soundOff: `Turn sound on`,
};
