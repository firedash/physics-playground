# For teachers

Every page follows the same six steps: a question, a guess, the scene, the explanation, challenges, and an optional check at the end. A page takes 8 to 12 minutes. The guess matters most, so give students time to commit to one before the scene runs.

## In class

Open any scene and choose **Open in teacher mode** at the bottom, or add `?teacher=1` to the address. The scene fills the screen and the exit ticket is hidden. You get:

- a **show of hands** count for each answer; press **Start the scene** once everyone has voted
- a **Freeze** button, to stop on the moment you want to talk about
- the **misconceptions to listen for**, with what to do in the scene when you hear one
- **three questions to discuss**

Try the [Energy park in teacher mode](~/c/9-5-energy-park/?teacher=1).

## At home and without internet

Every page a student has opened once works again without internet. To prepare a whole class at once, open the class page while online, for example [Class 9](~/class/9/), and press **Save this class for offline**. Answers finished offline wait on the phone and are sent the next time the site opens with internet.

## Setting up the site

You need a free GitHub account and the project's repository, which must be public on a free account.

1. In the repository choose **Settings**, then **Pages** in the **Code and automation** part of the sidebar.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab. **Test and deploy** runs after every change to the `main` branch. When it has a green tick, the site is live. If a test fails, the site stays as it was.

If your repository has a different name or owner, change `site` and `base` in `site.config.ts` to match its address.

## Collecting exit tickets

Until you do this, answers stay on each student's device.

1. Create a Google Sheet. In it, open **Extensions**, then **Apps Script**.
2. Delete what is there and paste in the whole of `backend/apps-script/Code.gs` from the repository.
3. Near the top, change `WRITE_KEY` from `change-me` to a word of your own. It will be visible in the site's code, so do not use a real password.
4. Save, choose `setup` in the list of functions and press **Run**. Google asks for your permission the first time. The Sheet now has three tabs: `responses`, `summary` and `concepts`.
5. Choose **Deploy**, then **New deployment**, and pick **Web app** as the type. It should run as you and be open to anyone. Copy the web app address.
6. In `site.config.ts`, put the address in `endpoint` and your word in `key`, and commit.
7. When the site has updated, open a scene on a phone, send a test ticket, and check that a row arrives in `responses`.

If you paste in a newer `Code.gs` later, run `setup` again, then use **Deploy**, **Manage deployments**, **Edit**, and choose a **New version**. That keeps the same address. A new deployment would get a different one.

Give each section a short **class code** such as 9B. Students type it once per device.

Google and GitHub sometimes rename their buttons. If a name here does not match, look for the nearest one.

## Reading the summary

The `summary` tab has one row for each scene, and a new row when a scene's version goes up. These limits are starting points. Adjust them after your first two classroom trials.

| What you see | Likely cause | What to try |
| --- | --- | --- |
| Prediction gain under 15 points | The scene never makes the wrong idea fail | Add a "Show me" or "Try this" that confronts the most common wrong answer |
| One wrong answer above 25% after play | That misconception is not addressed | Give it its own challenge |
| A control used in under 20% of sessions | It is hidden, unclear or pointless | Rename it, prompt for it, or remove it |
| Median active time under 60 seconds | The question is not landing, or the page is too hard | Simplify the first screen and test again on a phone |
| A challenge completed by under 30% | It is too hard or unclear | Add a better hint or accept a wider range |
| New question far below the second guess | Students learned the scene, not the idea | Add a second everyday example to the explanation |
| One word keeps appearing under "confusing" | Vocabulary | Rewrite that sentence and explain the term |

## Changing the words

Every word is in a text file: `src/content/en/concepts/` has one file per scene. Open a file on GitHub, press the pencil, edit and commit. The site updates in a few minutes.

- After changing a question, an explanation or a challenge, raise `version` by one. The summary then keeps the results before and after the change apart.
- Fill in `activity` with the matching activity from your textbook. It is empty because we did not want to guess.
- To change how a scene behaves, ask Claude Code. Name the scene and say what you saw in the summary.

Please check these against your textbooks:

- Each scene's class and chapter, and whether [Falling and orbits](~/c/9-4-falling-and-orbits/) (Class 9) belongs in your course at all.
- [Hot wires](~/c/8-2-hot-wires/) (Class 8) has an optional fuse. It is off until someone switches it on.
- [Going round in circles](~/c/9-2-going-round/) (Class 9) shows the formula a = v²/r next to the numbers. No challenge needs it.
- [Ohm's law bench](~/c/10-5-ohms-law-bench/) (Class 10) uses 1.0 × 10⁻⁶ Ω m for nichrome, the measured value. Your textbook's table may print a different number.

## Privacy

- No names, phone numbers, email addresses, roll numbers or locations are asked for or stored. The two writing boxes remind students not to give their name.
- Nothing leaves the device until the student taps Send.
- The site can add rows to your Sheet but cannot read them. Only your Google account can open the Sheet.
- Students are minors. Before you ask for names or roll numbers, agree with your school how parents' consent will be handled.
- There are no advertisements, trackers or outside scripts. Links to PhET open another website, which has its own rules.
