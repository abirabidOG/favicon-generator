/**
 * Simple original geometric logo mark used strictly for the 1-click "Try a sample logo" button.
 * Crisp at both 512px and 16px favicon resolution.
 */
export function createSampleLogoFile(): File {
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect x="44" y="44" width="424" height="424" rx="108" fill="#0B0B0D"/>
  <path d="M160 364L256 144L352 364H294L256 268L218 364H160Z" fill="#FFFFFF"/>
  <circle cx="256" cy="336" r="32" fill="#1F8C7F"/>
</svg>`;

  const blob = new Blob([svgMarkup], { type: "image/svg+xml" });
  return new File([blob], "sample-geometric-mark.svg", {
    type: "image/svg+xml",
  });
}
