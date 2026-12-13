# Native WebMCP smoke test

Start the gallery with `bun run dev`. In a second terminal, run these commands with Chrome and [Playwright CLI](https://github.com/microsoft/playwright-cli) installed. They use a temporary directory and an isolated browser session. The WebMCP flag applies only to that session.

```sh
cd "$(mktemp -d)"
printf '%s\n' '{"browser":{"browserName":"chromium","isolated":true,"launchOptions":{"channel":"chrome","headless":true,"args":["--enable-features=WebMCP"]}}}' > webmcp.json
playwright-cli --session=forma-native open --browser=chrome --config="$PWD/webmcp.json" http://127.0.0.1:5173/
playwright-cli --session=forma-native webmcp-list
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Focus Mixer","action":"press"},{"ref":"Customize","action":"press"}]}'
playwright-cli --session=forma-native webmcp-call snapshot
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Preset","action":"setValue","args":["Deep space"]},{"ref":"3D depth","action":"setValue","args":[72]},{"ref":"Volume","action":"setValue","args":[38]}]}'
playwright-cli --session=forma-native webmcp-call query --params '{"kind":"slider"}'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Reset theme","action":"press"},{"ref":"Close customization","action":"press"}]}'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Focus Assistant","action":"press"}]}'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Ask Astra","action":"setValue","args":["Set volume to 35%"]}]}'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Send message","action":"press"}]}'
playwright-cli --session=forma-native webmcp-call snapshot
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Set volume to 35%","action":"press"},{"ref":"Focus Mixer","action":"press"}]}'
playwright-cli --session=forma-native webmcp-call query --params '{"text":"Volume"}'
playwright-cli --session=forma-native goto 'http://127.0.0.1:5173/#components/orbit'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Focus component","action":"setValue","args":["Date Picker"]}]}'
playwright-cli --session=forma-native webmcp-call snapshot
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Focus component","action":"setValue","args":["Orbit"]}]}'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Focus Orbit album","action":"setValue","args":["Celestial"]}]}'
playwright-cli --session=forma-native goto 'http://127.0.0.1:5173/#studio/all'
playwright-cli --session=forma-native webmcp-call snapshot
playwright-cli --session=forma-native goto 'http://127.0.0.1:5173/#components'
playwright-cli --session=forma-native webmcp-call snapshot
playwright-cli --session=forma-native webmcp-call query --params '{"within":"Segmented Control"}'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Rotary Knob","action":"setValue","args":[42]},{"ref":"Toggle Switch","action":"setChecked","args":[false]}]}'
playwright-cli --session=forma-native webmcp-call query --params '{"kind":"slider"}'
```

At desktop width, expect three registered tools. The mixer should come forward and change to a purple theme with depth 72 and volume 38. After sending the prompt to Astra, wait for the reply. The proposed volume stays at 68 until the apply action changes it to 35 in Mixer. The component orbit should center Date Picker and expose Release date after the transition. Selecting an Orbit album moves only the nested carousel. The gallery includes composite controls and static displays across 79 components. The segmented control offers Grid, List and Layers. The gallery action returns `ok: true`, the knob reads 42 and the switch is off. The final query should include the updated knob.

Check that an open preview prevents access to the gallery behind it.

```sh
playwright-cli --session=forma-native run-code 'async page => { await page.getByRole("button", {name: "Expand Power Button"}).click() }'
playwright-cli --session=forma-native webmcp-call snapshot
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Power Button","action":"setPressed","args":[false]}]}'
playwright-cli --session=forma-native press Escape
playwright-cli --session=forma-native webmcp-call query --params '{"kind":"toggle"}'
playwright-cli --session=forma-native goto 'http://127.0.0.1:5173/#examples/pace'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Road","action":"press"}]}'
playwright-cli --session=forma-native webmcp-call snapshot
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Away","action":"press"}]}'
playwright-cli --session=forma-native webmcp-call act --params '{"steps":[{"ref":"Culture","action":"press"}]}'
playwright-cli --session=forma-native webmcp-call snapshot
playwright-cli --session=forma-native close
```

The snapshot in the open dialog should be empty and the action should return `ok: false`. After Escape, Power Button should still have `pressed: true`. In Pace, pressing Road brings Aero 03 to the foreground. In Away, pressing Culture brings Kyoto forward and the snapshot should include Save Kyoto or Unsave Kyoto, depending on your favorites.

The original smoke test used Chrome 158 and Playwright CLI 0.1.25. The browser exposes [WebMCP through document.modelContext](https://developer.chrome.com/docs/ai/webmcp/imperative-api). The local inspector also works in browsers without this API.
