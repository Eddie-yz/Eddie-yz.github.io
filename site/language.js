(() => {
  const chinese = document.documentElement.lang.startsWith("zh");
  const language = chinese ? "en" : "zh-Hans";
  const alternate = document.querySelector('link[hreflang="' + language + '"]');
  const brand = document.querySelector(".navbar-brand");
  if (!brand) return;
  if (chinese) brand.href = "/zh/";
  if (!alternate) {
    try {
      if (localStorage.getItem("blog-language") === "zh-Hans") brand.href = "/zh/";
    } catch {}
    return;
  }

  const link = document.createElement("a");
  link.className = "language-switch";
  link.lang = language;
  link.hreflang = language;
  link.textContent = chinese ? "English" : "中文";
  const path = new URL(alternate.href).pathname;
  link.href = path;
  const tools = document.querySelector(".navbar .navbar-container");
  const search = tools.querySelector("#quarto-search");
  tools.insertBefore(link, search?.parentElement === tools ? search : tools.querySelector(".navbar-toggler"));

  function syncSection() {
    const sections = document.querySelectorAll("main section[id]");
    let anchor = "";
    for (const section of sections) {
      const heading = section.querySelector("h2, h3");
      if (heading.getBoundingClientRect().top > 165) break;
      anchor = section.id;
    }
    const target = document.querySelector(":target");
    if (target && target.id.startsWith("ref-") && target.getBoundingClientRect().bottom > 0 &&
        target.getBoundingClientRect().top < innerHeight) anchor = target.id;
    link.href = path + (anchor && scrollY > 40 ? "#" + anchor : "");
  }
  link.addEventListener("focus", syncSection);
  link.addEventListener("pointerdown", syncSection);
  link.addEventListener("click", () => {
    syncSection();
    try { localStorage.setItem("blog-language", language); } catch {}
  });
})();
