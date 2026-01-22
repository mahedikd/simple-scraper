import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { ScrapeStep, ScrapeStatus } from "./types";
import { Header } from "@/components/popup/Header";
import { ConfigSection } from "@/components/popup/ConfigSection";
import { StepList } from "@/components/popup/StepList";
import { Footer } from "@/components/popup/Footer";
import { downloadJson } from "@/lib/download-json";

const createStep = (): ScrapeStep => ({
  id: crypto.randomUUID(),
  name: "",
  selector: "",
  wait: 1,
  click: false,
  get: "innerText",
  type: "scrape",
  subSteps: [],
});

interface ScrapeConfig {
  url: string;
  containerSelector: string;
  steps: ScrapeStep[];
}

function Popup() {
  const [url, setUrl] = useState("");
  const [steps, setSteps] = useState<ScrapeStep[]>([createStep()]);
  const [status, setStatus] = useState<ScrapeStatus>({ state: "idle", lastUpdated: 0 });

  const [containerSelector, setContainerSelector] = useState("");

  useEffect(() => {
    chrome.storage.local.get(["scraperConfig", "scraperStatus", "pickedSelector"], (result) => {
      let loadedSteps = result.scraperConfig?.steps || [createStep()];

      if (result.scraperConfig) {
        if (result.scraperConfig.url) setUrl(result.scraperConfig.url);
        if (result.scraperConfig.containerSelector)
          setContainerSelector(result.scraperConfig.containerSelector);
      }

      if (result.pickedSelector) {
        const { stepId, selector, url: pickedUrl } = result.pickedSelector;
        const currentUrl = result.scraperConfig?.url || "";

        if (pickedUrl && currentUrl !== pickedUrl) {
          setUrl(pickedUrl);
        }

        loadedSteps = loadedSteps.map((s: ScrapeStep) => (s.id === stepId ? { ...s, selector } : s));
        chrome.storage.local.remove("pickedSelector");
      }

      setSteps(loadedSteps);

      if (result.scraperStatus) {
        setStatus(result.scraperStatus);
      }
    });

    // Listen for storage changes to update status in real-time
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.scraperStatus?.newValue) {
        setStatus(changes.scraperStatus.newValue);
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  useEffect(() => {
    const config: ScrapeConfig = { url, containerSelector, steps };
    chrome.storage.local.set({ scraperConfig: config });
  }, [url, steps, containerSelector]);

  // Handlers
  const addStep = () => setSteps([...steps, createStep()]);

  const removeStep = (id: string) => {
    if (steps.length > 1) {
      setSteps(steps.filter((s) => s.id !== id));
    } else {
      // If it's the only step, reset it to default
      setSteps([createStep()]);
    }
  };

  const updateStep = (id: string, field: keyof ScrapeStep, value: any) => {
    setSteps((currentSteps) => currentSteps.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleStart = async () => {
    if (!url) return;

    setStatus({ state: "running", lastUpdated: Date.now() });

    chrome.runtime.sendMessage({
      action: "start_scrape",
      payload: { url, steps, containerSelector },
    });
  };

  const handleStop = () => {
    chrome.runtime.sendMessage({ action: "stop_scrape" });
  };

  const getDomain = (u: string) => {
    try {
      return new URL(u).hostname.replace("www.", "");
    } catch {
      return "unknown";
    }
  };

  const handleDownload = () => {
    if (!status.data) return;
    const domain = getDomain(url);
    downloadJson(status.data, `scrappe_result_${domain}_${getTimestamp()}.json`);
  };

  const handleClear = async () => {
    setUrl("");
    setContainerSelector("");
    setSteps([createStep()]);
    setStatus({ state: "idle", lastUpdated: 0 });
    await chrome.storage.local.clear();
  };

  const handleClearResults = async () => {
    setStatus({ state: "idle", lastUpdated: 0 });
    await chrome.storage.local.remove("scraperStatus");
  };

  const handleExportConfig = () => {
    const config = { url, containerSelector, steps };
    const domain = getDomain(url);
    downloadJson(config, `scrappe_config_${domain}_${getTimestamp()}.json`);
  };

  const getTimestamp = () => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = now.toLocaleString("en-US", { month: "short" });
    const year = String(now.getFullYear()).slice(-2);
    return `${day}-${month}-${year}_${Math.floor(now.getTime() / 1000)}`;
  };

  const handleImportConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.url !== undefined && Array.isArray(json.steps)) {
          setUrl(json.url);
          if (json.containerSelector) setContainerSelector(json.containerSelector);
          setSteps(json.steps);
          // Persist immediately
          chrome.storage.local.set({ scraperConfig: json });
        } else {
          alert("Invalid config file.");
        }
      } catch (err) {
        alert("Failed to parse JSON.");
      }
    };
    reader.readAsText(file);
    // Reset value so same file can be selected again
    e.target.value = "";
  };

  const isRunning = status.state === "running";

  return (
    <div className="w-[600px] max-h-[600px] h-full flex flex-col bg-gray-900 text-gray-100 overflow-hidden font-sans">
      <Header
        status={status}
        onImport={handleImportConfig}
        onExport={handleExportConfig}
        onClear={handleClear}
      />

      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        <ConfigSection
          url={url}
          setUrl={setUrl}
          containerSelector={containerSelector}
          setContainerSelector={setContainerSelector}
        />

        <StepList steps={steps} addStep={addStep} removeStep={removeStep} updateStep={updateStep} />
      </main>

      <Footer
        handleStart={handleStart}
        handleStop={handleStop}
        isRunning={isRunning}
        url={url}
        status={status}
        handleClearResults={handleClearResults}
        handleDownload={handleDownload}
      />
    </div>
  );
}

const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}
