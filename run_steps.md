1. Match Centre (/)
Scoreboard (dark green hero)

Confirm the header shows "LIVE STATE" (or "COMPLETED" if the demo match finished) and "T20 CRICKET / DEMO MATCH".
Leave the page open ~30–60 seconds. The score/overs should tick up automatically (the sim advances every few seconds; the page polls every 4s).
Check the bottom strip: "India need X from Y balls" and "Required rate" should both decrease/change as runs are added.
If the match is completed, verify it shows the result instead of the chase line.
AI Match Brain (moment cards)

Watch the left column — new "moment" cards (e.g. "Momentum is shifting") should appear after big events (fours, sixes, wickets).
Each card should show an impact badge (HIGH/MEDIUM impact) and an explanation paragraph.
Tactical Arena (community poll)

When an over ends, a new question appears (e.g. "Over 21: will it produce more than 10 runs?") with a "CLOSES IN 00:22" badge.
Note the vote % on each option and the total vote count.
Click an option. It should lock, show "Your call: <choice> — locked", and the vote % should update (your vote added).
Try clicking again / reloading — you should NOT be able to vote twice in the same over (one locked call per over).
Wait for the over to finish. Under "Your recent calls" you should see the result: "+25 IQ" (or more with a streak) if correct, "missed" if wrong.
Verify your Fan IQ points changed accordingly (see leaderboard).
Hot takes feed (tweets)

Type a take (max 280 chars) and click Post — it should appear instantly at the bottom of the list with your name "You".
Click the heart on any take — the count should increase and the heart fills red.
Click the same heart again — it un-likes and the count drops (toggle behavior).
Try posting an empty message — the Post button should stay disabled.
Global Fan Chat (right rail)

Type a message and click Send — it appears in the feed with your name in green and a timestamp.
Bot messages from other fans should trickle in over time (polls every 5s).
Empty message → Send disabled.
Fan IQ leaderboard

Verify your row ("You") is highlighted in green with your live IQ points.
After winning/losing a prediction, your IQ, rank position, and the top-5 list should update on the next poll.
If you're ranked below 5th, a separate highlighted "You" row appears below the top 5.
Rule Check + Match Companion + Event Timeline

RuleCheck: trigger/inspect a rule explanation (e.g. ask about a dismissal or field rule) and confirm a plain-English explanation renders.
Match Companion: ask the AI a question about the match state (e.g. "what does India need?") and confirm a grounded answer streams in.
Event Timeline: confirm ball-by-ball entries (FOUR!, SIX!, WICKET!, dot balls) appear in order with over numbers.
2. Watch Party landing (/watchparty)
Header should show "02 / Watch together" and the featured-room hero with the stadium photo, "FEATURED ROOM" + "LIVE NOW" badges.
Click "Join room ↗" on the hero — you should land in that room's view.
Search: type garbage ("zzz") — the grid should show the empty state; type part of a room name — it filters live.
Filters: click "Video + voice" and "Voice only" — the grid filters (rooms alternate type by id). "All rooms" restores everything.
Create room: click "+ Create room" — it creates a room and navigates you straight into it. Go back to /watchparty and confirm the new room appears in the grid.
Room cards should show type badge, host, and a fans count (e.g. "5 / 12 fans").
3. Watch party room (/watchparty?room=N)
"← All watch parties" takes you back to the landing page.
Room chat: send a message — it appears with your name highlighted. Existing bot messages (e.g. from CoverDriver_99) should be visible. Messages sync across tabs: open the same room URL in a second tab and chat from one — it should appear in the other within a few seconds.
Join call: click "Join call" — the browser will ask for mic/camera permission. Grant it (or deny and continue). Your tile should show live video if the camera is on; the button flips to "Leave room" (red).
Mute/Unmute: toggle — the mic icon on your tile switches between mic and muted state.
Start/Stop camera: toggle — your tile switches between live video and the "YOU" placeholder.
Share screen: click it and pick a screen/window in the browser picker — your tile shows the screen share; click again to stop.
Reactions: click any reaction button — an emoji floats up the stage. In a second tab joined to the same call, reactions from the other tab should also float.
Multi-user call test: open the room in two browser tabs/windows, join the call in both — each should see the other's video tile with their name badge (WebRTC peer connection).
Copy invite link / Invite friends: click each — the button should flash "Copied!" and the clipboard should contain the room link/code. Paste it in a new tab to join.
In this room panel (left): shows the participant list and who's "on call" vs "watching" — should update when you join/leave the call.
Quick cross-cutting checks
Refresh any page — state (votes, takes, likes, chat, rooms) persists because it's all stored in Neon Postgres.
Navigate Match Centre ↔ Watch Party via the top nav — active tab is highlighted.
Resize to mobile width — layouts should stack cleanly (grid → single column).
If anything fails, tell me which step and what you saw and I'll fix it.