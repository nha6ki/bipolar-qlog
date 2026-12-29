# Bipolar Q-Log

**English** · [日本語](README.ja.md)

[Open the web demo](https://nha6ki.github.io/bipolar-qlog/?lang=en) · [Start with an empty diary](https://nha6ki.github.io/bipolar-qlog/?lang=en&demo=empty)

Bipolar Q-Log is a bilingual diary demo for exploring self-monitoring in bipolar disorder. Try eight weeks of fictional entries to see how sleep and mood change over time, compare assessment scores, and prepare a report for an appointment.

**Use fictional data only. Do not enter personal or medical information.** This demo does not diagnose, treat, or prevent illness. It does not monitor users, notify clinicians, or provide emergency assistance.

## Try the demo

Open the demo in your browser without an account or installation. To use it offline, download [docs/index.html](docs/index.html), open it in a browser, and select **EN**. External references require an internet connection.

1. **Today** — Review sample sleep and mood entries, then try recording a fictional answer.
2. **Questions** — Choose from 264 prompts, write your own, or complete and schedule assessments.
3. **[Review](https://nha6ki.github.io/bipolar-qlog/?lang=en&view=review)** — Compare daily charts, follow scores for each assessment, and find support resources.
4. **[Report](https://nha6ki.github.io/bipolar-qlog/?lang=en&view=report)** — Choose a date range and the entries to include. Preview the report before saving a PDF or printing it.

In **My questions**, open **Paused** and choose **Remove from list**. Earlier answers remain available in Review and Report. Use **Browse** to add the prompt again, including prompts you wrote yourself.

Daily prompts ask about the day being recorded. Sleep is logged against the date you woke up. Each assessment keeps its own time frame. Earlier entries that describe a moment in time retain their original values.

**Mood** is an optional daily check-in. Use 0 for your usual mood, −1 to −3 for feeling lower and +1 to +3 for feeling more elevated. It has no diagnostic cutoff. If both occur together, you can also use **Both moods at once**. Earlier low and elevated mood responses remain separate.

When you first open a report or change the date range, only active daily prompts with entries in the period are selected. Inactive prompts and assessment scales start unchecked. Select inactive prompts individually or include them with **Select all** under daily entries. Each section has its own **Select all** and **Clear all** buttons. Include the discussion note separately. One confirmation at export covers gambling, sexual interest and the amount spent on unplanned purchases. Detailed reports also include written answers in that same check, including custom free text and optional notes about alcohol. No prompt appears when none of these are included.

Reorder prompts within a time slot in **My questions**. Review and appointment reports, including both PDF formats, follow that order.

For a local copy, append `?lang=en` to the file URL. Add `&demo=empty`, `&view=review`, or `&view=report` to open a specific view in English.

### Log sleep in two steps

In **Today**, select **Log bedtime** at night. In the morning, choose **Log wake time**. You can try both steps immediately by picking yesterday’s date and a fictional bedtime less than 24 hours ago. The app counts one answer on the wake date. The interval uses local clock times and includes time awake in bed. You can still enter both times together or enter an estimate of hours slept.

In **Review**, each column connects bedtime (circle) to wake time (square). Select a day to read the exact times. Estimates entered in hours appear on their own duration chart and leave a gap in the clock chart.

In **Report**, select the sleep duration entry to include the bedtime and wake time chart in both PDF formats. Each column represents a wake date. Hours entered manually have no time markers. The chart appears only if the period contains a recorded bedtime and wake time.

## Data and privacy

- The app keeps answers, notes, and schedules in page memory. It does not send your entries to a server. Reloading resets completed entries and schedules.
- The initial theme follows your device. Use the moon or sun button at the top right to switch between dark and light. The browser remembers your choice when storage is available. Otherwise it lasts for the open page. PDFs and printouts keep a white background.
- The browser automatically stores the pending bedtime date and time for that demo mode. Reopen the same mode in the same browser. The app removes the draft on completion, cancellation, or the first check after 24 hours. Closing the browser delays cleanup. Avoid logging bedtime on shared devices. If browser storage is unavailable, keep the tab open.
- The summary report omits free-text answers and optional details. The detailed report includes them for selected prompts. A discussion note appears in either version only if you select it for inclusion.
- PDFs are image-based. Reloading the demo does not remove downloads or printouts. Keep health information, reports, and personal details out of public issues and comments.

## Development

Use Python 3.10 or later and Node.js 22 or later. No additional packages are required.

```sh
python3 -X utf8 build.py
node test.mjs
```

Edit the files in `src/`. The build generates the standalone app in `docs/index.html` and development previews in `.dev/`. The standalone app excludes developer checks. After editing, rebuild, run the tests, and commit the generated files in `docs/` with your source changes.

Both tab icons are embedded in the HTML and follow the active theme. The hosted home-screen shortcut uses the fixed light artwork in `icons/` and `site.webmanifest`. Only when changing the artwork, run `node tools/export-icons.mjs` with Inkscape 1.4 before building to refresh `src/icons/`.

## Author and license

Created by [Haruki Niwa](https://nha6ki.github.io/) · © 2026

The [MIT License](LICENSE) covers the original code, diary questions, explanatory text and documentation. You may modify, redistribute and sell the covered material. Include the copyright and permission notices in copies or substantial portions.

The Bipolar Q-Log logo and icons are excluded, including the SVG artwork in `src/app.js`, the images in `src/icons/` and `docs/icons/`, and embedded copies in `docs/index.html`. © 2026 Haruki Niwa. All rights reserved. To redistribute under MIT alone, replace or remove the artwork and any separately licensed content.

The public demo is for fictional data only. Do not enter personal or real health information. It is not intended for clinical use.

PHQ-4, PHQ-9, GAD-7, PHQ-15, DMX-12, and BDSx have separate [sources and terms of use](THIRD_PARTY_NOTICES.md). The Japanese translation of BDSx is an unvalidated draft prepared for this demo.
