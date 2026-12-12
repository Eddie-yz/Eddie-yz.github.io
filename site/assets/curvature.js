for (const demo of document.querySelectorAll('[data-demo="road-curvature"]')) {
  const slider = demo.querySelector("input");
  function draw() {
    const radius = Number(slider.value);
    const angle = 40 / radius;
    const scale = 5.5;
    const r = radius * scale;
    const x = 50 + r * Math.sin(angle);
    const y = 190 - r * (1 - Math.cos(angle));
    demo.querySelector(".arc").setAttribute("d", `M 50 190 A ${r} ${r} 0 0 0 ${x} ${y}`);
    demo.querySelector("output").value = `Radius ${radius} m · Heading change ${(angle * 180 / Math.PI).toFixed(1)}°`;
  }
  draw();
  slider.addEventListener("input", draw);
  slider.addEventListener("input", () => {
    window.gtag?.("event", "demo_interaction", { demo_name: demo.dataset.demo });
  }, { once: true });
}
