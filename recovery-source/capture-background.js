import {registerProgressMessages} from "./capture-progress-background.js";
// All capture paths share a queue: Chromium limits captureVisibleTab calls.
// Checking tab identity both before and after capture prevents saving another
// tab if the user switches away while a multi-tile capture is running.
export function createViewportCapture(api = chrome, interval = 550) {
  let queue = Promise.resolve(), lastCapture = 0;
  return (sender) => {
    const task = queue.then(async () => {
      const tabId = sender?.tab?.id, windowId = sender?.tab?.windowId;
      if (!Number.isInteger(tabId) || !Number.isInteger(windowId)) throw new Error("Screenshot requires a normal browser tab.");
      const validate = async () => {
        const [active] = await api.tabs.query({ active: true, windowId });
        if (active?.id !== tabId) throw new Error("Screenshot stopped because you switched tabs. Return to the page and try again.");
        const current = await api.tabs.get(tabId);
        if (sender.tab.url && current.url && sender.tab.url !== current.url) throw new Error("The page navigated during capture. Please try again.");
      };
      let error;
      for (let attempt = 0; attempt < 2; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, interval - (Date.now() - lastCapture))));
        await validate();
        lastCapture = Date.now();
        try {
          const dataUrl = await api.tabs.captureVisibleTab(windowId, { format: "png" });
          await validate();
          if (!dataUrl?.startsWith("data:image/png")) throw new Error("The browser returned an empty screenshot.");
          return dataUrl;
        } catch (failure) { error = failure; }
      }
      throw new Error(error?.message || "The browser blocked this screenshot. Try a normal website and keep the tab active.");
    });
    queue = task.catch(() => {});
    return task;
  };
}

export function registerCaptureMessages(api = chrome) {
  const capture = createViewportCapture(api);
  registerProgressMessages(api);
  api.runtime.onMessage.addListener((message, sender, respond) => {
    if (message?.type === "captureTile" || message?.type === "capture") {
      capture(sender).then((dataUrl) => respond(message.type === "capture" ? dataUrl : { dataUrl })).catch((error) => respond(message.type === "capture" ? null : { error: error.message }));
      return true;
    }
    if (message?.type === "captureFrames") {
      if (!sender.tab?.id || sender.frameId !== 0) { respond({ frames: [] }); return; }
      api.scripting.executeScript({ target: { tabId: sender.tab.id, allFrames: true }, func: () => ({ url: location.href, width: innerWidth, height: innerHeight }) })
        .then((frames) => respond({ frames: frames.map((entry) => ({ frameId: entry.frameId, ...entry.result })) }))
        .catch((error) => respond({ frames: [], error: error.message }));
      return true;
    }
    if (message?.type === "captureFrameRequest" || message?.type === "cancelFrameCapture") {
      if (!sender.tab?.id || sender.frameId !== 0 || !Number.isInteger(message.frameId) || message.frameId <= 0) { respond({ error: "Invalid preview target." }); return; }
      const forward = async () => {
        const payload = { type: message.type === "captureFrameRequest" ? "captureFrame" : "cancelCaptureFrame", crop: message.crop, requestId: message.requestId, progressId:message.progressId };
        const send = () => api.tabs.sendMessage(sender.tab.id, payload, { frameId: message.frameId });
        try { return await send(); }
        catch (error) {
          if (message.type === "cancelFrameCapture") return { error: error.message };
          // A preview may have loaded before the extension was reloaded.
          await api.scripting.executeScript({ target: { tabId: sender.tab.id, frameIds: [message.frameId] }, files: ["content-scripts/content.js"] });
          return await send();
        }
      };
      forward().then(respond).catch((error) => respond({ error: "This preview could not be reached. Open it in a new tab. " + error.message }));
      return true;
    }
  });
}
