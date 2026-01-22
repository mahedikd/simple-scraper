export interface ScrapeStep {
  id: string;
  name: string;
  selector: string;
  wait: number;
  waitFor?: boolean;
  click: boolean;
  get: "innerText" | "src" | "href" | "value";
  type: "scrape" | "visit";
  subSteps?: ScrapeStep[];
}

export interface ScrapeConfig {
  url: string;
  containerSelector?: string;
  steps: ScrapeStep[];
}

export interface ScrapeResult {
  [key: string]: string | string[] | null;
}

export interface ScrapeStatus {
  state: "idle" | "running" | "completed" | "error";
  message?: string;
  data?: ScrapeResult | any[];
  lastUpdated: number;
}

export interface PickedSelector {
  stepId: string;
  selector: string;
  url: string;
}
