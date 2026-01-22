export const generateSelector = (element: HTMLElement): string => {
  if (element.id) return `#${element.id}`;
  if (element === document.body) return "body";

  let path: string[] = [];
  let current: HTMLElement | null = element;

  while (current && current !== document.body) {
    let selector = current.tagName.toLowerCase();

    if (current.id) {
      selector = `#${current.id}`;
      path.unshift(selector);
      break;
    } else {
      let parent = current.parentNode;
      if (parent) {
        const siblings = Array.from(parent.children);
        const index = siblings.indexOf(current) + 1;
        if (siblings.length > 1) {
          selector += `:nth-child(${index})`;
        }
      }
    }

    path.unshift(selector);
    current = current.parentElement;
  }

  return path.join(" > ");
};
