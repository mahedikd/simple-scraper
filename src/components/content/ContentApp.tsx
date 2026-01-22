import { useEffect, useState } from "react";
import { generateSelector } from "../../lib/selector-generator";
import { PickedSelector } from "../../types";

export const ContentApp = () => {
  const [isPicking, setIsPicking] = useState(false);
  const [currentStepId, setCurrentStepId] = useState<string | null>(null);
  const [hoveredElement, setHoveredElement] = useState<{
    rect: DOMRect;
    selector: string;
    tagName: string;
    innerText?: string;
    value?: string;
    href?: string;
    src?: string;
  } | null>(null);

  useEffect(() => {
    const messageListener = (
      request: any,
      _sender: chrome.runtime.MessageSender,
      sendResponse: (response: any) => void,
    ) => {
      if (request.action === "TOGGLE_PICKER") {
        setCurrentStepId(request.stepId);
        setIsPicking(true);
        sendResponse({ status: "ok" });
      }
    };

    chrome.runtime.onMessage.addListener(messageListener);
    return () => chrome.runtime.onMessage.removeListener(messageListener);
  }, []);

  useEffect(() => {
    if (!isPicking) {
      setHoveredElement(null);
      return;
    }

    const handleMouseOver = (e: MouseEvent) => {
      e.stopPropagation();
      const target = e.target as HTMLElement;
      const selector = generateSelector(target);
      const rect = target.getBoundingClientRect();

      let tagName = target.tagName.toLowerCase();
      if (target.id) tagName += `#${target.id}`;
      if (target.className && typeof target.className === "string") {
        const classes = target.className.split(" ").join(".");
        if (classes.length > 20) {
          tagName += `.${classes.substring(0, 20)}...`;
        } else if (classes) {
          tagName += `.${classes}`;
        }
      }

      const castTarget = target as any;
      const innerText = target.innerText?.substring(0, 200) || "";
      const value = castTarget.value;
      const href = castTarget.href;
      const src = castTarget.src;

      setHoveredElement({
        rect,
        selector,
        tagName,
        innerText: innerText.trim() ? innerText : undefined,
        value: typeof value === "string" && value ? value : undefined,
        href: typeof href === "string" && href ? href : undefined,
        src: typeof src === "string" && src ? src : undefined,
      });
    };

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const target = e.target as HTMLElement;
      const selector = generateSelector(target);

      console.log("[Scraper Agent] Picked selector:", selector);

      if (currentStepId) {
        const data: PickedSelector = {
          stepId: currentStepId,
          selector,
          url: window.location.href,
        };
        chrome.storage.local.set({ pickedSelector: data }, () => {
          // Visual feedback could be here (e.g. flash green)
          // For now, just close after a brief delay or immediately
          setTimeout(() => {
            disablePicker();
          }, 200);
        });
      } else {
        disablePicker();
      }
    };

    const disablePicker = () => {
      setIsPicking(false);
      setCurrentStepId(null);
      setHoveredElement(null);
    };

    document.addEventListener("mouseover", handleMouseOver, true);
    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver, true);
      document.removeEventListener("click", handleClick, true);
    };
  }, [isPicking, currentStepId]);

  if (!isPicking) return null;

  return (
    <div className="scraper-agent-root fixed top-0 left-0 w-full h-full z-[999998] pointer-events-none">
      {/* Banner */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-blue-600 text-white py-1.5 px-4 rounded-b-lg font-semibold text-sm shadow-md z-[10000000] pointer-events-auto">
        Scraper Agent: Select an element
      </div>

      {hoveredElement && (
        <div
          className="fixed border-2 border-blue-500 shadow-[inset_0_0_0_2px_rgba(59,130,246,0.5)] z-[999999] pointer-events-none transition-all duration-100 ease-out"
          style={{
            top: hoveredElement.rect.top,
            left: hoveredElement.rect.left,
            width: hoveredElement.rect.width,
            height: hoveredElement.rect.height,
          }}
        />
      )}

      {hoveredElement && (
        <Tooltip
          rect={hoveredElement.rect}
          tagName={hoveredElement.tagName}
          selector={hoveredElement.selector}
          innerText={hoveredElement.innerText}
          value={hoveredElement.value}
          href={hoveredElement.href}
          src={hoveredElement.src}
        />
      )}
    </div>
  );
};

const Tooltip = ({
  rect,
  tagName,
  selector,
  innerText,
  value,
  href,
  src,
}: {
  rect: DOMRect;
  tagName: string;
  selector: string;
  innerText?: string;
  value?: string;
  href?: string;
  src?: string;
}) => {
  const isCloseToTop = rect.top < 250;

  return (
    <div
      className="fixed z-[9999999] bg-slate-900/95 text-white py-2 px-3 rounded-md text-xs font-mono shadow-md max-w-[300px] break-all border border-white/10 pointer-events-none"
      style={{
        left: Math.max(10, rect.left),
        top: isCloseToTop ? rect.bottom + 10 : undefined,
        bottom: !isCloseToTop ? window.innerHeight - rect.top + 10 : undefined,
      }}
    >
      <div className="font-bold mb-1 text-blue-400">Element</div>
      <div className="mb-1">{tagName}</div>
      <div className="font-bold mb-1 text-blue-400 border-t border-white/10 pt-1">Selector</div>
      <div className="text-slate-400 mb-1">{selector}</div>

      {innerText && (
        <>
          <div className="font-bold mb-1 text-blue-400 border-t border-white/10 pt-1">Text</div>
          <div className="text-slate-300 line-clamp-3">{innerText}</div>
        </>
      )}

      {value && (
        <>
          <div className="font-bold mb-1 text-blue-400 border-t border-white/10 pt-1">Value</div>
          <div className="text-slate-300 line-clamp-2">{value}</div>
        </>
      )}

      {href && (
        <>
          <div className="font-bold mb-1 text-blue-400 border-t border-white/10 pt-1">HREF</div>
          <div className="text-slate-300 break-all">{href}</div>
        </>
      )}

      {src && (
        <>
          <div className="font-bold mb-1 text-blue-400 border-t border-white/10 pt-1">SRC</div>
          <div className="text-slate-300 break-all">{src}</div>
        </>
      )}
    </div>
  );
};
