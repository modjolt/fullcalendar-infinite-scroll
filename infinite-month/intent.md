A month view that scrolls on forever in both directions, with the title following along.

New view `dayGridInfinite` (and the option `infiniteScroll` behind it). The month that is scrolled to becomes the
current one: the title, the buttons and `datesSet` follow. About a year is rendered at a time, and events are fetched
once every few months. Nothing jumps when months are added or removed: the space around the rows takes the difference,
not the scroll position. Other views stay as they are.
