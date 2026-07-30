/**
 * ThemeManager — Manages theme selection, CSS variables, and DOM dataset state.
 */
export class ThemeManager {
  constructor(db) {
    this.db = db;
    this.currentTheme = 'cyan';
    this.themes = ['cyan', 'matrix', 'violet', 'amber'];
  }

  async init() {
    this.currentTheme = await this.db.getSetting('app_theme', 'cyan');
    this.applyTheme(this.currentTheme);
  }

  applyTheme(themeName) {
    if (!this.themes.includes(themeName)) themeName = 'cyan';
    this.currentTheme = themeName;
    document.body.setAttribute('data-theme', themeName);
    this.db.setSetting('app_theme', themeName);
  }

  getCurrentTheme() {
    return this.currentTheme;
  }
}
