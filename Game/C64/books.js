/* ===========================================================================
   THE SHELF — the eight books that stand above the C64 in Nerva Beacon.

   Data only, exactly as disks.js is the disk roster: cat.js knows how to draw
   a book and turn a page, and does not know the name of a single one of them.
   🚫 No module, no build step (see cat.js) — one global, set by a plain script.

   ⭐ EVERY WORD HERE IS ORIGINAL, written for this station. That is his ruling
   of 2026-09-16, and it is the whole point: *"skip sourcing/including the
   external C64-era books entirely (even the confirmed-clear ones). Instead,
   write a short original, in-universe manual page — no copyright surface at
   all."* 🚫 Nothing here may quote a real manual, book or magazine listing. If
   a page ever needs to grow, write the new words; do not fetch them.
   📌 This file SHIPS TO THE PUBLIC PAGES SITE (it is runtime code, not a .md,
   so the deploy's exclude list does not catch it). That is fine precisely
   because it is all original — and it is the reason it must stay that way.

   🔄 2026-12-25, Andrew: the shelf moves to the Habitat's office and its books
   become "actual C64 manuals of some sort or how to stuff, like with basic
   programming". Six thin books became eight real ones.

   ⚠️ THIS FILE IS SHARED. Nerva Beacon's c64-books.js is a copy of it, word for
   word: the room's shelf and its reader are drawn from it. Change one, copy it
   over the other.

   ⭐ EVERY LISTING HERE HAS BEEN TYPED INTO A REAL C64 CORE AND RUN, with the
   games played to the end and the notes measured. A changed listing is an
   untested one until that is done again.

   A page's blocks: { p } a paragraph; { code: [lines] } a listing; { table:
   [[left, right], …] } a two-column table. On a listing, `now` marks commands
   typed with no line numbers, `add` lines that go on top of the program already
   in memory, and `from` names the page that program came from. A listing with
   none of them is a new program, and the reader says to type NEW first.

   ⚠️ PHOTOSENSITIVITY. Nothing in these listings flashes the screen. PEEK &
   POKE's one colour change repeats once a second, on the BORDER only. Keep
   it that way: a page edited into a fast full-screen flash is a hazard, not a
   demo. The FOR T loops are the wait — making them shorter is the mistake.

   ⭐ `id` IS A LINK TOKEN. The hub is reached as `?cart=<token>` (see "THE LINK"
   in cat.js), one opaque string the shell must not interpret, and a book's
   token is `book` + this id. So an id must be `^[a-z]+$`, like a cartridge's,
   and must not collide with one. 🚫 Renaming an id breaks that spine's click.
   ========================================================================= */
window.CAT_BOOKS = [

  /* ---------------------------------------------------------------------- */
  {
    id: "manual",
    title: "CAT COMPUTER · OPERATOR'S MANUAL",
    spine: ["CAT", "OPERATOR'S MANUAL"],
    imprint: "Rec-Bay 4 issue, Station Systems Office",
    about: "Start here: the keys, loading a game, and what to do when it complains.",
    tint: "#e8dfc0", ink: "#2b2418",          /* cream */
    pages: [
      {
        title: "Welcome aboard",
        blocks: [
          { p: "When this computer starts, it says READY. and a cursor blinks under it. That is all the welcome you get, and it is an invitation: anything you type there is a command. Press Enter at the end of a line and the computer does what the line says." },
          { p: "Try these two lines, one at a time:" },
          { now: true, code: ['PRINT "HELLO"', "PRINT 60*12"] },
          { p: "The first prints a word. The second does a sum: there are 720 minutes in a twelve-hour shift." },
          { p: "You cannot break it by typing. The worst that can happen is that it stops listening, and Reset (F12) brings it back." }
        ]
      },
      {
        title: "Your keyboard and this one",
        blocks: [
          { p: "The computer has a few keys that yours does not. This is where they are hiding. Everything else types what is printed on the key." },
          { table: [
            ["Enter", "The RETURN key"],
            ["Esc", "RUN/STOP: stops a program"],
            ["Tab", "The CTRL key"],
            ["Left Alt", "The Commodore key"],
            ["Arrow keys", "Joystick, or the cursor (F2 swaps them)"],
            ["Ctrl", "The joystick's fire button"],
            ["F9", "Joystick to the other port"],
            ["F12", "Reset, back to READY."]
          ] },
          { p: "Esc will not stop a program that is waiting for an answer after a question mark. Answer it first, or use Reset." },
          { p: "If typing does nothing, click once on the screen, and check that you are not still holding Ctrl." }
        ]
      },
      {
        title: "Fixing a typing mistake",
        blocks: [
          { p: "Before you press Enter, Backspace rubs out the last letter." },
          { p: "After you press Enter, there are two ways. The easy way is to type the whole line again with the same number, and the new line replaces the old one." },
          { p: "The quick way is to press F2 so that the arrow keys move the cursor. Type LIST, move up to the line, type over the wrong letters, and press Enter while the cursor is still on that line. If you do not press Enter there, the change is not kept." },
          { p: "A line can be 80 characters long, which is two rows of the screen. Past that, the computer drops the line and says so." }
        ]
      },
      {
        title: "Loading a game the easy way",
        blocks: [
          { p: "Double-click a game in the list. The disk goes into the drive, the program loads, and if a Run button lights up, click it to start." },
          { p: "Some games ask for another disk or another side while you play. Double-click the same game again to turn the disk over." },
          { p: "Most games want the joystick in port 2. Some of the older ones want port 1. If the arrows do nothing, press F9 and try again before you blame the game." }
        ]
      },
      {
        title: "Loading a game by hand",
        blocks: [
          { p: "This is how it was done, and it still works. Put a disk in the drive, then ask what is on it:" },
          { now: true, disk: true, code: ['LOAD"$",8', "LIST"] },
          { p: "The 8 is the drive's number. To load the first program on the disk, whatever it is called, use a star:" },
          { now: true, disk: true, code: ['LOAD"*",8,1', "RUN"] },
          { p: "Or give the name between the quotes, exactly as the list shows it. The 1 at the end tells the program to go back to the place in memory it was saved from, which most games need." }
        ]
      },
      {
        title: "Tapes",
        blocks: [
          { p: "A tape has no list of contents. It plays from the beginning until it finds a program." },
          { p: "Hold Shift and press Esc. The computer types LOAD for you, finds the first program and runs it." },
          { p: "Tapes were slow, and here they are honest about it. Fast Load helps. So does putting the kettle on." }
        ]
      },
      {
        title: "When it complains",
        blocks: [
          { p: "An error message starts with a question mark, and ends with the number of the line that upset it. These are the ones you will meet first:" },
          { table: [
            ["SYNTAX ERROR", "It could not read that. Look for a missing quote or a zero typed as the letter O."],
            ["TYPE MISMATCH", "You mixed words with numbers. Words need a name ending in $."],
            ["UNDEF'D STATEMENT", "GOTO or GOSUB points at a line that is not there."],
            ["OUT OF DATA", "READ ran past the last DATA number. One is missing."],
            ["ILLEGAL QUANTITY", "A number is too big or too small. POKE takes 0 to 255."],
            ["FILE NOT FOUND", "No program of that name on the disk."],
            ["DEVICE NOT PRESENT", "The drive is not answering."]
          ] },
          { p: "Type LIST and the line number, such as LIST 40, to see only the line it is complaining about." }
        ]
      },
      {
        title: "Keeping your work",
        blocks: [
          { p: "SAVE writes your program to the disk in the drive:" },
          { now: true, disk: true, code: ['SAVE"MYPROG",8'] },
          { p: "Be warned: this drive hands out a fresh copy of each disk. What you save lasts until you change the disk or turn the power off, and then it is gone." },
          { p: "So for anything you would be sorry to lose, copy the program onto paper. Generations of programmers kept a notebook beside the machine, and none of them ever regretted it." }
        ]
      },
      {
        title: "House rules",
        blocks: [
          { p: "No coffee on the bench. The brown ring on the lid is a memorial, not a coaster." },
          { p: "Finish your turn when somebody is waiting. A high score is not a medical emergency." },
          { p: "Where to go next: BASIC on the Night Shift teaches you to write programs, from the very first line. If you would rather just play something, open Games You Can Type In." }
        ]
      }
    ]
  },

  /* ---------------------------------------------------------------------- */
  {
    id: "nightshift",
    title: "BASIC ON THE NIGHT SHIFT",
    spine: ["BASIC ON THE", "NIGHT SHIFT"],
    imprint: "Nerva Press",
    about: "Learn to write programs, one short page at a time. No experience needed.",
    tint: "#1f5a5c", ink: "#e6f3ef",          /* deep teal */
    pages: [
      {
        title: "How to use this book",
        blocks: [
          { p: "Each page has one idea and one short program. Type it in, press Enter after every line, then type RUN. Read the notes after it works, not before." },
          { p: "Before each new program, type NEW. It clears out the old one. If you forget, the two get mixed together and the result is nobody's fault but yours." },
          { p: "Then change something. A program you have only copied is a program you have only met." }
        ]
      },
      {
        title: "1. Your first program",
        blocks: [
          { code: ['10 PRINT "HELLO, NIGHT SHIFT"', "20 GOTO 10", "RUN"] },
          { p: "It prints for ever. Press Esc to stop it." },
          { p: "The numbers put the lines in order. Line 20 sends the computer back to line 10. People count in tens so there is room to squeeze a line in later." },
          { p: "Now type line 10 again with a semicolon on the end, and RUN it:" },
          { add: true, code: ['10 PRINT "HELLO, NIGHT SHIFT ";', "RUN"] },
          { p: "The semicolon means: stay on this line. One character changed the whole picture." }
        ]
      },
      {
        title: "2. Boxes with names on",
        blocks: [
          { code: ['10 INPUT "YOUR NAME";N$', '20 INPUT "HOURS LEFT ON SHIFT";H', "30 M=H*60", '40 PRINT N$;", ONLY";M;"MINUTES TO GO"', "RUN"] },
          { p: "INPUT asks a question and puts the answer in a box. The box has a name so that you can find it again. That box is called a variable." },
          { p: "A name ending in $ holds words. A name without it holds a number. Line 30 makes a new number out of an old one." },
          { p: "Only the first two letters of a name count here. SCORE and SCALE are the same box, and that has ruined many an evening." }
        ]
      },
      {
        title: "3. Counting without effort",
        blocks: [
          { code: ["10 FOR C=1 TO 10", '20 PRINT "CALL";C;"CLEARED"', "30 NEXT C", '40 PRINT "BREAK TIME"', "RUN"] },
          { p: "FOR sets C to 1. NEXT adds one and goes round again until C has passed 10. Everything between them happens ten times." },
          { p: "Counting can go down, and by any step you like:" },
          { add: true, code: ["10 FOR C=10 TO 0 STEP -2", "RUN"] }
        ]
      },
      {
        title: "4. Making up its mind",
        blocks: [
          { code: ['10 INPUT "HOW MANY COFFEES";C', '20 IF C=0 THEN PRINT "ARE YOU WELL?": END', '30 IF C<4 THEN PRINT "SENSIBLE": END', '40 PRINT "PLEASE SIT DOWN"', "RUN"] },
          { p: "IF asks a question with a yes or no answer. When it is yes, everything after THEN on that line happens. When it is no, the computer skips to the next line." },
          { table: [["=", "is the same as"], ["<>", "is different from"], ["<  >", "is less than, is more than"], ["<=  >=", "the same or less, the same or more"], ["AND  OR", "join two questions together"]] },
          { p: "The colon puts two commands on one line." }
        ]
      },
      {
        title: "5. Rolling dice",
        blocks: [
          { code: ["10 X=RND(-TI)", "20 FOR I=1 TO 5", "30 D=INT(RND(1)*6)+1", '40 PRINT "YOU ROLLED";D', "50 NEXT I", "RUN"] },
          { p: "RND(1) gives a number from 0 up to, but never reaching, 1. Times 6 makes it 0 to 5 and a bit. INT cuts off the bit. Add 1, and it is a die." },
          { p: "Line 10 shuffles the numbers using the clock. Leave it out, and the computer rolls the same dice every morning." },
          { p: "For any top number N, the recipe is INT(RND(1)*N)+1." }
        ]
      },
      {
        title: "6. Lists",
        blocks: [
          { code: ["10 DIM U$(4)", "20 FOR I=1 TO 4: READ U$(I): NEXT I", '30 INPUT "WHICH UNIT, 1 TO 4";N', "40 IF N<1 OR N>4 THEN 30", '50 PRINT "SENDING ";U$(N)', "60 DATA ORION,VEGA,LYRA,RIGEL", "RUN"] },
          { p: "DIM makes a row of numbered boxes. READ fills them, one after another, from the DATA line." },
          { p: "Line 40 is the habit worth keeping. Never trust what somebody types, least of all yourself at four in the morning." }
        ]
      },
      {
        title: "7. Jobs you do more than once",
        blocks: [
          { code: ['10 T$="STATUS": GOSUB 100', '20 PRINT "ALL QUIET"', '30 T$="CREW": GOSUB 100', '40 PRINT "FOUR ON, ONE ASLEEP"', "50 END", "100 PRINT", '110 PRINT "*** ";T$;" ***"', "120 RETURN", "RUN"] },
          { p: "GOSUB goes off to do a job, and RETURN comes back to the place it left. The heading is written once and used twice." },
          { p: "END on line 50 matters. Without it the program would fall into the job by accident, and RETURN would have nowhere to go." }
        ]
      },
      {
        title: "8. Playing with words",
        blocks: [
          { code: ['10 INPUT "A WORD";W$', '20 PRINT "LETTERS:";LEN(W$)', '30 PRINT "FIRST: ";LEFT$(W$,1)', '40 PRINT "LAST: ";RIGHT$(W$,1)', '50 PRINT "BACKWARDS: ";', "60 FOR I=LEN(W$) TO 1 STEP -1", "70 PRINT MID$(W$,I,1);", "80 NEXT I", "RUN"] },
          { p: "MID$(W$,I,1) means: from W$, starting at letter I, take 1. Try it with LEVEL, and then with your own name." }
        ]
      },
      {
        title: "9. Waiting for a key",
        blocks: [
          { code: ['10 PRINT "PRESS ANY KEY"', '20 GET K$: IF K$="" THEN 20', '30 PRINT "YOU PRESSED ";K$', "40 PRINT \"ITS NUMBER IS\";ASC(K$)", "RUN"] },
          { p: "INPUT stops and waits for Enter. GET takes a quick look at the keyboard and carries on. If nobody has pressed anything, K$ is empty and line 20 looks again." },
          { p: "Every game in the world begins with this trick." }
        ]
      },
      {
        title: "10. The station clock",
        blocks: [
          { code: ['10 INPUT "TIME AS HHMMSS";TI$', "20 PRINT CHR$(147)", "30 PRINT CHR$(19);LEFT$(TI$,2);\":\";", '40 PRINT MID$(TI$,3,2);":";RIGHT$(TI$,2)', "50 GOTO 30", "RUN"] },
          { p: "Type six figures, such as 031500 for quarter past three. TI$ is a clock that runs by itself. TI, without the $, counts sixty to the second." },
          { p: "CHR$(147) wipes the screen. CHR$(19) puts the cursor back in the top corner, so each time lands on top of the last." }
        ]
      },
      {
        title: "11. Putting it together",
        blocks: [
          { code: ["10 X=RND(-TI): S=0", "20 FOR Q=1 TO 5", "30 A=INT(RND(1)*9)+2", "40 B=INT(RND(1)*9)+2", '50 PRINT Q;":";A;"TIMES";B;', "60 INPUT R", '70 IF R=A*B THEN S=S+1: PRINT "YES": GOTO 90', '80 PRINT "NO, IT IS";A*B', "90 NEXT Q", '100 PRINT "YOU GOT";S;"OUT OF 5"', "RUN"] },
          { p: "Everything here is from the last ten pages: a loop, two dice, a question, a decision and a score. Can you make it time you with TI? Can you make it choose between adding and multiplying?" }
        ]
      },
      {
        title: "Where to go next",
        blocks: [
          { p: "For colours and pictures, read PEEK & POKE and then Sprites in Orbit. For noise, Make the SID Sing. For something to play, Games You Can Type In. And when BASIC feels slow, Machine Code After Midnight." },
          { p: "Keep a notebook. Write down what surprised you. Goodnight." }
        ]
      }
    ]
  },

  /* ---------------------------------------------------------------------- */
  {
    id: "peekpoke",
    title: "PEEK & POKE",
    spine: ["PEEK & POKE"],
    imprint: "Nerva Press",
    about: "Reach past BASIC and change the machine itself: colours, screen, keys and joystick.",
    tint: "#34557d", ink: "#e8f0f8",          /* slate blue */
    pages: [
      {
        title: "65,536 pigeonholes",
        blocks: [
          { p: "The computer's memory is a long wall of pigeonholes, numbered 0 to 65535. Each one holds a number from 0 to 255." },
          { p: "POKE puts a number in a hole. PEEK looks at what is there. Some holes are wired to the screen, the sound and the keyboard, and that is where the fun is." },
          { now: true, code: ["POKE 53280,0", "PRINT PEEK(53280) AND 15"] },
          { p: "A wrong POKE can freeze the computer, but it cannot hurt it. Reset (F12), and everything is as it was." }
        ]
      },
      {
        title: "Colours",
        blocks: [
          { now: true, code: ["POKE 53280,0", "POKE 53281,0", "POKE 646,5"] },
          { p: "53280 is the border, 53281 is the background, and 646 is the colour of whatever you type next." },
          { table: [["0 black", "8 orange"], ["1 white", "9 brown"], ["2 red", "10 pink"], ["3 cyan", "11 dark grey"], ["4 purple", "12 grey"], ["5 green", "13 light green"], ["6 blue", "14 light blue"], ["7 yellow", "15 light grey"]] },
          { p: "Lost your text? It is probably the same colour as the background. Type POKE 646,1 without looking, and press Enter." }
        ]
      },
      {
        title: "A tour of the colours",
        blocks: [
          { code: ["10 PRINT CHR$(147)", "20 FOR C=0 TO 15", "30 POKE 646,C", "40 PRINT CHR$(18);\"          \";CHR$(146);C", "50 NEXT C", "60 POKE 646,14", "RUN"] },
          { p: "CHR$(18) turns on reversed printing, where the ink fills the background, so ten spaces become a solid bar. CHR$(146) turns it off again." },
          { p: "One of the bars seems to be missing. It is there. Which colour is it, and why can you not see it?" }
        ]
      },
      {
        title: "Slow lights",
        blocks: [
          { code: ["10 FOR I=1 TO 6", "20 POKE 53280,6", "30 FOR T=1 TO 900: NEXT T", "40 POKE 53280,14", "50 FOR T=1 TO 900: NEXT T", "60 NEXT I", "RUN"] },
          { p: "The FOR T loops do nothing but take time, which is exactly what you want from them. A count of 900 is about one second." },
          { p: "Keep them long. Fast flashing is unkind to everybody's eyes, and dangerous for some." }
        ]
      },
      {
        title: "The screen is memory too",
        blocks: [
          { code: ["10 PRINT CHR$(147)", "20 POKE 1024,1: POKE 55296,1", "30 POKE 2023,26: POKE 56295,1", "40 GOTO 40", "RUN"] },
          { p: "That puts an A in the top left corner and a Z in the bottom right. Press Esc when you have seen enough." },
          { p: "The screen is 40 across and 25 down. The characters live at 1024 to 2023, and their colours at 55296 to 56295. For any place on the screen:" },
          { table: [["Character", "1024 + ROW*40 + COLUMN"], ["Colour", "55296 + ROW*40 + COLUMN"]] },
          { p: "Rows go from 0 to 24 and columns from 0 to 39. A is 1, B is 2, a space is 32 and a solid block is 160." }
        ]
      },
      {
        title: "Snow over the station",
        blocks: [
          { code: ["10 PRINT CHR$(147): POKE 53280,0: POKE 53281,0", "20 X=RND(-TI)", "30 FOR I=1 TO 150", "40 P=INT(RND(1)*1000)", "50 POKE 55296+P,INT(RND(1)*3)+13", "60 POKE 1024+P,46", "70 NEXT I", "80 GOTO 80", "RUN"] },
          { p: "A hundred and fifty full stops make a sky. Change 46 to 42 and they become stars, or to 81 and they become moons." }
        ]
      },
      {
        title: "Is anybody there?",
        blocks: [
          { p: "Hole 197 always holds the key being held down right now, which is better than GET for games:" },
          { code: ["10 PRINT CHR$(147)", "20 PRINT CHR$(19);PEEK(197);CHR$(157);\"  \"", "30 GOTO 20", "RUN"] },
          { table: [["64", "nothing"], ["10", "A"], ["18", "D"], ["9", "W"], ["13", "S"], ["60", "Space"], ["1", "Enter"]] },
          { p: "These numbers are the key's place on the keyboard, not its letter. Run the program to find any other key." }
        ]
      },
      {
        title: "Reading the joystick",
        blocks: [
          { code: ["10 J=PEEK(56320)", '20 IF (J AND 1)=0 THEN PRINT "UP"', '30 IF (J AND 2)=0 THEN PRINT "DOWN"', '40 IF (J AND 4)=0 THEN PRINT "LEFT"', '50 IF (J AND 8)=0 THEN PRINT "RIGHT"', '60 IF (J AND 16)=0 THEN PRINT "FIRE"', "70 GOTO 10", "RUN"] },
          { p: "56320 is port 2 and 56321 is port 1. The stick works backwards: each part reads 0 when it is pushed. AND picks out one part and ignores the rest." },
          { p: "On your keyboard the joystick is the arrow keys and Ctrl. If nothing prints, press F9 to change ports, or F2 if the cursor moves instead." }
        ]
      },
      {
        title: "Handy holes",
        blocks: [
          { table: [
            ["POKE 53280,n", "Border colour"],
            ["POKE 53281,n", "Background colour"],
            ["POKE 646,n", "Text colour"],
            ["POKE 650,128", "Every key repeats when held"],
            ["POKE 650,0", "Back to normal"],
            ["POKE 198,0", "Forget keys pressed too early"],
            ["POKE 53272,23", "Small letters and capitals"],
            ["POKE 53272,21", "Capitals and pictures"],
            ["PEEK(197)", "The key held down now"],
            ["PEEK(214)", "The cursor's row"],
            ["PEEK(211)", "The cursor's column"],
            ["SYS 64738", "Restart the computer"]
          ] },
          { p: "SYS runs a program that is already in memory. That last one is the computer's own starting routine, so it takes your program with it." }
        ]
      }
    ]
  },

  /* ---------------------------------------------------------------------- */
  {
    id: "sprites",
    title: "SPRITES IN ORBIT",
    spine: ["SPRITES IN ORBIT"],
    imprint: "Nerva Press",
    about: "Draw a picture, put it on the screen and fly it with the joystick.",
    tint: "#6b3a63", ink: "#f0dcee",          /* plum */
    pages: [
      {
        title: "What a sprite is",
        blocks: [
          { p: "A sprite is a small picture, 24 dots wide and 21 tall, that floats over the screen. You say where it goes and the computer does the rest. It does not rub out what is underneath, and there can be eight of them, numbered 0 to 7." },
          { p: "Every sprite needs four things: a picture, a colour, a position, and switching on. This book does them one at a time, and by the end you will be flying one." }
        ]
      },
      {
        title: "1. A block in space",
        blocks: [
          { code: ["10 PRINT CHR$(147): V=53248", "20 POKE 2040,13", "30 FOR I=0 TO 62: POKE 832+I,255: NEXT I", "40 POKE V+39,14", "50 POKE V,160: POKE V+1,140", "60 POKE V+21,1", "RUN"] },
          { p: "V is the start of the picture chip. Line 20 says where sprite 0 keeps its picture: 13 means 13 times 64, which is 832. Line 30 fills the picture in solid." },
          { p: "Line 40 picks the colour, line 50 the place, and line 60 turns the sprite on. If you see a square, you have done the hard part." }
        ]
      },
      {
        title: "2. A better shape",
        blocks: [
          { p: "Keep the program. Type line 30 again as it is here, and add the DATA lines:" },
          { add: true, code: [
            "30 FOR I=0 TO 62: READ D: POKE 832+I,D: NEXT I",
            "500 DATA 0,24,0,0,24,0,0,60,0,0,60,0",
            "510 DATA 0,126,0,0,126,0,0,231,0,0,231,0",
            "520 DATA 0,255,0,1,255,128,1,255,128",
            "530 DATA 3,255,192,7,255,224,15,255,240",
            "540 DATA 31,255,248,63,255,252,127,255,254",
            "550 DATA 113,195,142,96,195,6,0,195,0",
            "560 DATA 0,126,0",
            "RUN"
          ] },
          { p: "If it says OUT OF DATA, a number is missing. If the ship looks torn, a number is wrong. Count them: there should be 63." }
        ]
      },
      {
        title: "3. Drawing your own",
        blocks: [
          { p: "Draw a grid on squared paper, 24 across and 21 down, and colour in the squares. Each row is split into three groups of eight. Each square in a group is worth a number:" },
          { table: [["Square", "1st  2nd  3rd  4th  5th  6th  7th  8th"], ["Worth", "128  64  32  16  8  4  2  1"]] },
          { p: "Add up the coloured squares in each group. That gives three numbers for the row. The top row of our ship is 0, 24, 0, because only the middle group has squares coloured: 16 and 8." },
          { p: "This program does the adding for you. Use a star for a coloured square, and give it eight at a time:" },
          { code: ['10 PRINT "EIGHT SQUARES, * OR ."', "20 R$=\"\": INPUT R$: N=0: IF R$=\"\" THEN END", "30 FOR I=1 TO 8", '40 IF MID$(R$,I,1)="*" THEN N=N+2^(8-I)', "50 NEXT I", "60 PRINT INT(N+.5): GOTO 20", "RUN"] },
          { p: "Press Enter by itself when you have finished." }
        ]
      },
      {
        title: "4. Moving",
        blocks: [
          { p: "Go back to the ship from page 3 (type it in again if you typed NEW), and add:" },
          { from: "2. A better shape", add: true, code: ["70 FOR Y=250 TO 30 STEP -2", "80 POKE V+1,Y", "90 NEXT Y", "100 GOTO 70", "RUN"] },
          { p: "The ship climbs, leaves by the top, and comes back at the bottom. V is how far across, V+1 is how far down." },
          { p: "You can see all of a sprite when its position is between 24 and 320 across and 50 and 229 down. Outside that, it slides behind the border, which is a handy place to hide." }
        ]
      },
      {
        title: "5. Past 255",
        blocks: [
          { p: "The screen is wider than 255, but a hole cannot hold a bigger number. So each sprite has one extra bit, kept in V+16. When it is on, 256 is added to the position." },
          { from: "2. A better shape", add: true, code: ["70 FOR X=0 TO 344 STEP 2", "80 POKE V+16,-(X>255)", "90 POKE V,X AND 255", "100 NEXT X: GOTO 70", "RUN"] },
          { p: "(X>255) is a question. When the answer is yes the computer says -1, and the minus sign in front makes it 1. When it is no, it says 0." }
        ]
      },
      {
        title: "6. Flying it",
        blocks: [
          { from: "2. A better shape", add: true, code: ["70 X=160: Y=140", "80 J=PEEK(56320)", "90 X=X+4*((J AND 4)=0)-4*((J AND 8)=0)", "100 Y=Y+4*((J AND 1)=0)-4*((J AND 2)=0)", "110 IF X<24 THEN X=24", "120 IF X>320 THEN X=320", "130 IF Y<50 THEN Y=50", "140 IF Y>229 THEN Y=229", "150 POKE V+16,-(X>255): POKE V,X AND 255", "160 POKE V+1,Y: GOTO 80", "RUN"] },
          { p: "Arrow keys, joystick in port 2. If you typed lines 70 to 100 from another page, these replace them. Lines 110 to 140 are the walls." }
        ]
      },
      {
        title: "7. Bigger, and more of them",
        blocks: [
          { from: "2. A better shape", add: true, code: ["70 FOR S=0 TO 3", "80 POKE 2040+S,13", "90 POKE V+39+S,12+S", "100 POKE V+S*2,60+S*55", "110 POKE V+S*2+1,140", "120 NEXT S", "130 POKE V+21,15", "140 POKE V+29,8: POKE V+23,8", "RUN"] },
          { p: "Four ships share one picture. V+21 switches them on: sprite 0 is worth 1, sprite 1 is 2, sprite 2 is 4 and sprite 3 is 8, so 15 is all four." },
          { p: "V+29 makes a sprite twice as wide and V+23 twice as tall. The 8 means only sprite 3 grows." }
        ]
      },
      {
        title: "8. Bump",
        blocks: [
          { from: "2. A better shape", add: true, code: ["70 POKE 2041,13: POKE V+40,13", "80 POKE V+2,160: POKE V+3,60", "90 POKE V+21,3: B=PEEK(V+30)", "100 FOR Y=220 TO 60 STEP -2", "110 POKE V+1,Y", "120 IF PEEK(V+30)=0 THEN NEXT Y", '130 PRINT "BUMP AT";Y', "RUN"] },
          { p: "V+30 remembers which sprites have touched. Reading it also wipes it, so line 90 reads it once to clear anything old." },
          { p: "V+31 does the same for a sprite touching letters on the screen. Now you have everything you need for a game." }
        ]
      },
      {
        title: "Sprite numbers",
        blocks: [
          { table: [
            ["2040 to 2047", "Where each picture is (times 64)"],
            ["V, V+2, V+4 ...", "Across, for sprites 0, 1, 2 ..."],
            ["V+1, V+3, V+5 ...", "Down, for sprites 0, 1, 2 ..."],
            ["V+16", "The extra 256 across"],
            ["V+21", "On and off"],
            ["V+23", "Twice as tall"],
            ["V+27", "Behind the letters"],
            ["V+29", "Twice as wide"],
            ["V+30", "Sprites that touched each other"],
            ["V+31", "Sprites that touched letters"],
            ["V+39 to V+46", "Colours of sprites 0 to 7"]
          ] },
          { p: "V is 53248. For the holes that hold all eight sprites at once, the sprites are worth 1, 2, 4, 8, 16, 32, 64 and 128. Add up the ones you want." },
          { p: "Safe places for pictures: 13, 14 and 15. Each holds one picture." }
        ]
      }
    ]
  },

  /* ---------------------------------------------------------------------- */
  {
    id: "sid",
    title: "MAKE THE SID SING",
    spine: ["MAKE THE SID SING"],
    imprint: "Nerva Press",
    about: "Notes, tunes, chords and noises from the sound chip.",
    tint: "#c4632a", ink: "#fff1e6",          /* burnt orange */
    pages: [
      {
        title: "The chip with three voices",
        blocks: [
          { p: "The SID is the sound chip, and it starts at 54272. It can play three notes at once, and each voice can be a flute, a buzz, a reed or a hiss." },
          { p: "To play a note you turn up the volume, say how the note should rise and fade, say how high it is, and open the gate. This book does it in that order every time." },
          { p: "If a sound gets stuck on, this stops it:" },
          { now: true, code: ["FOR I=0 TO 24: POKE 54272+I,0: NEXT I"] }
        ]
      },
      {
        title: "1. One note",
        blocks: [
          { code: ["10 S=54272", "20 FOR I=0 TO 24: POKE S+I,0: NEXT I", "30 POKE S+24,15", "40 POKE S+5,9: POKE S+6,0", "50 POKE S+1,29: POKE S,69", "60 POKE S+4,33", "70 FOR T=1 TO 600: NEXT T", "80 POKE S+4,32", "RUN"] },
          { p: "Line 20 silences everything. Line 30 is the volume, from 0 to 15. Line 40 is the shape of the note, line 50 how high it is, line 60 opens the gate and line 80 closes it." }
        ]
      },
      {
        title: "2. Four kinds of voice",
        blocks: [
          { p: "Change the 33 and the 32 in the last program. The gate is open on the odd number and closed on the even one." },
          { table: [["17 and 16", "Triangle: soft, like a flute"], ["33 and 32", "Sawtooth: bright and buzzy"], ["65 and 64", "Pulse: hollow, like a reed"], ["129 and 128", "Noise: wind, drums and explosions"]] },
          { p: "Pulse needs one thing more, which is how wide it is. Without it you hear nothing:" },
          { from: "1. One note", add: true, code: ["55 POKE S+2,0: POKE S+3,8", "60 POKE S+4,65", "80 POKE S+4,64", "RUN"] }
        ]
      },
      {
        title: "3. The shape of a note",
        blocks: [
          { p: "Hit a glass, and the sound arrives at once and dies away. Bow a violin, and it swells and holds. Four numbers make the difference, each from 0 to 15:" },
          { table: [["Attack", "How slowly it arrives"], ["Decay", "How slowly it settles"], ["Sustain", "How loud it holds"], ["Release", "How slowly it dies at the end"]] },
          { p: "They go two to a hole. S+5 is ATTACK*16+DECAY, and S+6 is SUSTAIN*16+RELEASE." },
          { from: "1. One note", add: true, code: ["40 POKE S+5,10*16+9: POKE S+6,10*16+11", "RUN"] },
          { p: "Slow in, long hold, slow out. Try 0 and 9 for a plucked string: POKE S+5,9: POKE S+6,0." }
        ]
      },
      {
        title: "4. The notes",
        blocks: [
          { p: "Each note is two numbers. The first goes in S+1 and the second in S." },
          { table: [["C", "17, 103"], ["C sharp", "18, 112"], ["D", "19, 137"], ["D sharp", "20, 178"], ["E", "21, 237"], ["F", "23, 59"], ["F sharp", "24, 156"], ["G", "26, 19"], ["G sharp", "27, 160"], ["A", "29, 69"], ["A sharp", "31, 2"], ["B", "32, 218"], ["C (high)", "34, 206"]] },
          { p: "For the same note an octave higher, double it. For an octave lower, halve it. To do that properly, make one number out of the two: FIRST*256+SECOND." }
        ]
      },
      {
        title: "5. A tune",
        blocks: [
          { code: ["10 S=54272: FOR I=0 TO 24: POKE S+I,0: NEXT I", "20 POKE S+24,15: POKE S+5,9: POKE S+6,0", "30 READ H,L,D: IF H<0 THEN END", "40 POKE S+1,H: POKE S,L", "50 POKE S+4,17", "60 FOR T=1 TO D: NEXT T", "70 POKE S+4,16", "80 GOTO 30", "90 DATA 21,237,300,26,19,300,29,69,300", "100 DATA 34,206,600,29,69,300,26,19,900", "110 DATA 21,237,300,26,19,300,29,69,300", "120 DATA 26,19,300,21,237,300,19,137,900", "130 DATA 17,103,300,19,137,300,21,237,600", "140 DATA 26,19,300,21,237,300,17,103,1200", "150 DATA -1,0,0", "RUN"] },
          { p: "Each note is three numbers: two for how high it is, and one for how long it lasts. The -1 at the end says stop." },
          { p: "This one is called Shift Change. Swap in your own DATA lines from the table on the last page, and it is yours." }
        ]
      },
      {
        title: "6. All three at once",
        blocks: [
          { p: "The second voice starts at S+7 and the third at S+14. Everything else is the same. Play C, E and G together, and you have a chord:" },
          { code: ["10 S=54272: FOR I=0 TO 24: POKE S+I,0: NEXT I", "20 POKE S+24,15", "30 FOR V=0 TO 14 STEP 7", "40 READ H,L: POKE S+V+1,H: POKE S+V,L", "50 POKE S+V+5,170: POKE S+V+6,170", "60 POKE S+V+4,17", "65 FOR T=1 TO 500: NEXT T", "70 NEXT V", "80 FOR T=1 TO 2500: NEXT T", "90 FOR V=0 TO 14 STEP 7: POKE S+V+4,16: NEXT V", "100 DATA 17,103,21,237,26,19", "RUN"] },
          { p: "Take out line 65, and they all come in together." }
        ]
      },
      {
        title: "7. Noises for your games",
        blocks: [
          { p: "Put this at the start, once:" },
          { code: ["10 S=54272: FOR I=0 TO 24: POKE S+I,0: NEXT I", "20 POKE S+24,15"] },
          { p: "An explosion:" },
          { add: true, code: ["30 POKE S+5,11: POKE S+6,0: POKE S+1,6", "40 POKE S+4,128: POKE S+4,129", "50 FOR T=1 TO 1500: NEXT T"] },
          { p: "A coin:" },
          { add: true, code: ["60 POKE S+5,9: POKE S+1,60: POKE S+4,17", "70 FOR T=1 TO 60: NEXT T: POKE S+1,80", "80 FOR T=1 TO 400: NEXT T: POKE S+4,16"] },
          { p: "And something falling a very long way:" },
          { add: true, code: ["90 POKE S+5,0: POKE S+6,240: POKE S+4,17", "100 FOR F=120 TO 4 STEP -2: POKE S+1,F: NEXT F", "110 POKE S+4,16", "RUN"] }
        ]
      },
      {
        title: "Sound numbers",
        blocks: [
          { table: [
            ["S, S+1", "How high: low part, high part"],
            ["S+2, S+3", "Pulse width: low part, high part (0 to 15)"],
            ["S+4", "The voice and its gate"],
            ["S+5", "Attack*16 + decay"],
            ["S+6", "Sustain*16 + release"],
            ["S+7 to S+13", "The same again, second voice"],
            ["S+14 to S+20", "The same again, third voice"],
            ["S+24", "Volume, 0 to 15"]
          ] },
          { p: "S is 54272. You can only POKE these. The chip never tells you what it was last told, so keep your own notes. In every sense." }
        ]
      }
    ]
  },

  /* ---------------------------------------------------------------------- */
  {
    id: "machinecode",
    title: "MACHINE CODE AFTER MIDNIGHT",
    spine: ["MACHINE CODE", "AFTER MIDNIGHT"],
    imprint: "Nerva Press",
    about: "Talk to the processor in its own language. Read the other books first.",
    tint: "#1d2126", ink: "#a9e6c1",          /* black with green type */
    pages: [
      {
        title: "Why bother",
        blocks: [
          { p: "Every BASIC line is read, puzzled out and carried out, every single time. The processor underneath knows about 56 very small orders, and it can do hundreds of thousands of them a second. Machine code is giving it those orders directly." },
          { p: "First, see how long BASIC takes to fill the screen:" },
          { code: ["10 T=TI", "20 FOR I=1024 TO 2023: POKE I,81: NEXT I", '30 PRINT CHR$(147);(TI-T)/60;"SECONDS"', "RUN"] },
          { p: "Write the answer down. You will want it on page 6." }
        ]
      },
      {
        title: "1. Four bytes",
        blocks: [
          { code: ["10 FOR I=0 TO 3: READ B: POKE 49152+I,B: NEXT I", "20 DATA 238,32,208,96", "30 SYS 49152", "RUN"] },
          { p: "49152 is the start of 4,096 holes that BASIC leaves alone. Line 10 puts four numbers there, and SYS tells the processor to start reading at the first." },
          { p: "238, 32, 208 means: add one to what is in hole 53280, the border. 96 means: go back to BASIC. Type SYS 49152 again, and the border moves on one more colour." }
        ]
      },
      {
        title: "2. Addresses in two halves",
        blocks: [
          { p: "Why does 32, 208 mean 53280? A byte only goes up to 255, so an address is cut in two, and the small half goes first: 32 + 208*256 = 53280." },
          { p: "This does the cutting for you:" },
          { code: ['10 A=-1: INPUT "ADDRESS";A: IF A<0 THEN END', "20 H=INT(A/256)", "30 PRINT A-H*256;H: GOTO 10", "RUN"] },
          { p: "Try 1024 and 53281. You will be using both. Press Enter by itself to finish." }
        ]
      },
      {
        title: "3. Three hands",
        blocks: [
          { p: "The processor has three hands, called A, X and Y. Each can hold one byte. Nearly everything is picking a byte up, putting it down, or counting." },
          { table: [
            ["169, n", "Put n in A"],
            ["162, n", "Put n in X"],
            ["160, n", "Put n in Y"],
            ["141, lo, hi", "Copy A into a hole"],
            ["173, lo, hi", "Copy a hole into A"],
            ["157, lo, hi", "Copy A into a hole, X places along"],
            ["232", "Add one to X"],
            ["202", "Take one from X"],
            ["96", "Go back"]
          ] },
          { p: "So here is black border, black background, in nine bytes. Read the DATA line against the table before you run it:" },
          { code: ["10 FOR I=0 TO 8: READ B: POKE 49152+I,B: NEXT I", "20 SYS 49152", "30 DATA 169,0,141,32,208,141,33,208,96", "RUN"] }
        ]
      },
      {
        title: "4. Going round",
        blocks: [
          { p: "A loop needs a way to jump back. 208 means: if the last count did not reach zero, jump. The number after it says how far, and to go backwards you count down from 256." },
          { code: ["10 FOR I=0 TO 10: READ B: POKE 49152+I,B: NEXT I", "20 PRINT CHR$(147): SYS 49152", "30 DATA 162,26,138,157,255,3,202,208,249,96,0", "RUN"] },
          { table: [["162, 26", "Put 26 in X"], ["138", "Copy X into A"], ["157, 255, 3", "Copy A into 1023, X places along"], ["202", "Take one from X"], ["208, 249", "Not zero yet? Back 7 bytes"], ["96", "Go back to BASIC"]] },
          { p: "It writes the alphabet along the top of the screen, from Z down to A. You will not see it happen." }
        ]
      },
      {
        title: "5. The whole screen at once",
        blocks: [
          { code: ["10 FOR I=0 TO 33: READ B: POKE 49152+I,B: NEXT I", "20 T=TI: SYS 49152", "30 PRINT CHR$(19);(TI-T)/60;\"SECONDS\"", "40 DATA 162,0,169,81,157,0,4,157,0,5", "50 DATA 157,0,6,157,232,6,169,14,157,0", "60 DATA 216,157,0,217,157,0,218,157,232,218", "70 DATA 232,208,225,96", "RUN"] },
          { p: "Thirty-four bytes fill a thousand places with a ball, and colour every one of them. Compare the time with the one you wrote down." },
          { p: "X can only count to 255, so the loop fills four quarters of the screen together. The last quarter starts at 1768, a little early, so that it stops exactly at the end." }
        ]
      },
      {
        title: "6. Borrowing from the computer",
        blocks: [
          { p: "The computer is full of finished routines, and you may use them. 32 means: go and do that, then come back here. The one at 65490 prints the character in A." },
          { code: ["10 FOR I=0 TO 24: READ B: POKE 49152+I,B: NEXT I", "20 SYS 49152", "30 DATA 162,0,189,14,192,240,6,32,210,255", "40 DATA 232,208,245,96", "50 DATA 71,79,79,68,32,77,79,82,78,73,0", "RUN"] },
          { p: "It says GOOD MORNI, because somebody ran out of room. Fix it: the letters are the codes that ASC gives you, the 0 marks the end, and line 10 has to count every byte. NG is 78, 71." }
        ]
      },
      {
        title: "7. Changing what is there",
        blocks: [
          { code: ["10 FOR I=0 TO 18: READ B: POKE 49152+I,B: NEXT I", "20 PRINT CHR$(147);\"THE STATION NEVER SLEEPS\"", "30 PRINT \"PRESS A KEY\"", "40 GET K$: IF K$=\"\" THEN 40", "50 SYS 49152: GOTO 40", "60 DATA 162,0,189,0,4,73,128,157,0,4", "70 DATA 232,224,40,208,243,96,0,0,0", "RUN"] },
          { p: "73, 128 flips one bit in A, and in the screen's code that bit means reversed. Do it twice, and you are back where you began. 224, 40 asks whether X has reached 40, the end of the line." },
          { p: "Each press of a key turns the top line over." }
        ]
      },
      {
        title: "When it all goes quiet",
        blocks: [
          { p: "There are no error messages down here. One wrong byte, and the computer walks off into the dark and does not answer. Reset (F12), and start again." },
          { p: "Three habits help. Keep the listing on paper before you RUN it. Add up the DATA numbers and check the total. And change one thing at a time." },
          { p: "Everybody's first program crashed. Everybody's second one did, too. It is past midnight. Go to bed." }
        ]
      }
    ]
  },

  /* ---------------------------------------------------------------------- */
  {
    id: "typein",
    title: "GAMES YOU CAN TYPE IN",
    spine: ["GAMES YOU CAN", "TYPE IN"],
    imprint: "Nerva Press",
    about: "Seven short programs to type in, play, and then take apart.",
    tint: "#2f6b45", ink: "#e9f5ea",          /* forest green */
    pages: [
      {
        title: "Before you start",
        blocks: [
          { p: "Type NEW first. Press Enter after each line. When you have finished, type LIST and read it against the page before you RUN it. Nearly every mistake is a missing quote, a missing bracket, or the letter O where there should be a zero." },
          { p: "Esc stops any of them. RUN starts again." },
          { p: "They get longer as the book goes on. Everything in them is explained in BASIC on the Night Shift and PEEK & POKE." }
        ]
      },
      {
        title: "1. The number in the vault",
        blocks: [
          { p: "The computer thinks of a number from 1 to 100. Seven guesses is always enough, if you are clever about it." },
          { code: ["10 X=RND(-TI): N=INT(RND(1)*100)+1: G=0", '20 INPUT "YOUR GUESS";A: G=G+1', '30 IF A<N THEN PRINT "HIGHER": GOTO 20', '40 IF A>N THEN PRINT "LOWER": GOTO 20', '50 PRINT "OPEN! THAT TOOK";G;"GUESSES"', "RUN"] },
          { p: "Make it harder: have the vault lock itself for good after seven." }
        ]
      },
      {
        title: "2. Quick hands",
        blocks: [
          { p: "A letter appears. Press it as fast as you can. Ten letters, and your average at the end." },
          { code: ["10 X=RND(-TI): S=0: M=0", "20 FOR Q=1 TO 10: PRINT CHR$(147)", "30 FOR T=1 TO 500+RND(1)*1500: NEXT T", "40 L$=CHR$(65+INT(RND(1)*26))", "50 POKE 198,0: PRINT TAB(18);L$: T=TI", '60 GET K$: IF K$="" THEN 60', "70 S=S+TI-T: IF K$<>L$ THEN M=M+1", "80 NEXT Q", '90 PRINT CHR$(147);"AVERAGE";INT(S/6)/100;"SECONDS"', '100 PRINT "WRONG KEYS:";M', "RUN"] },
          { p: "POKE 198,0 forgets any key you pressed before the letter came up. It is there because people cheat." }
        ]
      },
      {
        title: "3. The airlock code",
        blocks: [
          { p: "Four figures, each from 1 to 6, open the airlock. After each try you are told how many are right and in place, and how many are right but somewhere else." },
          { code: [
            "10 X=RND(-TI): PRINT CHR$(147)",
            "20 FOR I=1 TO 4: C(I)=INT(RND(1)*6)+1: NEXT I",
            "30 FOR G=1 TO 10",
            '40 PRINT "TRY";G;: INPUT T$: IF LEN(T$)<>4 THEN 40',
            "50 P=0: E=0",
            "60 FOR I=1 TO 4: A(I)=VAL(MID$(T$,I,1)): B(I)=C(I)",
            "70 IF A(I)=B(I) THEN P=P+1: A(I)=-1: B(I)=-2",
            "80 NEXT I",
            "90 FOR I=1 TO 4: FOR J=1 TO 4",
            "100 IF A(I)=B(J) THEN E=E+1: A(I)=-1: B(J)=-2",
            "110 NEXT J: NEXT I",
            '120 PRINT "  IN PLACE:";P;" ELSEWHERE:";E',
            '130 IF P=4 THEN PRINT "THE DOOR OPENS.": END',
            "140 NEXT G",
            '150 PRINT "OUT OF AIR. IT WAS";C(1);C(2);C(3);C(4)',
            "RUN"
          ] },
          { p: "Type each try as one number, such as 1234." }
        ]
      },
      {
        title: "4. Docking",
        blocks: [
          { p: "Bring the shuttle in to the beacon. Each second, choose how hard to burn, from 0 to 9. Burning slows you down and uses fuel. Touch at 3 or less, and everybody keeps their teeth." },
          { code: [
            "10 PRINT CHR$(147): D=500: V=50: F=120",
            '20 PRINT "DISTANCE";INT(D);" SPEED";V;" FUEL";F',
            '30 INPUT "BURN 0-9";B',
            "40 IF B<0 OR B>9 THEN 30",
            "50 IF B>F THEN B=F",
            "60 F=F-B: V=V+3-B: D=D-V",
            "70 IF D>0 THEN 20",
            '80 PRINT "CONTACT AT SPEED";V',
            '90 IF V<=3 THEN PRINT "PERFECT. WELCOME ABOARD.": END',
            '100 IF V<=10 THEN PRINT "ROUGH. MIND THE CUPS.": END',
            '110 PRINT "THE BEACON HAS A NEW WINDOW."',
            "RUN"
          ] },
          { p: "The beacon pulls you in by 3 every second, so a burn of 3 holds your speed steady. It can be done with fuel to spare." }
        ]
      },
      {
        title: "5. Supply drop",
        blocks: [
          { p: "Fifteen crates fall. Slide the trolley under them with A and D. Hold the key down to keep moving." },
          { code: [
            "10 X=RND(-TI): PRINT CHR$(147): S=0: P=18: Q=1984",
            "20 POKE 53280,0: POKE 53281,0",
            "30 FOR I=0 TO 39: POKE 56256+I,14: NEXT I: GOSUB 200",
            "40 FOR N=1 TO 15: C=INT(RND(1)*36)+2",
            "50 FOR R=2 TO 23: A=1024+R*40+C",
            "60 POKE A+54272,1: POKE A,102: K=PEEK(197)",
            "70 IF K=10 AND P>2 THEN P=P-2: GOSUB 200",
            "80 IF K=18 AND P<34 THEN P=P+2: GOSUB 200",
            "90 POKE A,32: NEXT R",
            "100 IF C>=P AND C<=P+3 THEN S=S+1",
            '110 PRINT CHR$(19);"CAUGHT";S;CHR$(157);" OF";N',
            "120 NEXT N: POKE 198,0: END",
            "200 POKE Q+P-2,32: POKE Q+P-1,32: POKE Q+P,160",
            "210 POKE Q+P+1,160: POKE Q+P+2,160: POKE Q+P+3,160",
            "220 POKE Q+P+4,32: POKE Q+P+5,32: RETURN",
            "RUN"
          ] },
          { p: "PEEK(197) is the key held down: 10 is A and 18 is D. The job at line 200 draws the trolley, with a space on each side to rub out where it was." }
        ]
      },
      {
        title: "6. The long corridor",
        blocks: [
          { p: "Steer down a corridor that will not stay still. A goes left, D goes right. The longer you last, the better your score." },
          { code: [
            "10 X=RND(-TI): PRINT CHR$(147): S=0",
            "20 POKE 53280,0: POKE 53281,0: POKE 646,14",
            "30 W=14: L=12: P=1024+12*40+19",
            '40 A$="####################"',
            "50 L=L+INT(RND(1)*3)-1",
            "60 IF L<1 THEN L=1",
            "70 IF L>22 THEN L=22",
            '80 PRINT TAB(L);"#";TAB(L+W);"#"',
            "90 K=PEEK(197): POKE P-40,32",
            "100 IF K=10 THEN P=P-1",
            "110 IF K=18 THEN P=P+1",
            "120 IF PEEK(P)=35 THEN 160",
            "130 POKE P+54272,1: POKE P,81",
            "140 S=S+1: IF S/40=INT(S/40) AND W>5 THEN W=W-1",
            "150 GOTO 50",
            '160 PRINT "CRUNCH! YOU WENT";S;"METRES"',
            "170 POKE 198,0",
            "RUN"
          ] },
          { p: "Printing at the bottom pushes the whole screen up, so the corridor comes to you. Line 140 makes it narrower every 40 metres, because life does." }
        ]
      },
      {
        title: "7. Something to look at",
        blocks: [
          { p: "Not a game. Type it in, and watch the computer weave a rug." },
          { code: [
            "10 PRINT CHR$(147): POKE 53280,0: POKE 53281,0",
            "20 DIM C(5): FOR I=0 TO 5: READ C(I): NEXT I",
            "30 FOR Y=0 TO 12: FOR X=0 TO 19",
            "40 N=INT((X*X+Y*Y*3)/22): N=C(N-INT(N/6)*6)",
            "50 A=1024+Y*40+X: B=1024+(24-Y)*40+X",
            "60 POKE A,160: POKE A+54272,N",
            "70 POKE A+39-2*X,160: POKE A+54311-2*X,N",
            "80 POKE B,160: POKE B+54272,N",
            "90 POKE B+39-2*X,160: POKE B+54311-2*X,N",
            "100 NEXT X: NEXT Y",
            "110 GET K$: IF K$=\"\" THEN 110",
            "120 PRINT CHR$(147)",
            "130 DATA 6,14,3,13,5,11",
            "RUN"
          ] },
          { p: "It works out one corner and copies it to the other three. Change the 22, change the 3, change the colours in line 130. No two rugs are alike." }
        ]
      }
    ]
  },

  /* ---------------------------------------------------------------------- */
  {
    id: "glance",
    title: "THE CAT AT A GLANCE",
    spine: ["AT A GLANCE"],
    imprint: "Rec-Bay 4 issue, Station Systems Office",
    about: "Look it up: commands, colours, codes, key numbers and memory.",
    tint: "#c3c9ce", ink: "#1f262c",          /* pale grey */
    pages: [
      {
        title: "Running and looking after programs",
        blocks: [
          { table: [
            ["RUN", "Start the program. RUN 100 starts at line 100"],
            ["LIST", "Show it. LIST 50-90 shows part of it"],
            ["NEW", "Wipe it"],
            ["CONT", "Carry on after a stop"],
            ["LOAD", 'Fetch it: LOAD"NAME",8'],
            ["SAVE", 'Keep it: SAVE"NAME",8'],
            ["VERIFY", 'Check it was kept: VERIFY"NAME",8'],
            ["FRE(0)", "Memory left. If it is below 0, add 65536"],
            ["REM", "A note to yourself. The computer skips it"]
          ] },
          { p: "To delete one line, type its number and press Enter." }
        ]
      },
      {
        title: "Program words",
        blocks: [
          { table: [
            ["PRINT", "Write on the screen. A semicolon stays put, a comma jumps to the next column"],
            ["INPUT A", "Ask, and wait for Enter"],
            ["GET K$", "Take one key, without waiting"],
            ["GOTO 50", "Jump to line 50"],
            ["GOSUB 50", "Do the job at line 50, until RETURN"],
            ["IF A=1 THEN", "Do the rest of the line only if it is true"],
            ["FOR I=1 TO 9", "Count, and go round at NEXT"],
            ["ON A GOTO 50,60", "50 if A is 1, 60 if it is 2"],
            ["READ, DATA", "Take the next item from the DATA lines"],
            ["RESTORE", "Start the DATA again"],
            ["DIM A(20)", "Make room for a list. Up to 10 needs no DIM"],
            ["DEF FNA(X)=", "Make your own sum, and use it as FNA(3)"],
            ["STOP, END", "Finish. STOP says where"]
          ] }
        ]
      },
      {
        title: "Numbers and words",
        blocks: [
          { table: [
            ["INT(X)", "Whole number below X"],
            ["RND(1)", "Chance, from 0 up to 1"],
            ["ABS(X)", "X without its minus sign"],
            ["SGN(X)", "-1, 0 or 1"],
            ["SQR(X)", "Square root"],
            ["X^2", "X to the power 2"],
            ["SIN COS TAN ATN", "Angles, in radians"],
            ["LEN(A$)", "How many characters"],
            ["LEFT$(A$,3)", "The first 3"],
            ["RIGHT$(A$,3)", "The last 3"],
            ["MID$(A$,2,3)", "3 of them, from the 2nd"],
            ["VAL(A$)", "Words into a number"],
            ["STR$(X)", "A number into words"],
            ["ASC(A$)", "The code of the first character"],
            ["CHR$(65)", "The character with that code"],
            ["TI, TI$", "The clock: sixtieths, and HHMMSS"],
            ["TAB(9), SPC(9)", "Inside PRINT: go to column 9, or skip 9"]
          ] }
        ]
      },
      {
        title: "Codes to print",
        blocks: [
          { p: "Use these with PRINT CHR$( )." },
          { table: [
            ["147", "Wipe the screen"], ["19", "Cursor to the top corner"],
            ["17", "Cursor down"], ["145", "Cursor up"],
            ["29", "Cursor right"], ["157", "Cursor left"],
            ["18", "Reversed on"], ["146", "Reversed off"],
            ["14", "Small letters"], ["142", "Capitals and pictures"],
            ["13", "Enter"], ["34", "A quote mark"]
          ] },
          { code: ['10 PRINT CHR$(147);CHR$(17);CHR$(17)', '20 PRINT TAB(12);CHR$(18);" ALL IS WELL ";CHR$(146)', "RUN"] }
        ]
      },
      {
        title: "Colours",
        blocks: [
          { p: "The first number is for POKE. The second is for PRINT CHR$( )." },
          { table: [
            ["0, 144", "Black"], ["1, 5", "White"], ["2, 28", "Red"], ["3, 159", "Cyan"],
            ["4, 156", "Purple"], ["5, 30", "Green"], ["6, 31", "Blue"], ["7, 158", "Yellow"],
            ["8, 129", "Orange"], ["9, 149", "Brown"], ["10, 150", "Pink"], ["11, 151", "Dark grey"],
            ["12, 152", "Grey"], ["13, 153", "Light green"], ["14, 154", "Light blue"], ["15, 155", "Light grey"]
          ] }
        ]
      },
      {
        title: "Where things live",
        blocks: [
          { table: [
            ["197", "The key held down now"],
            ["198", "How many keys are waiting"],
            ["646", "Text colour"],
            ["650", "Key repeat"],
            ["832 to 1023", "Room for three sprite pictures"],
            ["1024 to 2023", "The screen"],
            ["2040 to 2047", "Where the sprite pictures are"],
            ["2048 to 40959", "Your BASIC program"],
            ["49152 to 53247", "Free, for machine code"],
            ["53248 on", "Pictures and sprites"],
            ["53280, 53281", "Border and background"],
            ["54272 on", "Sound"],
            ["55296 to 56295", "The screen's colours"],
            ["56320, 56321", "Joystick ports 2 and 1"]
          ] }
        ]
      },
      {
        title: "Useful one-liners",
        blocks: [
          { p: "Restart the computer:" },
          { now: true, reset: true, code: ["SYS 64738"] },
          { p: "How much memory is left:" },
          { now: true, code: ["PRINT FRE(0)-65536*(FRE(0)<0)"] },
          { p: "Roll a die:" },
          { now: true, code: ["PRINT INT(RND(0)*6)+1"] },
          { p: "How long the computer has been on, in minutes:" },
          { now: true, code: ["PRINT INT(TI/3600)"] },
          { p: "What the ninety-ninth square is, because somebody always asks:" },
          { now: true, code: ["PRINT 99*99"] }
        ]
      }
    ]
  }
];
