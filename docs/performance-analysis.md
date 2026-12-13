# Performance Analysis — 520 Activity Dataset

A Chrome DevTools Performance recording was captured while the itinerary contained the 520-activity demo dataset. The selected recording interval was 20.337 seconds. Chrome's Summary panel reported 332 ms of scripting, 271 ms of system activity, 193 ms of rendering, and 147 ms of painting. The capture reported a CLS value of 0. LCP and INP were not reported, so this recording does not establish those metrics.

A large itinerary can create rendering and scrolling overhead if every activity card is mounted at once. To limit that work, DayColumn uses custom windowing when a day contains more than 30 activities, rendering rows near the current scroll position and using spacer elements for omitted rows. ActivityCard uses React.memo; rollups and filtering use memoized calculations to reduce unnecessary work. The activity-detail and conflict dialogs are lazy-loaded, keeping their code out of the initial route until needed.

This is a single recording, not a before-and-after benchmark. The timings describe this capture and do not prove a quantified improvement. The screenshot is saved as docs/performance-trace.png.
