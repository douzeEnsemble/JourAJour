import "@testing-library/jest-dom/vitest";

// jsdom ne défile pas : le panneau d'un jour s'amène à l'écran par scrollIntoView.
Element.prototype.scrollIntoView = () => {};
