/**
 * Page background. Each colour is a fixed layer and only opacity changes between sections,
 * which the GPU can animate alone. Animating the colour tokens restyles the whole page every frame.
 */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 -z-10 h-lvh bg-[#e6e9e8]">
      <div data-layer="projects" className="backdrop-layer bg-[#14181c]" />
      <div data-layer="contact" className="backdrop-layer bg-[#1d3bb3]" />
    </div>
  );
}
