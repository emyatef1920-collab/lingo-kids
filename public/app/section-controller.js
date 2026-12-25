export function createSectionController(store, onNavigate) {
  const sections = [...document.querySelectorAll("[data-view-section]")];
  const navigationItems = [...document.querySelectorAll(".nav-item[data-view]")];

  const unsubscribe = store.subscribe((state) => {
    const viewExists = sections.some((section) =>
      section.dataset.viewSection === state.activeView ||
      (state.activeView === "الرئيسية" && section.dataset.viewSection === "الرئيسية")
    );
    if (!viewExists) throw new Error(`لا توجد واجهة باسم ${state.activeView}.`);

    sections.forEach((section) => {
      section.hidden = state.activeView === "الرئيسية"
        ? section.dataset.viewSection !== "الرئيسية"
        : section.dataset.viewSection !== state.activeView;
    });
    navigationItems.forEach((item) => {
      const isActive = item.dataset.view === state.activeNavView;
      item.classList.toggle("active", isActive);
      if (isActive) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
  });

  const handleNavigation = (event) => {
    const item = event.currentTarget;
    store.navigate(item.dataset.view, item.dataset.view);
    if (onNavigate) onNavigate();
  };

  navigationItems.forEach((item) => item.addEventListener("click", handleNavigation));

  return {
    show(viewName, navigationView) {
      store.navigate(viewName, navigationView);
      if (onNavigate) onNavigate();
    },
    destroy() {
      unsubscribe();
      navigationItems.forEach((item) => item.removeEventListener("click", handleNavigation));
    }
  };
}
