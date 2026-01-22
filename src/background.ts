import { ScrapeStep, ScrapeResult, ScrapeStatus } from "./types";

let isStopped = false;

function isMatch(current: string, target: string) {
  try {
    const c = new URL(current);
    const t = new URL(target);
    return c.origin === t.origin && c.pathname === t.pathname;
  } catch {
    return current === target;
  }
}

async function injectedScraper(
  steps: ScrapeStep[],
  containerSelector?: string | null,
): Promise<ScrapeResult> {
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const result: ScrapeResult = {};

  function highlight(el: HTMLElement, color = "red") {
    const original = el.style.outline;
    el.style.outline = `2px solid ${color}`;
    setTimeout(() => {
      el.style.outline = original;
    }, 1000);
  }

  function waitForSelector(selector: string, timeout = 10000): Promise<void> {
    return new Promise((resolve) => {
      if (document.querySelector(selector)) {
        return resolve();
      }

      const observer = new MutationObserver(() => {
        if (document.querySelector(selector)) {
          observer.disconnect();
          resolve();
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      setTimeout(() => {
        observer.disconnect();
        resolve(); // Resolve anyway after timeout to allow scraping to attempt/fail gracefully
      }, timeout);
    });
  }

  function extractValue(el: HTMLElement, type: string): string {
    switch (type) {
      case "innerText":
        return el.innerText.replace(/[\n\r]+/g, ", ").trim();
      case "src":
        return (el as HTMLImageElement | HTMLScriptElement).src || el.getAttribute("src") || "";
      case "href":
        return (el as HTMLAnchorElement).href || el.getAttribute("href") || "";
      case "value":
        return (el as HTMLInputElement).value;
      default:
        return el.innerText.replace(/[\n\r]+/g, ", ").trim();
    }
  }

  console.log("[Extension] Starting Scraper...");

  if (containerSelector && containerSelector.trim() !== "") {
    const containers = document.querySelectorAll(containerSelector);

    if (containers.length === 0) {
      return { error: "No containers found" };
    }

    const rows: any[] = [];
    const containerArray = Array.from(containers) as HTMLElement[];

    if (document.visibilityState === "visible") {
      containerArray.forEach((c) => {
        c.scrollIntoView({ behavior: "smooth", block: "center" });
        highlight(c, "orange");
      });
      await sleep(1000);
    }

    for (const container of containerArray) {
      const row: any = {};
      for (const step of steps) {
        // Limitation: waitForSelector works on document scope typically.
        // For container scoped scraping, we might assume container is ready.
        // We could implement container-scoped wait, but for now let's assume if container is here, we just query.
        const stepElements = container.querySelectorAll(step.selector);

        if (stepElements.length === 0) {
          row[step.name] = null;
        } else if (stepElements.length === 1) {
          const el = stepElements[0] as HTMLElement;
          row[step.name] = extractValue(el, step.get);
        } else {
          const vals: string[] = [];
          stepElements.forEach((node) => {
            vals.push(extractValue(node as HTMLElement, step.get));
          });
          // Deduplicate values to avoid redundant text (e.g. mobile/desktop duplicate elements)
          const uniqueVals = [...new Set(vals)];
          row[step.name] = uniqueVals.join(", ");
        }
      }
      rows.push(row);
    }

    return { _rows: rows } as any;
  }

  for (const step of steps) {
    if (step.wait > 0) {
      await sleep(step.wait * 1000);
    }

    if (step.waitFor) {
      await waitForSelector(step.selector);
    }

    const elements = document.querySelectorAll(step.selector);

    if (elements.length === 0) {
      result[step.name] = null;
      continue;
    }

    const values: string[] = [];
    elements.forEach((node) => {
      const el = node as HTMLElement;
      if (document.visibilityState === "visible") {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        highlight(el, "cyan");
      }
      if (step.click && values.length === 0) {
        el.click();
      }
      values.push(extractValue(el, step.get));
    });

    if (step.click) {
      await sleep(500);
    }

    // Deduplicate values to handle cases where selector matches multiple identical elements (e.g. hidden duplicates)
    const uniqueValues = [...new Set(values)];
    result[step.name] = uniqueValues.length === 1 ? uniqueValues[0] : uniqueValues;
  }

  return result;
}

function transformData(result: ScrapeResult): any {
  const keys = Object.keys(result);
  const arrayKeys = keys.filter((k) => Array.isArray(result[k]));

  if (arrayKeys.length === 0) {
    return result;
  }

  let maxLength = 0;
  arrayKeys.forEach((k) => {
    const val = result[k] as string[];
    if (val.length > maxLength) maxLength = val.length;
  });

  const rows: any[] = [];
  for (let i = 0; i < maxLength; i++) {
    const row: any = {};
    keys.forEach((key) => {
      const val = result[key];
      if (Array.isArray(val)) {
        row[key] = val[i] !== undefined ? val[i] : null;
      } else {
        row[key] = val;
      }
    });
    rows.push(row);
  }
  return rows;
}

async function getTargetTab(url: string, active = false): Promise<{ id: number; created: boolean }> {
  const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });

  if (activeTab && activeTab.url && isMatch(activeTab.url, url)) {
    return { id: activeTab.id!, created: false };
  }

  const tab = await chrome.tabs.create({ url, active });

  await new Promise<void>((resolve) => {
    let timeoutId: any;

    const listener = (tid: number, info: chrome.tabs.TabChangeInfo) => {
      if (tid === tab.id && info.status === "complete") {
        chrome.tabs.onUpdated.removeListener(listener);
        clearTimeout(timeoutId);
        setTimeout(resolve, 2000);
      }
    };
    chrome.tabs.onUpdated.addListener(listener);

    timeoutId = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      console.warn(`[Extension] Tab ${tab.id} load timed out.`);
      resolve();
    }, 30000);
  });

  return { id: tab.id!, created: true };
}

async function updateStatus(message: string) {
  chrome.storage.local.get("scraperStatus", (result) => {
    const currentData = result.scraperStatus?.data || [];
    chrome.storage.local.set({
      scraperStatus: {
        state: "running",
        message,
        data: currentData,
        lastUpdated: Date.now(),
      },
    });
  });
}

// Recursive processing function
async function processRecursive(data: any, steps: ScrapeStep[]): Promise<any> {
  const rows = data._rows ? data._rows : [data];

  // Check if we have any visiting steps
  const visitSteps = steps.filter((s) => s.type === "visit" && s.subSteps && s.subSteps.length > 0);

  if (visitSteps.length === 0) {
    return data._rows ? data._rows : data;
  }

  for (const row of rows) {
    if (isStopped) throw new Error("Scraping stopped by user.");
    for (const step of visitSteps) {
      if (isStopped) break;
      const val = row[step.name];
      if (!val) continue;

      const targets = Array.isArray(val) ? val : [val];
      const subResults: any[] = [];

      for (let i = 0; i < targets.length; i++) {
        const url = targets[i];
        if (typeof url === "string" && (url.startsWith("http") || url.startsWith("https"))) {
          await updateStatus(`Visiting ${url}...`);
          try {
            // Recursively scrape the URL
            const res = await scrapeUrl(url, step.subSteps!);
            subResults.push(res);
          } catch (e) {
            console.error(`Failed to visit ${url}`, e);
            subResults.push({ error: "Failed to visit" });
          }
        }
      }

      // Replace the URL(s) with the result object(s)
      if (Array.isArray(val)) {
        row[step.name] = subResults;
      } else {
        row[step.name] = subResults[0] || null;
      }
    }
  }

  return data._rows ? rows : rows[0];
}

async function scrapeUrl(url: string, steps: ScrapeStep[], containerSelector?: string | null): Promise<any> {
  if (isStopped) return { error: "Scraping stopped by user." };

  let tabId: number | null = null;
  let tabCreated = false;

  try {
    const target = await getTargetTab(url, false); // Open in background if possible
    tabId = target.id;
    tabCreated = target.created;

    if (isStopped) throw new Error("Scraping stopped by user.");

    const injectionResults = await chrome.scripting.executeScript({
      target: { tabId },
      func: injectedScraper,
      args: [steps, containerSelector || null],
    });

    const rawResult = injectionResults[0]?.result as any;
    if (!rawResult || rawResult.error) return rawResult;

    // Process recursive steps
    const finalResult = await processRecursive(rawResult, steps);
    return finalResult;
  } catch (err: any) {
    if (err.message === "Scraping stopped by user.") return { error: "Scraping stopped by user." };
    return { error: err.message };
  } finally {
    if (tabCreated && tabId !== null) {
      try {
        await chrome.tabs.remove(tabId);
      } catch {}
    }
  }
}

async function handleScrape(url: string, steps: ScrapeStep[], containerSelector?: string) {
  isStopped = false; // Reset flag
  try {
    await updateStatus("Starting scrape...");

    // We treat the root scrape simpler but essentially it is just scrapeUrl
    // However, for the ROOT, we might want to prioritize the Active Tab if it matches.
    // scrapeUrl already calls getTargetTab which checks active tab.

    // Also, at the very end, we might need to transformData if it's flat.
    // But if it's nested (from processRecursive), we should possibly skip transformData or use a better one.
    // For now, let's trust the structure returned by processRecursive.

    const result = await scrapeUrl(url, steps, containerSelector);

    if (result && result.error) {
      if (result.error === "Scraping stopped by user.") {
        await chrome.storage.local.set({
          scraperStatus: {
            state: "error",
            message: "Scraping stopped by user.",
            data: [],
            lastUpdated: Date.now(),
          },
        });
        return;
      }

      await chrome.storage.local.set({
        scraperStatus: {
          state: "error",
          message: result.error,
          data: [],
          lastUpdated: Date.now(),
        },
      });
      return;
    }

    // Attempt transform if it looks like a flat result and not already rows
    let finalData = result;
    if (!Array.isArray(result) && !result._rows && !steps.some((s) => s.type === "visit")) {
      finalData = transformData(result);
    }

    await chrome.storage.local.set({
      scraperStatus: {
        state: "completed",
        message: "Scraping successful!",
        data: finalData,
        lastUpdated: Date.now(),
      },
    });
  } catch (err: any) {
    const status: ScrapeStatus = {
      state: "error",
      message: err.message,
      data: [],
      lastUpdated: Date.now(),
    };
    await chrome.storage.local.set({ scraperStatus: status });
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "start_scrape") {
    sendResponse({ status: "started" });
    const { url, steps, containerSelector } = message.payload;
    handleScrape(url, steps, containerSelector);
  } else if (message.action === "stop_scrape") {
    isStopped = true;
    sendResponse({ status: "stopping" });
  }
  return true;
});
