/** Sends a small copy of the product picture into the bag button. */
export function flyToBag(from: HTMLElement | null) {
  const bag = document.getElementById("bag");
  if (!from || !bag || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const picture = from.querySelector("img, svg");
  if (!picture) return;
  const a = from.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  const size = Math.min(a.width, 180);
  const ghost = document.createElement("div");
  ghost.className = "fly";
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, { width: `${size}px`, height: `${size}px`, left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px` });
  ghost.append(picture.cloneNode(true));
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = Math.max(b.top, 12) + b.height / 2 - (a.top + a.height / 2);
  const flight = ghost.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.6 - 60}px) scale(.6) rotate(-8deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(6deg)`, opacity: 0.4 },
    ],
    { duration: 750, easing: "cubic-bezier(.5,0,.2,1)" },
  );
  const done = () => {
    ghost.remove();
    bag.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 280 });
  };
  flight.onfinish = done;
  flight.oncancel = () => ghost.remove();
}
